import { LayoutDashboard, Table2, ScanSearch, BarChart3, Workflow, Scale, Rocket, Layers, Target, GitFork, Trophy, Info, Stethoscope, LucideIcon } from 'lucide-react'

export interface NavItem { path: string; label: string; short: string; icon: LucideIcon; color: string; subtitle: string }
export const NAV: NavItem[] = [
  { path: '/', label: 'Overview Dashboard', short: 'Overview', icon: LayoutDashboard, color: '#6366F1', subtitle: 'Interactive data analysis and machine learning evaluation' },
  { path: '/dataset', label: 'Dataset Explorer', short: 'Dataset', icon: Table2, color: '#38BDF8', subtitle: 'Telusuri, cari, filter, dan unduh dataset Dry Eye Disease' },
  { path: '/profiling', label: 'Data Profiling', short: 'Profiling', icon: ScanSearch, color: '#34D399', subtitle: 'Struktur, tipe data, missing value, dan kualitas dataset' },
  { path: '/visualization', label: 'Data Visualization', short: 'Visualization', icon: BarChart3, color: '#F472B6', subtitle: 'Distribusi, korelasi, signifikansi, asosiasi, dan agregasi' },
  { path: '/preprocessing', label: 'Data Preprocessing', short: 'Preprocessing', icon: Workflow, color: '#FBBF24', subtitle: 'Pipeline preprocessing langkah demi langkah dari data mentah' },
  { path: '/smote', label: 'SMOTE & Data Balancing', short: 'SMOTE', icon: Scale, color: '#A78BFA', subtitle: 'Penyeimbangan kelas target dengan Synthetic Minority Over-sampling' },
  { path: '/training', label: 'AdaBoost Training', short: 'Training', icon: Rocket, color: '#6366F1', subtitle: 'Decision Stump as Weak Learner' },
  { path: '/cross-validation', label: 'Cross Validation', short: 'Cross Val', icon: Layers, color: '#38BDF8', subtitle: 'Stratified 5-Fold Cross Validation' },
  { path: '/evaluation', label: 'Model Evaluation', short: 'Evaluation', icon: Target, color: '#34D399', subtitle: 'Confusion matrix, metrik klasifikasi, dan analisis prediksi' },
  { path: '/decision-stump', label: 'Decision Stump', short: 'Stump', icon: GitFork, color: '#F472B6', subtitle: 'Visualisasi pohon keputusan dari model AdaBoost aktual' },
  { path: '/feature-importance', label: 'Feature Importance', short: 'Importance', icon: Trophy, color: '#FBBF24', subtitle: 'Peringkat kontribusi fitur pada model AdaBoost' },
  { path: '/predict', label: 'Dry Eye Prediction', short: 'Predict', icon: Stethoscope, color: '#F472B6', subtitle: 'Input data pasien untuk memprediksi Dry Eye Disease dengan model AdaBoost' },
  { path: '/about', label: 'About System', short: 'About', icon: Info, color: '#A78BFA', subtitle: 'Metodologi, konfigurasi, dan transparansi sistem' },
]
