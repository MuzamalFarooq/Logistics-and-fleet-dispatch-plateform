export function Select({
  id,
  label,
  hint,
  options,
  children,
  className = "",
  ...props
}) {
  return (
    <div className={`field${className ? ` ${className}` : ""}`}>
      <label htmlFor={id}>{label}</label>
      <select id={id} {...props}>
        {options
          ? options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))
          : children}
      </select>
      {hint ? <span className="field-hint">{hint}</span> : null}
    </div>
  );
}
