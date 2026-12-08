import sys, json, itertools, numpy as np, pandas as pd
from scipy import stats
from sklearn.ensemble import AdaBoostClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.model_selection import StratifiedKFold
from sklearn.metrics import confusion_matrix
from imblearn.over_sampling import SMOTE

SRC = sys.argv[1] if len(sys.argv) > 1 else "Dry_Eye_Dataset.xlsx"
SEED, N_EST, K = 42, 50, 5
raw = pd.read_excel(SRC)
R = lambda v, d=4: (
    None if v is None or (isinstance(v, float) and not np.isfinite(v)) else round(float(v), d)
)

# ---------- Profiling ----------
prof = [
    dict(
        feature=c,
        dtype=str(raw[c].dtype),
        attr="Numerical" if raw[c].dtype.kind in "if" else "Categorical",
        unique=int(raw[c].nunique()),
        missing=int(raw[c].isna().sum()),
        missing_pct=R(raw[c].isna().mean() * 100, 2),
    )
    for c in raw.columns
]

# ---------- Preprocessing ----------
df = raw.copy()
y = df.pop("Dry Eye Disease").map({"Y": 1, "N": -1}).to_numpy()  # target Y=+1, N=-1
bp = df.pop("Blood pressure").str.split("/", expand=True).astype(int)  # ekstraksi tekanan darah
df["Sistolik"], df["Diastolik"] = bp[0], bp[1]
df["Gender"] = df["Gender"].map({"F": 0, "M": 1})
bin_cols = [c for c in df.columns if raw.get(c) is not None and set(raw[c].unique()) <= {"Y", "N"}]
for c in bin_cols:
    df[c] = df[c].map({"Y": 1, "N": 0})
num_cols = [c for c in df.columns if c not in bin_cols + ["Gender"]]
missing_before = int(df.isna().sum().sum())
df = df.fillna(df.median(numeric_only=True))  # (tidak ada missing pada data ini)
steps = {}
for c in num_cols:
    s = df[c].astype(float)
    q1, q3 = s.quantile(0.25), s.quantile(0.75)
    i = q3 - q1
    lo, hi = q1 - 1.5 * i, q3 + 1.5 * i
    n_out = int(((s < lo) | (s > hi)).sum())
    cl = s.clip(lo, hi)  # IQR clipping
    sk = float(stats.skew(cl))
    use_log = abs(sk) > 1
    lg = np.log1p(cl) if use_log else cl
    mn, mx = lg.min(), lg.max()
    sc = (lg - mn) / (mx - mn) if mx > mn else lg * 0
    steps[c] = dict(
        q1=R(q1),
        q3=R(q3),
        iqr=R(i),
        lower=R(lo),
        upper=R(hi),
        outliers=n_out,
        before=dict(min=R(s.min()), max=R(s.max()), mean=R(s.mean())),
        after_clip=dict(min=R(cl.min()), max=R(cl.max()), mean=R(cl.mean())),
        skew_after_clip=R(sk),
        log1p_applied=use_log,
        after_log=dict(min=R(lg.min()), max=R(lg.max())),
        minmax=dict(min=R(sc.min()), max=R(sc.max())),
    )
    df[c] = sc
X = df.astype(float)
feats = list(X.columns)

# ---------- Statistik ----------
desc = {}
bpdf = raw["Blood pressure"].str.split("/", expand=True).astype(int)
orig = raw.drop(columns=["Blood pressure", "Dry Eye Disease"]).copy()
orig["Sistolik"], orig["Diastolik"] = bpdf[0], bpdf[1]
for c in num_cols:
    s = orig[c].astype(float)
    h, e = np.histogram(s, bins=15)
    desc[c] = dict(
        mean=R(s.mean()),
        median=R(s.median()),
        std=R(s.std()),
        min=R(s.min()),
        max=R(s.max()),
        q1=R(s.quantile(0.25)),
        q3=R(s.quantile(0.75)),
        sum=R(s.sum(), 2),
        count=int(s.count()),
        hist=[dict(x=f"{e[k]:.1f}", n=int(h[k])) for k in range(len(h))],
    )
