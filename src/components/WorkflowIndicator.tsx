import { workflowStages } from '../simulation/workflowStages'

export default function WorkflowIndicator({
  stage,
  clientName,
  guided,
}: {
  stage: number
  clientName: string
  guided: boolean
}) {
  const activeStage = workflowStages[stage]
  return (
    <aside className="absolute left-5 top-[120px] bottom-[72px] z-10 w-60 max-w-[calc(100vw-2.5rem)] overflow-y-auto rounded-2xl border border-white/70 bg-[#fdfcf7]/90 p-3 shadow-[0_8px_28px_rgba(63,73,68,0.10)] backdrop-blur-md max-[640px]:bottom-[88px]">
      <div className="mb-2 flex items-center justify-between px-2">
        <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#a0a7a3]">Workflow</p>
        <p className="text-[9px] font-semibold text-[#a0a7a3]">ROUND STAGES · 8</p>
      </div>
      <div className="grid grid-cols-2 gap-1">
        {workflowStages.map((item, index) => (
          <div
            key={item.name}
            title={item.name}
            className={`flex min-w-0 items-center gap-1.5 rounded-lg px-1.5 py-1 transition-all duration-500 ${
              index === stage ? 'bg-[#edf3ee]' : 'opacity-55'
            }`}
          >
            <span className={`grid h-4 w-4 shrink-0 place-items-center rounded-full text-[7px] font-bold ${
              index === stage ? 'bg-[#df8b4f] text-white' : 'border border-[#ccd4cf] text-[#7b837f]'
            }`}>
              {item.short}
            </span>
            <p className={`min-w-0 truncate text-[8px] font-bold ${index === stage ? 'text-[#35443e]' : 'text-[#77817d]'}`}>{item.name}</p>
          </div>
        ))}
      </div>
      <div className="mt-2 border-t border-[#e6eae5] px-2 pt-2.5">
        <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#df8b4f]">Current process</p>
        <p className="mt-1 text-[11px] font-bold text-[#35443e]">{activeStage.name}</p>
        <p className="mt-1 text-[10px] leading-relaxed text-[#737e79]">{activeStage.detail}</p>
        {guided && [1, 2, 3, 5, 6].includes(stage) && (
          <div className="mt-2 rounded-lg bg-[#f5eee4] px-2 py-1.5">
            <p className="text-[8px] font-bold uppercase tracking-wider text-[#a77750]">Client focus</p>
            <p className="mt-0.5 truncate text-[10px] font-bold text-[#5b625e]">{clientName}</p>
          </div>
        )}
        <p className="mt-2 text-[9px] font-bold uppercase tracking-wider text-[#9aa49f]">Method</p>
        <p className="mt-0.5 text-[10px] leading-relaxed text-[#59665f]">{activeStage.method}</p>
        {stage === 7 ? (
          <div className="mt-2 grid grid-cols-2 gap-1">
            {['Accuracy', 'Precision', 'Recall', 'F1-score', 'Training time', 'Encryption time', 'Communication overhead'].map((metric) => (
              <div key={metric} className="flex items-center justify-between rounded-md bg-[#edf3ee] px-1 py-0.5">
                <span className="text-[8px] text-[#68746e]">{metric}</span>
                <span className="text-[8px] font-bold text-[#98a29d]">—</span>
              </div>
            ))}
          </div>
        ) : (
          <>
            <p className="mt-2 text-[9px] font-bold uppercase tracking-wider text-[#9aa49f]">Output</p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-[#59665f]">{activeStage.output}</p>
          </>
        )}
      </div>
    </aside>
  )
}
