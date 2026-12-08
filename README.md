# DryEye Analytics — Machine Learning Research Dashboard

Dashboard interaktif (React + TypeScript + Tailwind + Recharts + Framer Motion + TanStack Table) untuk dataset Dry Eye Disease:
AdaBoost (SAMME) + Decision Stump, Stratified 5-Fold CV, SMOTE pada data training.

## Menjalankan
```bash
pip install -r ml/requirements.txt
python ml/run_pipeline.py     # hitung semua hasil -> public/data/{raw,processed,analytics,model}.json
npm install
npm run dev                   # http://localhost:5173
npm run build && npm run preview
```

## Struktur
- `ml/run_pipeline.py` — pipeline Python (profiling, statistik, preprocessing, SMOTE, AdaBoost 5-Fold, evaluasi, stump, importance, ekspor model)
- `ml/data/Dry_Eye_Dataset.xlsx` — dataset asli
- `public/data/*.json` — hasil perhitungan yang dibaca frontend
- `src/lib/` — tipe, format, ekspor CSV/Excel, navigasi, `predict.ts` (inferensi AdaBoost di browser)
- `src/context/` — Data, Toast, Theme
- `src/components/layout|ui|charts|tables|viz|model/` — Navbar pill, Radial Sidebar, KPI, chart, DataGrid, Confusion Matrix, Decision Tree
- `src/pages/` — 13 halaman (Overview … Prediction, About); `pages/visualization/` — 8 sub-tab

## Catatan
Tidak ada data dummy. Jika `public/data` kosong, dashboard menampilkan error state.
