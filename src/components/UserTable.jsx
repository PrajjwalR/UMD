import { ArrowUp, ArrowDown, ChevronsUpDown, Pencil, Trash2, Mail } from 'lucide-react';

const COLUMNS = [
  { key: 'id', label: 'ID', sortable: true, className: 'col-id' },
  { key: 'firstName', label: 'First Name', sortable: true },
  { key: 'lastName', label: 'Last Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true, className: 'col-email' },
  { key: 'department', label: 'Department', sortable: true },
];

const avatarColors = [
  '#5b8def',
  '#f4a15b',
  '#8a63d2',
  '#3ea981',
  '#e56b8b',
  '#4bb0c2',
  '#c47bd4',
  '#d5a442',
];

const initials = (u) =>
  `${(u.firstName?.[0] || '').toUpperCase()}${(u.lastName?.[0] || '').toUpperCase()}` || '?';

const colorFor = (id) => avatarColors[Math.abs(Number(id) || 0) % avatarColors.length];

const SortIcon = ({ dir }) => {
  if (dir === 'asc') return <ArrowUp size={14} />;
  if (dir === 'desc') return <ArrowDown size={14} />;
  return <ChevronsUpDown size={14} className="col-sort--dim" />;
};

export default function UserTable({ users, sort, onSort, onEdit, onDelete }) {
  const handleSort = (key) => {
    if (!key) return;
    if (sort.key === key) {
      onSort({ key, dir: sort.dir === 'asc' ? 'desc' : 'asc' });
    } else {
      onSort({ key, dir: 'asc' });
    }
  };

  return (
    <div className="table-wrap">
      <table className="user-table">
        <thead>
          <tr>
            {COLUMNS.map((col) => (
              <th
                key={col.key}
                className={col.className}
                aria-sort={
                  sort.key === col.key
                    ? sort.dir === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : 'none'
                }
              >
                <button
                  type="button"
                  className="col-sort"
                  onClick={() => handleSort(col.key)}
                >
                  <span>{col.label}</span>
                  <SortIcon dir={sort.key === col.key ? sort.dir : null} />
                </button>
              </th>
            ))}
            <th className="col-actions" aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td className="col-id">
                <span className="mono">#{u.id}</span>
              </td>
              <td>
                <div className="cell-user">
                  <span className="avatar" style={{ background: colorFor(u.id) }}>
                    {initials(u)}
                  </span>
                  <span>{u.firstName}</span>
                </div>
              </td>
              <td>{u.lastName}</td>
              <td className="col-email">
                <a href={`mailto:${u.email}`} className="link-email">
                  <Mail size={15} />
                  {u.email}
                </a>
              </td>
              <td>
                <span className="chip">{u.department}</span>
              </td>
              <td className="col-actions">
                <div className="row-actions">
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => onEdit(u)}
                    aria-label={`Edit ${u.firstName} ${u.lastName}`}
                    title="Edit"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn--danger"
                    onClick={() => onDelete(u)}
                    aria-label={`Delete ${u.firstName} ${u.lastName}`}
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
