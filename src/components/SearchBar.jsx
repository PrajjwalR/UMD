import { Search, X } from 'lucide-react';

export default function SearchBar({ value, onChange, placeholder = 'Search users…' }) {
  return (
    <div className="search">
      <Search size={16} className="search__icon" />
      <input
        type="text"
        className="search__input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search users"
      />
      {value && (
        <button
          type="button"
          className="search__clear icon-btn"
          onClick={() => onChange('')}
          aria-label="Clear search"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
