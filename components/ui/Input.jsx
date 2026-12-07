"use client";

import { useState } from "react";

export function Input({
  id,
  label,
  labelAction,
  hint,
  className = "",
  ...props
}) {
  return (
    <div className={`field${className ? ` ${className}` : ""}`}>
      {labelAction ? (
        <div className="field-heading">
          <label htmlFor={id}>{label}</label>
          {labelAction}
        </div>
      ) : (
        <label htmlFor={id}>{label}</label>
      )}
      <input id={id} {...props} />
      {hint ? <span className="field-hint">{hint}</span> : null}
    </div>
  );
}

export function PasswordInput({
  id,
  label,
  labelAction,
  hint,
  disabled = false,
  showLabel = "Show password",
  hideLabel = "Hide password",
  className = "",
  ...props
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className={`field${className ? ` ${className}` : ""}`}>
      {labelAction ? (
        <div className="field-heading">
          <label htmlFor={id}>{label}</label>
          {labelAction}
        </div>
      ) : (
        <label htmlFor={id}>{label}</label>
      )}
      <div className="password-input-wrap">
        <input
          id={id}
          disabled={disabled}
          type={visible ? "text" : "password"}
          {...props}
        />
        <button
          aria-label={visible ? hideLabel : showLabel}
          className="password-toggle"
          disabled={disabled}
          onClick={() => setVisible((current) => !current)}
          type="button"
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
      {hint ? <span className="field-hint">{hint}</span> : null}
    </div>
  );
}
