export default function CheckGroup({ title, name, options, selected, onToggle }) {
  return (
    <fieldset className="mb-3">
      <legend className="cs-legend">{title}</legend>
      {options.map(({ value, label }) => (
        <label className="cs-check" key={value}>
          <input
            type="checkbox"
            className="form-check-input"
            checked={selected.includes(value)}
            onChange={() => onToggle(name, value)}
          />
          <span>{label}</span>
        </label>
      ))}
    </fieldset>
  )
}
