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
    <aside className="absolute bottom-4 left-5 top-[120px] z-10 flex w-[min(21rem,calc(100vw-2.5rem))] flex-col overflow-y-auto rounded-[5px_24px_5px_24px] border-l-[5px] border-[#d98a50] bg-[#faf8ee]/95 px-5 py-5 shadow-[0_18px_50px_rgba(49,66,58,0.16)] backdrop-blur-md max-[640px]:bottom-[90px] max-[640px]:left-3 max-[640px]:top-[108px] max-[640px]:w-[min(21rem,calc(100vw-1.5rem))] max-[640px]:px-4 max-[640px]:py-4">
      <div className="mb-3 flex shrink-0 items-end justify-between border-b border-[#dce1d7] pb-3">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#938b77]">SentinelFL · Field notes</p>
          <p className="mt-1 text-[13px] font-semibold text-[#526258]">Federated learning cycle</p>
        </div>
        <p className="font-mono text-[11px] font-bold tracking-wide text-[#9b9e8d]">01—08</p>
      </div>
      <div className="mb-2 grid shrink-0 grid-cols-2 gap-x-3 gap-y-0.5">
        {workflowStages.map((item, index) => (
          <div
            key={item.name}
            title={item.name}
            className={`flex min-h-8 min-w-0 items-start gap-2 border-b py-1 transition-all duration-500 ${
              index === stage ? 'border-[#d98a50] text-[#30433a]' : 'border-[#e8e8dd] text-[#7d8378]'
            }`}
          >
            <span className={`mt-px shrink-0 font-mono text-[11px] font-bold ${
              index === stage ? 'text-[#d68149]' : 'text-[#a8ab9d]'
            }`}>
              {String(index + 1).padStart(2, '0')}
            </span>
            <p className={`min-w-0 text-[11px] leading-[1.25] ${index === stage ? 'font-bold' : 'font-medium'}`}>{item.name}</p>
          </div>
        ))}
      </div>
      <div className="relative shrink-0 overflow-hidden rounded-[4px_18px_4px_18px] bg-[#e8eee6] px-4 py-3">
        <span aria-hidden="true" className="pointer-events-none absolute -right-1 -top-5 font-serif text-[104px] font-bold leading-none text-[#dce5db]">
          {String(stage + 1).padStart(2, '0')}
        </span>
        <div className="relative">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#b66f40]">Current chapter</p>
          <h2 className="mt-1 text-[22px] font-bold leading-tight tracking-[-0.035em] text-[#2e4138]">{activeStage.name}</h2>
          <p className="mt-2 text-[14px] leading-[1.5] text-[#58665d]">{activeStage.detail}</p>
        </div>
        {guided && [1, 2, 3, 5, 6].includes(stage) && (
          <div className="relative mt-3 border-l-2 border-[#d98a50] pl-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#a77750]">In focus</p>
            <p className="mt-0.5 text-[14px] font-bold text-[#46564d]">{clientName}</p>
          </div>
        )}
      </div>
      <div className="mt-4 shrink-0 border-t border-[#dce1d7] pt-3">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#9a917c]">Method</p>
        <p className="mt-1 text-[13px] leading-[1.45] text-[#4f5d53]">{activeStage.method}</p>
        {stage === 7 ? (
          <div className="mt-3 grid grid-cols-2 gap-1.5">
            {['Accuracy', 'Precision', 'Recall', 'F1-score', 'Training time', 'Encryption time', 'Communication overhead'].map((metric) => (
              <div key={metric} className="flex items-center justify-between gap-1 border-b border-[#e4e6dc] py-1">
                <span className="text-[11px] text-[#68746e]">{metric}</span>
                <span className="text-[12px] font-bold text-[#98a29d]">—</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-3 border-l-2 border-[#bdc8b7] pl-3">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#9a917c]">Output</p>
            <p className="mt-1 text-[13px] leading-[1.45] text-[#4f5d53]">{activeStage.output}</p>
          </div>
        )}
      </div>
    </aside>
  )
}
