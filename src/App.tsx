import { Route, Routes } from 'react-router-dom'
import { DashboardLayout } from './components/layout/DashboardLayout'
import Overview from './pages/Overview'
import DatasetExplorer from './pages/DatasetExplorer'
import DataProfiling from './pages/DataProfiling'
import DataVisualization from './pages/DataVisualization'
import Preprocessing from './pages/Preprocessing'
import SmotePage from './pages/SmotePage'
import Training from './pages/Training'
import CrossValidation from './pages/CrossValidation'
import Evaluation from './pages/Evaluation'
import DecisionStump from './pages/DecisionStump'
import FeatureImportance from './pages/FeatureImportance'
import Predict from './pages/Predict'
import About from './pages/About'

export default function App() {
  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        <Route index element={<Overview />} />
        <Route path="dataset" element={<DatasetExplorer />} />
        <Route path="profiling" element={<DataProfiling />} />
        <Route path="visualization" element={<DataVisualization />} />
        <Route path="preprocessing" element={<Preprocessing />} />
        <Route path="smote" element={<SmotePage />} />
        <Route path="training" element={<Training />} />
        <Route path="cross-validation" element={<CrossValidation />} />
        <Route path="evaluation" element={<Evaluation />} />
        <Route path="decision-stump" element={<DecisionStump />} />
        <Route path="feature-importance" element={<FeatureImportance />} />
        <Route path="predict" element={<Predict />} />
        <Route path="about" element={<About />} />
        <Route path="*" element={<Overview />} />
      </Route>
    </Routes>
  )
}