cat_cols = ["Gender"] + bin_cols
tgt = y == 1
catx = {
    c: [
        dict(
            value=str(v),
            total=int((raw[c] == v).sum()),
            dry=int(((raw[c] == v) & tgt).sum()),
            nodry=int(((raw[c] == v) & ~tgt).sum()),
        )
        for v in sorted(raw[c].unique())
    ]
    for c in cat_cols
}
Z = X.copy()
Z["Dry Eye Disease"] = y
pear, spear = Z.corr("pearson"), Z.corr("spearman")
sig = []
for a, b in itertools.combinations(Z.columns, 2):
    r, p = stats.pearsonr(Z[a], Z[b])
    rho, ps = stats.spearmanr(Z[a], Z[b])
    sig.append(
        dict(f1=a, f2=b, r=R(r), p=R(p, 6), rho=R(rho), ps=R(ps, 6), significant=bool(p < 0.05))
    )
assoc = []
for a, b in itertools.combinations(cat_cols + ["Dry Eye Disease"], 2):
    A = raw[a] if a in raw else raw["Dry Eye Disease"]
    B = raw[b] if b in raw else raw["Dry Eye Disease"]
    t = pd.crosstab(A, B)
    chi, p, _, _ = stats.chi2_contingency(t, correction=False)
    assoc.append(
        dict(
            f1=a,
            f2=b,
            chi2=R(chi),
            p=R(p, 6),
            cramers_v=R(np.sqrt(chi / (t.values.sum() * (min(t.shape) - 1)))),
        )
    )

# ---------- SMOTE (info) ----------
Xs, ys = SMOTE(random_state=SEED).fit_resample(X, y)
cnt = lambda a: dict(pos=int((a == 1).sum()), neg=int((a == -1).sum()))
smote = dict(
    before=cnt(y),
    after=cnt(ys),
    params=dict(random_state=SEED, k_neighbors=5, sampling_strategy="auto"),
    note="SMOTE pada CV hanya diterapkan pada data TRAIN tiap fold (tanpa data leakage); test fold tetap data asli.",
)

# ---------- AdaBoost + 5-Fold CV ----------
mk = lambda: AdaBoostClassifier(
    estimator=DecisionTreeClassifier(max_depth=1, random_state=SEED),
    n_estimators=N_EST,
    random_state=SEED,
)
skf = StratifiedKFold(K, shuffle=True, random_state=SEED)
folds, rounds, oof_pred, oof_conf = [], [], np.zeros(len(y)), np.zeros(len(y))
for k, (tr, te) in enumerate(skf.split(X, y), 1):
    Xt, yt = SMOTE(random_state=SEED).fit_resample(X.iloc[tr], y[tr])
    m = mk().fit(Xt, yt)
    ptr, pte = m.predict(Xt), m.predict(X.iloc[te])
    oof_pred[te] = pte
    oof_conf[te] = m.predict_proba(X.iloc[te]).max(1)
    tn, fp, fn, tp = confusion_matrix(y[te], pte, labels=[-1, 1]).ravel()
    folds.append(
        dict(
            fold=k,
            train_orig=len(tr),
            train_smote=len(yt),
            test=len(te),
            train_acc=R((ptr == yt).mean()),
            test_acc=R((pte == y[te]).mean()),
            tp=int(tp),
            tn=int(tn),
            fp=int(fp),
            fn=int(fn),
            test_idx=[int(te.min()), int(te.max())],
        )
    )
    for r in range(len(m.estimators_)):
        s = m.estimators_[r]
        rounds.append(
            dict(
                fold=k,
                round=r + 1,
                error=R(m.estimator_errors_[r], 6),
                alpha=R(m.estimator_weights_[r], 6),
                feature=feats[s.tree_.feature[0]] if s.tree_.feature[0] >= 0 else None,
            )
        )
