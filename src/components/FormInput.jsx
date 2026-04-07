function FormInput({ label, name, register, rules, errors, type = 'text', placeholder, min, children, disabled = false, description }) {
  const fieldRegistration = register(name, rules);

  return (
    <label className="form-field">
      <span className="form-field__label">{label}</span>
      {type === 'select' ? (
        <select className="form-field__control" disabled={disabled} {...fieldRegistration}>
          {children}
        </select>
      ) : type === 'textarea' ? (
        <textarea className="form-field__control form-field__control--textarea" disabled={disabled} placeholder={placeholder} {...fieldRegistration} />
      ) : (
        <input className="form-field__control" type={type} disabled={disabled} min={min} placeholder={placeholder} {...fieldRegistration} />
      )}
      {description ? <span className="form-field__description">{description}</span> : null}
      {errors[name] ? <span className="form-field__error">{errors[name].message}</span> : null}
    </label>
  );
}

export default FormInput;
