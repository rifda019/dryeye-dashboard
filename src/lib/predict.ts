// Inferensi AdaBoost (SAMME) + Decision Stump di browser, memakai parameter model dari Python (public/data/model.json).
export interface ModelFile {
  features: string[]
  scaling: Record<string, { log_min: number; log_max: number }>
  clip: Record<string, { lower: number; upper: number }>
  stumps: { f: number; thr: number; left: number; right: number; alpha: number }[]
  alpha_sum: number
  trained_on: string
  parity: { rows: number[]; decision: number[]; proba_pos: number[]; pred: number[] }
}
export type RawInput = Record<string, number | string>  // kunci: nama kolom dataset (Systolic & Diastolic menggantikan Blood pressure)

const BIN_YN = ['Sleep disorder', 'Wake up during night', 'Feel sleepy during day', 'Caffeine consumption', 'Alcohol consumption', 'Smoking', 'Medical issue', 'Ongoing medication', 'Smart device before bed', 'Blue-light filter', 'Discomfort Eye-strain', 'Redness in eye', 'Itchiness/Irritation in eye']

/** Mengubah input mentah menjadi vektor fitur sesuai pipeline preprocessing (clip IQR → log1p → Min-Max; Y/N→1/0; M/F→1/0). */
export function preprocess(m: ModelFile, input: RawInput): number[] {
  return m.features.map((f) => {
    const v = input[f]
    if (f === 'Gender') return v === 'M' ? 1 : 0
    if (BIN_YN.includes(f)) return v === 'Y' ? 1 : 0
    const c = m.clip[f]; const s = m.scaling[f]
    const x = Math.min(Math.max(Number(v), c.lower), c.upper)
    return (Math.log1p(x) - s.log_min) / (s.log_max - s.log_min)
  })
}

export interface Prediction {
  label: 1 | -1; decision: number; probPos: number; probNeg: number; confidence: number
  contributions: { feature: string; score: number }[]  // + condong Dry Eye, − condong No Dry Eye (dinormalisasi Σα)
  votesPos: number; votesNeg: number
}

export function predict(m: ModelFile, x: number[]): Prediction {
  let total = 0, vp = 0, vn = 0
  const contrib: Record<string, number> = {}
  for (const s of m.stumps) {
    const c = x[s.f] <= s.thr ? s.left : s.right
    const w = (c * s.alpha) / m.alpha_sum
    total += w; c === 1 ? vp++ : vn++
    const name = m.features[s.f]; contrib[name] = (contrib[name] ?? 0) + w
  }
  const probPos = 1 / (1 + Math.exp(-2 * total))   // softmax(decision/(K-1)) untuk 2 kelas (sklearn SAMME)
  return {
    label: total > 0 ? 1 : -1, decision: total, probPos, probNeg: 1 - probPos, confidence: Math.max(probPos, 1 - probPos),
    contributions: Object.entries(contrib).map(([feature, score]) => ({ feature, score })).sort((a, b) => Math.abs(b.score) - Math.abs(a.score)),
    votesPos: vp, votesNeg: vn,
  }
}
