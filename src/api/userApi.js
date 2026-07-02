import axios from 'axios';

const BASE_URL = 'https://jsonplaceholder.typicode.com';

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// JSONPlaceholder users have `name` (full) and `company.name`. We normalize
// into { firstName, lastName, email, department } for the UI.
export const toUiUser = (apiUser) => {
  const rawName = apiUser?.name ?? '';
  const [firstName, ...rest] = rawName.trim().split(/\s+/);
  return {
    id: apiUser.id,
    firstName: firstName || '',
    lastName: rest.join(' ') || '',
    email: apiUser?.email ?? '',
    department: apiUser?.company?.name ?? '',
  };
};

// Convert UI shape back to the API's expected shape.
export const toApiUser = (uiUser) => ({
  name: `${uiUser.firstName} ${uiUser.lastName}`.trim(),
  email: uiUser.email,
  company: { name: uiUser.department },
});

// JSONPlaceholder only has 10 users. To demonstrate pagination at 10/25/50/100
// page sizes, we clone the real API response into ~60 demo users with unique
// ids and emails. The first 10 are the untouched API records; the rest are
// derived. Set `expand = false` to see the raw API response.
const DEPARTMENT_POOL = [
  'Engineering',
  'Product',
  'Design',
  'Marketing',
  'Sales',
  'Finance',
  'People Ops',
  'Customer Success',
  'Data',
  'Legal',
];

const expandDemoUsers = (base) => {
  const rounds = 5;
  const result = [];
  for (let r = 0; r < rounds; r++) {
    base.forEach((u, i) => {
      if (r === 0) {
        result.push(u);
        return;
      }
      const newId = base.length * r + i + 1;
      const [local, domain] = (u.email || 'user@example.com').split('@');
      result.push({
        ...u,
        id: newId,
        email: `${local}.${r}@${domain}`,
        department: DEPARTMENT_POOL[newId % DEPARTMENT_POOL.length],
      });
    });
  }
  return result;
};

export const fetchUsers = async ({ expand = true } = {}) => {
  const { data } = await client.get('/users');
  const normalized = data.map(toUiUser);
  return expand ? expandDemoUsers(normalized) : normalized;
};

export const createUser = async (user) => {
  const { data } = await client.post('/users', toApiUser(user));
  // JSONPlaceholder always returns id: 11 for new resources; we override
  // client-side so multiple additions don't collide.
  return { ...toUiUser(data), ...user };
};

export const updateUser = async (id, user) => {
  const { data } = await client.put(`/users/${id}`, toApiUser(user));
  return { ...toUiUser(data), ...user, id };
};

export const deleteUser = async (id) => {
  await client.delete(`/users/${id}`);
  return id;
};
