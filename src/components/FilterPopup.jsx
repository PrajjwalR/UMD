import { useEffect, useRef, useState } from 'react';
import { Filter, X } from 'lucide-react';

const EMPTY = { firstName: '', lastName: '', email: '', department: '' };

export default function FilterPopup({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value || EMPTY);
  const wrapperRef = useRef(null);

  useEffect(() => {
    setDraft(value || EMPTY);
  }, [value]);

  useEffect(() => {
    if (!open) return undefined;
    const onClick = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const activeCount = Object.values(value || {}).filter((v) => v && v.trim()).length;

  const setField = (k) => (e) => setDraft((d) => ({ ...d, [k]: e.target.value }));

  const apply = () => {
    onChange(draft);
    setOpen(false);
  };

  const clear = () => {
    setDraft(EMPTY);
    onChange(EMPTY);
  };

  return (
    <div className="filter" ref={wrapperRef}>
      <button
        type="button"
        className={`btn btn--secondary${activeCount ? ' btn--badge' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <Filter size={16} />
        <span>Filters</span>
        {activeCount > 0 && <span className="badge">{activeCount}</span>}
      </button>

      {open && (
        <div className="filter__popup" role="dialog" aria-label="Filter users">
          <header className="filter__header">
            <h3 className="filter__title">Filter users</h3>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setOpen(false)}
              aria-label="Close filters"
            >
              <X size={16} />
            </button>
          </header>

          <div className="filter__body">
            {[
              ['firstName', 'First Name'],
              ['lastName', 'Last Name'],
              ['email', 'Email'],
              ['department', 'Department'],
            ].map(([key, label]) => (
              <div className="form-field" key={key}>
                <label className="form-label" htmlFor={`filter-${key}`}>
                  {label}
                </label>
                <input
                  id={`filter-${key}`}
                  className="form-input"
                  value={draft[key]}
                  onChange={setField(key)}
                  placeholder={`Contains…`}
                  autoComplete="off"
                />
              </div>
            ))}
          </div>

          <footer className="filter__footer">
            <button type="button" className="btn btn--ghost" onClick={clear}>
              Clear all
            </button>
            <button type="button" className="btn btn--primary" onClick={apply}>
              Apply filters
            </button>
          </footer>
        </div>
      )}
    </div>
  );
}
