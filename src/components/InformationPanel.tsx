import type { FacilityId } from '../simulation/workflowStages'

type Props = {
  facility: FacilityId
  stage: number
  round: number
  onClose: () => void
  onResetCamera: () => void
}

const titles: Record<FacilityId, string> = {
  hospital: 'Saint Aurelia Hospital',
  bank: 'Mercury Private Bank',
  factory: 'Crest Manufacturing',
  cloud: 'Central Cloud Facility',
}

export default function InformationPanel({ facility, stage, round, onClose, onResetCamera }: Props) {
  const isCloud = facility === 'cloud'
  const clientMetrics = [
    ['Dataset', 'CICIDS2017 shard'],
    ['Training', stage === 1 ? 'Training · simulated' : 'Identical PyTorch model'],
    ['Model update', stage < 2 ? 'Not extracted' : stage === 2 ? 'Extracting locally' : 'Parameters only'],
    ['Data boundary', stage === 6 ? 'Inference stays local' : 'Raw records stay local'],
  ]
  const cloudMetrics = [
    ['Connected clients', '3 organizations'],
    ['Incoming updates', stage === 4 ? 'Ciphertext updates' : stage >= 5 ? 'Aggregate only' : 'No raw records'],
    ['Aggregation', stage === 4 ? 'Weighted · encrypted' : stage > 4 ? 'Complete' : 'Awaiting updates'],
    ['Decryption', stage >= 5 ? 'Aggregate only · authorized' : 'No individual updates'],
    ['Round', `Simulation round ${round}`],
  ]
  return (
    <aside className="absolute right-5 top-20 z-20 w-72 rounded-2xl border border-white/80 bg-[#fdfcf7]/94 p-4 shadow-[0_12px_40px_rgba(49,66,58,0.16)] backdrop-blur-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#9aa49f]">{isCloud ? 'Aggregation node' : 'Federated client'}</p>
          <h2 className="mt-1 text-base font-semibold text-[#34433e]">{titles[facility]}</h2>
        </div>
        <button onClick={onClose} className="grid h-7 w-7 place-items-center rounded-full text-[#8b9691] hover:bg-[#edf1ed]">×</button>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {(isCloud ? cloudMetrics : clientMetrics).map(([label, value]) => (
          <div key={label} className="rounded-xl bg-[#edf3ee] px-3 py-2.5">
            <p className="text-[9px] font-semibold uppercase tracking-wider text-[#9aa49f]">{label}</p>
            <p className="mt-1 text-xs font-bold text-[#4b5b55]">{value}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[9px] leading-relaxed text-[#8b9691]">
        This panel describes the workflow visualization; it is not connected to a live training run.
      </p>
      <button
        onClick={onResetCamera}
        className="mt-3 w-full rounded-xl border border-[#dde3df] py-2 text-xs font-bold text-[#64716c] transition hover:bg-[#edf1ed]"
      >
        Reset camera
      </button>
    </aside>
  )
}
