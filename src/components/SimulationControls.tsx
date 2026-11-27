type Props = {
  stage: number
  running: boolean
  speed: number
  round: number
  onPrevious: () => void
  onNext: () => void
  onToggleRunning: () => void
  onReset: () => void
  onSpeedChange: (speed: number) => void
}

export default function SimulationControls(props: Props) {
  return (
    <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-2xl border border-white/80 bg-[#fdfcf7]/94 p-2 shadow-[0_10px_35px_rgba(49,66,58,0.18)] backdrop-blur-md">
      <button onClick={props.onPrevious} title="Previous stage" className="grid h-9 w-9 place-items-center rounded-xl text-[#69736f] transition hover:bg-[#edf1ed]">‹</button>
      <button
        onClick={props.onToggleRunning}
        className="h-9 rounded-xl bg-[#df8b4f] px-4 text-xs font-bold text-white shadow-[0_5px_14px_rgba(223,139,79,0.28)] transition hover:bg-[#cf7c43]"
      >
        {props.running ? 'Pause' : 'Start'}
      </button>
      <button onClick={props.onNext} title="Next stage" className="grid h-9 w-9 place-items-center rounded-xl text-[#69736f] transition hover:bg-[#edf1ed]">›</button>
      <div className="mx-1 h-6 w-px bg-[#dde2de]" />
      <button onClick={props.onReset} className="h-9 rounded-xl px-3 text-xs font-semibold text-[#69736f] transition hover:bg-[#edf1ed]">Reset</button>
      <div className="flex items-center gap-2 px-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#969e9a]">Speed</span>
        <select
          value={props.speed}
          onChange={(event) => props.onSpeedChange(Number(event.target.value))}
          className="rounded-lg border border-[#dde2de] bg-white px-2 py-1.5 text-xs font-semibold text-[#56615d]"
        >
          <option value={0.5}>0.5×</option>
          <option value={1}>1×</option>
          <option value={1.5}>1.5×</option>
          <option value={2}>2×</option>
        </select>
      </div>
      <div className="rounded-xl bg-[#edf3ee] px-3 py-2 text-center">
        <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#969e9a]">Round</p>
        <p className="text-sm font-bold text-[#45544e]">{props.round}</p>
      </div>
    </div>
  )
}
