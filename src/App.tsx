import { useEffect, useState } from 'react'
import CityCanvas from './components/CityCanvas'
import SimulationControls from './components/SimulationControls'
import InformationPanel from './components/InformationPanel'
import WorkflowIndicator from './components/WorkflowIndicator'
import { workflowStages } from './simulation/workflowStages'
import type { ClientId, FacilityId } from './simulation/workflowStages'

const clientIds: ClientId[] = ['hospital', 'bank', 'factory']
const clientNames: Record<ClientId, string> = {
  hospital: 'Saint Aurelia Hospital',
  bank: 'Mercury Private Bank',
  factory: 'Crest Manufacturing',
}
const clientFocusStages = [1, 2, 3, 5, 6]

function App() {
  const [stage, setStage] = useState(0)
  const [running, setRunning] = useState(true)
  const [speed, setSpeed] = useState(1)
  const [round, setRound] = useState(1)
  const [selected, setSelected] = useState<FacilityId | null>(null)
  const [guided, setGuided] = useState(true)
  const [focusIndex, setFocusIndex] = useState(0)
  const focusClient = clientIds[focusIndex]

  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => {
      setFocusIndex(0)
      setStage((current) => {
        if (current === workflowStages.length - 1) {
          setRound((value) => value + 1)
          return 0
        }
        return current + 1
      })
    }, 7000 / speed)
    return () => window.clearInterval(timer)
  }, [running, speed])

  useEffect(() => {
    if (!guided || !running || selected || !clientFocusStages.includes(stage)) return
    const timer = window.setInterval(() => {
      setFocusIndex((current) => (current + 1) % clientIds.length)
    }, 2400)
    return () => window.clearInterval(timer)
  }, [guided, running, selected, stage])

  const reset = () => {
    setRunning(false)
    setFocusIndex(0)
    setStage(0)
    setRound(1)
  }

  const goToStage = (nextStage: number) => {
    setFocusIndex(0)
    setStage(nextStage)
  }

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#edf1ed]">
      <CityCanvas
        stage={stage}
        running={running}
        speed={speed}
        round={round}
        selected={selected}
        guided={guided}
        focusClient={focusClient}
        onSelect={setSelected}
      />

      <header className="pointer-events-none absolute left-0 top-0 z-10 flex w-full items-start justify-between p-5">
        <div className="rounded-2xl border border-white/70 bg-[#fdfcf7]/90 px-4 py-3 shadow-[0_8px_28px_rgba(63,73,68,0.12)] backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#df8b4f]" />
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#7b837f]">SentinelFL / Digital Twin</p>
          </div>
          <h1 className="mt-1 text-lg font-semibold tracking-tight text-[#26332f]">Federated Learning City</h1>
          <p className="mt-1 text-[10px] text-[#7b837f]">Visual simulation · no live CICIDS2017 training is running</p>
        </div>

        <label className="pointer-events-auto flex cursor-pointer items-center gap-2 rounded-full border border-white/70 bg-[#fdfcf7]/90 px-3 py-2 text-xs font-semibold text-[#56615d] shadow-[0_8px_28px_rgba(63,73,68,0.10)] backdrop-blur-md">
          <input
            type="checkbox"
            checked={guided}
            onChange={(event) => setGuided(event.target.checked)}
            className="accent-[#df8b4f]"
          />
          Guided tour
        </label>
      </header>

      <WorkflowIndicator stage={stage} clientName={clientNames[focusClient]} guided={guided} />
      <SimulationControls
        stage={stage}
        running={running}
        speed={speed}
        round={round}
        onPrevious={() => goToStage((stage - 1 + workflowStages.length) % workflowStages.length)}
        onNext={() => goToStage((stage + 1) % workflowStages.length)}
        onToggleRunning={() => setRunning((value) => !value)}
        onReset={reset}
        onSpeedChange={setSpeed}
      />
      {selected && (
        <InformationPanel
          facility={selected}
          stage={stage}
          round={round}
          onClose={() => setSelected(null)}
          onResetCamera={() => {
            setSelected(null)
            setGuided(false)
          }}
        />
      )}
    </main>
  )
}

export default App
