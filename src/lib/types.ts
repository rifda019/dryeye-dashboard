// Tipe data hasil perhitungan Python (ml/run_pipeline.py -> public/data/analytics.json)
export interface HistBin { x0: number; x1: number; mid?: number; count: number; y?: number; n?: number }
export interface NumStat {
  mean: number; median: number; std: number; min: number; max: number; q1: number; q3: number
  skew: number; kurtosis: number; sum: number; count: number
  hist: HistBin[]; kde: { x: number; y: number }[]
}
export interface CatValue { value: string; count: number; pct: number; y: number; n: number; y_row_pct: number; n_row_pct: number }
export interface Box { min: number; whisker_low: number; q1: number; median: number; q3: number; whisker_high: number; max: number }
export interface SigRow { f1: string; f2: string; pearson_r: number; pearson_p: number; spearman_rho: number; spearman_p: number; significant: boolean; pearson_sig: boolean; spearman_sig: boolean }
export interface ChiRow { f1: string; f2: string; chi2: number; p: number; dof: number; cramers_v: number; significant: boolean }
export interface NodeInfo { samples: number; weighted_samples: number; value: [number, number]; gini: number; predicted: number }
export interface Stump {
  round: number; feature: string; threshold_scaled: number; threshold_original: number; is_binary: boolean
  error: number; alpha: number; root: NodeInfo; left: NodeInfo; right: NodeInfo
}
export interface FoldInfo {
  fold: number; train_count: number; test_count: number; train_pos: number; train_neg: number; train_after_smote: number
  test_pos: number; test_neg: number; train_accuracy: number; test_accuracy: number; precision: number; recall: number
  f1: number; specificity: number; tp: number; tn: number; fp: number; fn: number
}
export interface Metrics { accuracy: number; precision: number; recall: number; f1: number; specificity: number; sensitivity: number; npv: number }
export interface Analytics {
  meta: {
    app: string; source_file: string; generated_at: string; total_rows: number; raw_columns: number; processed_columns: number
    features_after: number; numerical_features: number; categorical_features: number; numerical_raw: number; categorical_raw: number
    missing_values: number; duplicates: number; completeness: number; train_per_fold: number; test_per_fold: number
    target_y: number; target_n: number; smote_applied: boolean
  }
  profiling: { feature: string; dtype: string; attribute_type: string; unique: number; missing: number; missing_pct: number; status: string; role: string }[]
  numeric_stats: Record<string, NumStat>
  categorical_stats: Record<string, { values: CatValue[] }>
  ordinal_stats: Record<string, { value: string; y: number; n: number; count: number; y_row_pct: number }[]>
  correlation: { features: string[]; pearson: number[][]; spearman: number[][]; significance: SigRow[]; alpha: number; n_pairs: number; n_significant: number }
  chi_square: { rows: ChiRow[]; target_ranking: ChiRow[]; alpha: number }
  aggregation: { feature: string; sum: number; count: number; average: number; max: number; min: number }[]
  preprocessing: { steps: any[]; outliers: any[]; log: any[]; scaling: any[]; target_mapping: any; features: string[] }
  smote: any
  model: Record<string, any>
  rounds: { fold: number; round: number; error: number; alpha: number; feature: string }[]
  cv: { folds: FoldInfo[]; summary: any; overall_metrics: Metrics }
  evaluation: { confusion: { TP: number; TN: number; FP: number; FN: number }; metrics: Metrics; prediction: any }
  stumps: Stump[]
  feature_importance: { ranking: { rank: number; feature: string; importance: number; cv_mean_importance: number; stump_count: number; type: string }[]; config: string }
}
export interface Table { columns: string[]; rows: any[][] }
