import { useState } from 'react'
import { BarChart3, Boxes, Crosshair, Grid3x3, ShieldCheck, Sigma, Target, Layers3 } from 'lucide-react'
import { PageHeader } from '../components/ui/PageHeader'
import { Tabs } from '../components/ui/Tabs'
import NumericDist from './visualization/NumericDist'
import CategoricalDist from './visualization/CategoricalDist'
import TargetDist from './visualization/TargetDist'
import TargetAnalysis from './visualization/TargetAnalysis'
import Correlation from './visualization/Correlation'
import Significance from './visualization/Significance'
import Association from './visualization/Association'
import Aggregation from './visualization/Aggregation'

const TABS = [
  { id: 'num', label: 'Numerik', icon: <BarChart3 size={15} /> },
  { id: 'cat', label: 'Kategorikal', icon: <Boxes size={15} /> },
  { id: 'target', label: 'Target', icon: <Target size={15} /> },
  { id: 'tbased', label: 'Fitur x Target ', icon: <Crosshair size={15} /> },
  { id: 'corr', label: 'Korelasi', icon: <Grid3x3 size={15} /> },
  { id: 'sig', label: 'Signifikan', icon: <ShieldCheck size={15} /> },
  { id: 'assoc', label: "Cramér's V", icon: <Sigma size={15} /> },
  { id: 'agg', label: 'Agregasi', icon: <Layers3 size={15} /> },
]
export default function DataVisualization() {
  const [tab, setTab] = useState(() => { try { return sessionStorage.getItem('viz-tab') || 'num' } catch { return 'num' } })
  const set = (t: string) => { setTab(t); try { sessionStorage.setItem('viz-tab', t) } catch {} }
  return (
    <div>
      <PageHeader title="Visualisasi data" subtitle="Eksplorasi distribusi, hubungan antar fitur, dan analisis statistik terhadap target Dry Eye Disease." />
      <div className="mb-5"><Tabs tabs={TABS} value={tab} onChange={set} id="viz-tabs" /></div>
      {tab === 'num' && <NumericDist />}{tab === 'cat' && <CategoricalDist />}{tab === 'target' && <TargetDist />}{tab === 'tbased' && <TargetAnalysis />}
      {tab === 'corr' && <Correlation />}{tab === 'sig' && <Significance />}{tab === 'assoc' && <Association />}{tab === 'agg' && <Aggregation />}
    </div>
  )
}
