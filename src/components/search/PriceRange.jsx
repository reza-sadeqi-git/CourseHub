import { format } from '../../utils/pricing.js'

export default function PriceRange({ bounds, min, max, onChange, onCommit }) {
  const span = bounds.max - bounds.min
  const percent = (value) => (span ? ((value - bounds.min) / span) * 100 : 0)
  const input = (label, value, handle, raised) => (
    <input
      type="range"
      aria-label={label}
      aria-valuetext={format(value)}
      min={bounds.min}
      max={bounds.max}
      step={bounds.step}
      value={value}
      disabled={!span}
      style={{ zIndex: raised ? 2 : 1 }}
      onChange={(event) => handle(Number(event.target.value))}
      onPointerUp={onCommit}
      onPointerCancel={onCommit}
      onKeyUp={onCommit}
      onBlur={onCommit}
    />
  )

  return (
    <fieldset className="mb-3">
      <legend className="cs-legend">Price</legend>
      <div className="d-flex justify-content-between small">
        <span>Min: {format(min)}</span>
        <span>Max: {format(max)}</span>
      </div>
      <div className="cs-range">
        <div className="cs-track" />
        <div
          className="cs-track cs-track-active"
          style={{ left: `${percent(min)}%`, right: `${100 - percent(max)}%` }}
        />
        {/* Near the right end the minimum handle is on top, so overlapping handles can separate. */}
        {input('Minimum price', min, (v) => onChange(Math.min(v, max), max), percent(min) > 50)}
        {input('Maximum price', max, (v) => onChange(min, Math.max(v, min)), percent(min) <= 50)}
      </div>
    </fieldset>
  )
}
