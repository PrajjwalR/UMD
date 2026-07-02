import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Plus,
  RefreshCw,
  Users as UsersIcon,
  AlertTriangle,
  LayoutList,
  Infinity as InfinityIcon,
} from 'lucide-react';

import { createUser, deleteUser, fetchUsers, updateUser } from './api/userApi';
import SearchBar from './components/SearchBar';
import FilterPopup from './components/FilterPopup';
import Pagination from './components/Pagination';
import UserTable from './components/UserTable';
import UserForm from './components/UserForm';
import Modal from './components/Modal';
import ConfirmDialog from './components/ConfirmDialog';
import EmptyState from './components/EmptyState';
import ToastStack from './components/Toast';
import useToast from './hooks/useToast';

const EMPTY_FILTER = { firstName: '', lastName: '', email: '', department: '' };
const INFINITE_BATCH = 20;

const includes = (haystack, needle) =>
  (haystack || '').toString().toLowerCase().includes(needle.toLowerCase());

export default function App() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fatalError, setFatalError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filters, setFilters] = useState(EMPTY_FILTER);
  const [sort, setSort] = useState({ key: 'id', dir: 'asc' });

  const [mode, setMode] = useState('pagination'); // 'pagination' | 'infinite'
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [infiniteCount, setInfiniteCount] = useState(INFINITE_BATCH);
  const sentinelRef = useRef(null);
  const topbarRef = useRef(null);
  const toolbarRef = useRef(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const toast = useToast();

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setFatalError(null);
    try {
      const data = await fetchUsers();
      setUsers(data);
    } catch (err) {
      setFatalError(err?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // Keep --topbar-h and --toolbar-h in sync with real element heights so the
  // sticky offsets used in infinite-scroll mode are pixel-accurate at any
  // viewport width (e.g. when the subtitle wraps).
  useEffect(() => {
    const setVars = () => {
      const root = document.documentElement;
      if (topbarRef.current) {
        root.style.setProperty(
          '--topbar-h',
          `${topbarRef.current.getBoundingClientRect().height}px`,
        );
      }
      if (toolbarRef.current) {
        root.style.setProperty(
          '--toolbar-h',
          `${toolbarRef.current.getBoundingClientRect().height}px`,
        );
      }
    };
    setVars();
    const ro = new ResizeObserver(setVars);
    if (topbarRef.current) ro.observe(topbarRef.current);
    if (toolbarRef.current) ro.observe(toolbarRef.current);
    window.addEventListener('resize', setVars);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', setVars);
    };
  }, [loading, fatalError, mode]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 220);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    setPage(1);
    setInfiniteCount(INFINITE_BATCH);
  }, [debouncedSearch, filters, pageSize, mode, sort]);

  const filtered = useMemo(() => {
    let list = users;
    if (debouncedSearch) {
      list = list.filter((u) =>
        ['firstName', 'lastName', 'email', 'department'].some((k) =>
          includes(u[k], debouncedSearch),
        ),
      );
    }
    const activeFilters = Object.entries(filters).filter(([, v]) => v && v.trim());
    if (activeFilters.length) {
      list = list.filter((u) =>
        activeFilters.every(([k, v]) => includes(u[k], v.trim())),
      );
    }
    const { key, dir } = sort;
    const mult = dir === 'desc' ? -1 : 1;
    return [...list].sort((a, b) => {
      const av = a[key];
      const bv = b[key];
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * mult;
      return (
        String(av ?? '').localeCompare(String(bv ?? ''), undefined, {
          sensitivity: 'base',
        }) * mult
      );
    });
  }, [users, debouncedSearch, filters, sort]);

  const total = filtered.length;

  const visible = useMemo(() => {
    if (mode === 'infinite') {
      return filtered.slice(0, Math.min(infiniteCount, filtered.length));
    }
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [mode, filtered, infiniteCount, page, pageSize]);

  // IntersectionObserver — advance the infinite cursor when the sentinel
  // enters the viewport, until the full filtered set is shown.
  useEffect(() => {
    if (mode !== 'infinite') return undefined;
    const el = sentinelRef.current;
    if (!el) return undefined;
    if (infiniteCount >= filtered.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInfiniteCount((c) => Math.min(c + INFINITE_BATCH, filtered.length));
        }
      },
      { rootMargin: '120px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [mode, filtered.length, infiniteCount]);

  const openCreate = () => {
    setEditingUser(null);
    setFormOpen(true);
  };

  const openEdit = (user) => {
    setEditingUser(user);
    setFormOpen(true);
  };

  const closeForm = () => {
    if (saving) return;
    setFormOpen(false);
    setEditingUser(null);
  };

  const handleSubmit = async (values) => {
    setSaving(true);
    try {
      if (editingUser) {
        const updated = await updateUser(editingUser.id, values);
        setUsers((prev) =>
          prev.map((u) => (u.id === editingUser.id ? { ...u, ...updated } : u)),
        );
        toast.success(`Updated ${values.firstName} ${values.lastName}`);
      } else {
        const created = await createUser(values);
        // JSONPlaceholder always returns id=11 for POST — assign a unique local
        // id so multiple additions don't collide.
        const nextId = Math.max(0, ...users.map((u) => Number(u.id) || 0)) + 1;
        setUsers((prev) => [...prev, { ...created, id: nextId }]);
        toast.success(`Added ${values.firstName} ${values.lastName}`);
      }
      setFormOpen(false);
      setEditingUser(null);
    } catch (err) {
      toast.error(err?.message || 'Failed to save user');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteUser(pendingDelete.id);
      setUsers((prev) => prev.filter((u) => u.id !== pendingDelete.id));
      toast.success(`Deleted ${pendingDelete.firstName} ${pendingDelete.lastName}`);
      setPendingDelete(null);
    } catch (err) {
      toast.error(err?.message || 'Failed to delete user');
    } finally {
      setDeleting(false);
    }
  };

  const activeFilterCount = Object.values(filters).filter((v) => v && v.trim()).length;
  const hasActiveFiltering = Boolean(debouncedSearch) || activeFilterCount > 0;
  const infiniteExhausted = mode === 'infinite' && visible.length >= total;

  return (
    <div className={`app app--${mode}`}>
      <div className="topbar" ref={topbarRef}>
        <div className="topbar__inner">
          <div className="app__brand">
            <div className="app__logo">
              <UsersIcon size={22} />
            </div>
            <div>
              <h1 className="app__title">User Management</h1>
              <p className="app__subtitle">
                Manage your team members and their access
                {/* <span
                  className="app__note"
                  title="JSONPlaceholder /users returns 10 real users; we clone them into ~50 demo rows so pagination is visible."
                >
                  · demo-seeded
                </span> */}
              </p>
            </div>
          </div>
          <div className="app__header-actions">
            <button
              type="button"
              className="btn btn--onbrand-ghost"
              onClick={loadUsers}
              disabled={loading}
            >
              <RefreshCw size={18} className={loading ? 'spin' : ''} />
              <span>Refresh</span>
            </button>
            <button type="button" className="btn btn--onbrand" onClick={openCreate}>
              <Plus size={18} />
              <span>Add User</span>
            </button>
          </div>
        </div>
      </div>

      <main className="app__content">
        <section className="card">
          <div className="toolbar" ref={toolbarRef}>
            <div className="toolbar__left">
              <SearchBar value={search} onChange={setSearch} />
            </div>
            <div className="toolbar__right">
              <FilterPopup value={filters} onChange={setFilters} />
            </div>
          </div>

          {fatalError ? (
            <div className="banner banner--error" role="alert">
              <AlertTriangle size={16} />
              <div className="banner__text">
                <strong>Couldn't load users.</strong>
                <span> {fatalError}</span>
              </div>
              <button type="button" className="btn btn--ghost" onClick={loadUsers}>
                Retry
              </button>
            </div>
          ) : loading ? (
            <div className="loading">
              <div className="spinner" />
              <span>Loading users…</span>
            </div>
          ) : total === 0 ? (
            <EmptyState
              title={hasActiveFiltering ? 'No users match' : 'No users yet'}
              description={
                hasActiveFiltering
                  ? 'Try clearing your search or filters.'
                  : 'Add your first user to get started.'
              }
              action={
                hasActiveFiltering ? (
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={() => {
                      setSearch('');
                      setFilters(EMPTY_FILTER);
                    }}
                  >
                    Clear filters
                  </button>
                ) : (
                  <button type="button" className="btn btn--primary" onClick={openCreate}>
                    <Plus size={16} />
                    Add User
                  </button>
                )
              }
            />
          ) : (
            <>
              <UserTable
                users={visible}
                sort={sort}
                onSort={setSort}
                onEdit={openEdit}
                onDelete={setPendingDelete}
              />

              {mode === 'infinite' && (
                <div className="infinite">
                  {!infiniteExhausted ? (
                    <div ref={sentinelRef} className="infinite__sentinel">
                      <div className="spinner spinner--sm" />
                      <span>Loading more…</span>
                    </div>
                  ) : (
                    <div className="infinite__end">
                      You've reached the end · <strong>{total}</strong> users
                    </div>
                  )}
                </div>
              )}

              <div className="footer-bar">
                <div className="mode-toggle" role="group" aria-label="View mode">
                  <button
                    type="button"
                    className={`mode-toggle__btn${mode === 'pagination' ? ' mode-toggle__btn--active' : ''}`}
                    onClick={() => setMode('pagination')}
                    aria-pressed={mode === 'pagination'}
                  >
                    <LayoutList size={16} />
                    <span>Pagination</span>
                  </button>
                  <button
                    type="button"
                    className={`mode-toggle__btn${mode === 'infinite' ? ' mode-toggle__btn--active' : ''}`}
                    onClick={() => setMode('infinite')}
                    aria-pressed={mode === 'infinite'}
                  >
                    <InfinityIcon size={16} />
                    <span>Infinite Scroll</span>
                  </button>
                </div>

                {mode === 'pagination' ? (
                  <Pagination
                    page={page}
                    pageSize={pageSize}
                    total={total}
                    onPageChange={setPage}
                    onPageSizeChange={setPageSize}
                  />
                ) : (
                  <div className="footer-bar__info">
                    Showing <strong>{visible.length}</strong> of{' '}
                    <strong>{total}</strong>
                  </div>
                )}
              </div>
            </>
          )}
        </section>
      </main>

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={editingUser ? 'Edit User' : 'Add User'}
      >
        <UserForm
          initialValue={editingUser}
          onSubmit={handleSubmit}
          onCancel={closeForm}
          submitting={saving}
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this user?"
        message={
          pendingDelete
            ? `${pendingDelete.firstName} ${pendingDelete.lastName} will be removed from the list. This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => (!deleting ? setPendingDelete(null) : null)}
        loading={deleting}
      />

      <ToastStack toasts={toast.toasts} onDismiss={toast.dismiss} />
    </div>
  );
}
