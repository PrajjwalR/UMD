import { useEffect, useState } from 'react';
import { validateUser } from '../utils/validators';

const EMPTY = { firstName: '', lastName: '', email: '', department: '' };

export default function UserForm({ initialValue, onSubmit, onCancel, submitting }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    setValues(initialValue ? { ...EMPTY, ...initialValue } : EMPTY);
    setErrors({});
    setTouched({});
  }, [initialValue]);

  const setField = (field) => (e) => {
    const next = { ...values, [field]: e.target.value };
    setValues(next);
    if (touched[field]) {
      const { errors: nextErrors } = validateUser(next);
      setErrors(nextErrors);
    }
  };

  const markTouched = (field) => () => {
    setTouched((t) => ({ ...t, [field]: true }));
    const { errors: nextErrors } = validateUser(values);
    setErrors(nextErrors);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { valid, errors: nextErrors } = validateUser(values);
    setErrors(nextErrors);
    setTouched({ firstName: true, lastName: true, email: true, department: true });
    if (!valid) return;
    onSubmit({
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim(),
      department: values.department.trim(),
    });
  };

  const field = (name, label, type = 'text', placeholder = '') => {
    const hasError = touched[name] && errors[name];
    return (
      <div className={`form-field${hasError ? ' form-field--error' : ''}`}>
        <label htmlFor={`f-${name}`} className="form-label">
          {label} <span className="form-required">*</span>
        </label>
        <input
          id={`f-${name}`}
          type={type}
          value={values[name]}
          onChange={setField(name)}
          onBlur={markTouched(name)}
          placeholder={placeholder}
          className="form-input"
          aria-invalid={Boolean(hasError)}
          aria-describedby={hasError ? `${name}-error` : undefined}
          autoComplete="off"
        />
        {hasError && (
          <span id={`${name}-error`} className="form-error">
            {errors[name]}
          </span>
        )}
      </div>
    );
  };

  return (
    <form className="user-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        {field('firstName', 'First Name', 'text', 'Ada')}
        {field('lastName', 'Last Name', 'text', 'Lovelace')}
        {field('email', 'Email', 'email', 'ada@example.com')}
        {field('department', 'Department', 'text', 'Engineering')}
      </div>
      <div className="form-actions">
        <button
          type="button"
          className="btn btn--ghost"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </button>
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? 'Saving…' : 'Save User'}
        </button>
      </div>
    </form>
  );
}