tn, fp, fn, tp = confusion_matrix(y, oof_pred, labels=[-1, 1]).ravel()
acc = (tp + tn) / len(y)
prec = tp / (tp + fp)
rec = tp / (tp + fn)
spec = tn / (tn + fp)
metrics = dict(
    TP=int(tp),
    TN=int(tn),
    FP=int(fp),
    FN=int(fn),
    accuracy=R(acc),
    precision=R(prec),
    recall=R(rec),
    f1=R(2 * prec * rec / (prec + rec)),
    specificity=R(spec),
    sensitivity=R(rec),
    correct=int((oof_pred == y).sum()),
    incorrect=int((oof_pred != y).sum()),
    mean_confidence=R(oof_conf.mean()),
)

# ---------- Model final (semua data + SMOTE) untuk tree & importance ----------
fin = mk().fit(Xs, ys)


def tree_of(s):
    t = s.tree_
    f = feats[t.feature[0]]
    nd = lambda i: dict(
        samples=int(t.n_node_samples[i]),
        weighted=R(t.weighted_n_node_samples[i]),
        gini=R(t.impurity[i]),
        value=[R(v) for v in t.value[i][0]],
        cls=int(s.classes_[t.value[i][0].argmax()]),
    )
    return dict(
        feature=f,
        threshold=R(t.threshold[0]),
        root=nd(0),
        left=nd(t.children_left[0]),
        right=nd(t.children_right[0]),
    )


imp = sorted(
    [dict(feature=f, importance=R(v, 6)) for f, v in zip(feats, fin.feature_importances_)],
    key=lambda d: -d["importance"],
)
for i, d in enumerate(imp, 1):
    d["rank"] = i
final = dict(
    n_estimators=N_EST,
    trained_on="seluruh data setelah SMOTE (%d baris)" % len(ys),
    stumps=[
        dict(
            round=r + 1,
            alpha=R(fin.estimator_weights_[r]),
            error=R(fin.estimator_errors_[r], 6),
            **tree_of(fin.estimators_[r]),
        )
        for r in range(N_EST)
    ],
)

out = dict(
    meta=dict(
        rows=len(raw),
        cols=raw.shape[1],
        processed_cols=X.shape[1],
        numerical=len(num_cols),
        categorical=len(cat_cols),
        missing=int(raw.isna().sum().sum()),
        missing_after=missing_before,
        duplicates=int(raw.duplicated().sum()),
        target=dict(
            Y=int((raw["Dry Eye Disease"] == "Y").sum()),
            N=int((raw["Dry Eye Disease"] == "N").sum()),
        ),
        train_per_fold=folds[0]["train_orig"],
        test_per_fold=folds[0]["test"],
    ),
    config=dict(
        algorithm="AdaBoost (SAMME, default sklearn %s)" % __import__("sklearn").__version__,
        weak_learner="DecisionTreeClassifier",
        max_depth=1,
        n_estimators=N_EST,
        random_state=SEED,
        cv="StratifiedKFold(5, shuffle=True)",
        num_cols=num_cols,
        cat_cols=cat_cols,
    ),
    profiling=prof,
    desc=desc,
    catx=catx,
    steps=steps,
    pearson=pear.round(4).to_dict(),
    spearman=spear.round(4).to_dict(),
    significance=sig,
    association=assoc,
    smote=smote,
    folds=folds,
    rounds=rounds,
    metrics=metrics,
    importance=imp,
    final=final,
    mappings=dict(target={"Y": 1, "N": -1}, binary={"Y": 1, "N": 0}, gender={"F": 0, "M": 1}),
)
json.dump(out, open("data/analytics_data.json", "w"), separators=(",", ":"))
rows = raw.copy()
rows["Sistolik"], rows["Diastolik"] = bpdf[0], bpdf[1]
json.dump(
    dict(columns=list(rows.columns), rows=rows.values.tolist()),
    open("data/dataset.json", "w"),
    separators=(",", ":"),
    default=str,
)
print("OK", metrics, [f["test_acc"] for f in folds])
