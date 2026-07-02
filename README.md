# User Management Dashboard

A simple, responsive React app for viewing, adding, editing, and deleting users
against the JSONPlaceholder mock REST API.

## Stack

- **React 19** + **Vite** (JSX, no TypeScript to keep the surface small)
- **Axios** for HTTP
- **lucide-react** for icons
- Pure CSS with a small design-token system — no Tailwind / UI library

## Getting started

```bash
npm install
npm run dev      # start dev server (http://localhost:5173)
npm run build    # production build
npm run preview  # preview built app
```

## Features

- **List users** with ID, First Name, Last Name, Email, and Department
- **Add / Edit / Delete** users through a modal form with a confirm dialog
- **Search** across all fields (debounced) + column-header **sort** (asc/desc)
- **Filter popup** with per-field contains filters (First Name, Last Name, Email, Department)
- **Pagination** with selectable page sizes (10, 25, 50, 100)
- **Client-side validation** — required fields, name character set, email format
- **Error handling** — inline retry banner on fetch failure, toast on CRUD failure
- **Responsive** — table scrolls horizontally on mobile; form collapses to single column
- **A11y**: keyboard-navigable buttons, `aria-sort`, `aria-modal`, focus rings, ESC to close modals

## Project structure

```
src/
├── api/userApi.js        # axios wrapper for /users + shape normalization
├── components/
│   ├── UserTable.jsx     # sortable table with per-row actions
│   ├── UserForm.jsx      # add/edit form with validation
│   ├── FilterPopup.jsx   # per-field contains filters
│   ├── SearchBar.jsx     # global search
│   ├── Pagination.jsx    # page controls + page-size selector
│   ├── Modal.jsx         # base modal (used by form + confirm)
│   ├── ConfirmDialog.jsx # destructive-action confirmation
│   ├── EmptyState.jsx    # zero-results / zero-data view
│   └── Toast.jsx         # transient notifications
├── hooks/useToast.js     # toast state hook
├── utils/validators.js   # form validation rules
├── App.jsx               # orchestrator: state, filtering, sorting, CRUD
├── main.jsx              # entry
└── index.css             # design tokens + component styles
```

## Assumptions

1. **Field mapping** — JSONPlaceholder's `/users` returns `name` (full) and
   `company.name`. We split `name` into `firstName` / `lastName` on whitespace
   and use `company.name` as `department`. See `api/userApi.js`.
2. **POST returns `id: 11` for every new user** on JSONPlaceholder. We assign a
   client-side incrementing id so multiple additions don't collide in the UI.
3. **API mutations are simulated** — POST/PUT/DELETE return success but the
   server state doesn't change. We reflect changes in local state so the UI
   feels real, and a fresh page load will re-fetch the original 10 users.
4. **Only 10 users exist** on JSONPlaceholder. To demonstrate pagination at
   the required 10/25/50/100 page sizes we fetch the real 10 and clone them
   client-side into ~50 demo rows with unique ids/emails/departments. The
   header shows a "demo-seeded" chip explaining this. Set `expand: false` in
   `fetchUsers()` to see the raw API response only.
5. **Search is client-side** across all four fields, case-insensitive
   substring; combines with filter popup values (AND semantics).
