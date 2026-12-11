---
inclusion: fileMatch
fileMatch: frontend/src/**/*.{js,jsx}
---

# Frontend Standards Steering

## Component Architecture

### Hierarchy

```
Pages (route-level, one per URL)
  └── Layout components (Navbar, Footer, ProtectedRoute)
       └── Feature components (RestaurantCard, CartSidebar)
            └── UI atoms (Button, Input, Badge, Spinner)
```

### Rules

- Pages are connected to React Router; they fetch data and compose components
- Feature components receive props; they own no route or navigation logic
- UI atoms are pure presentational; they receive all data and callbacks as props
- No page renders another page

## Component File Template

```jsx
import PropTypes from 'prop-types';

function ComponentName({ prop1, prop2 }) {
  // hooks at top
  // derived values
  // event handlers
  return (
    // JSX
  );
}

ComponentName.propTypes = {
  prop1: PropTypes.string.isRequired,
  prop2: PropTypes.func,
};

ComponentName.defaultProps = {
  prop2: () => {},
};

export default ComponentName;
```

## State Management

- **Local state**: `useState` for form values, toggles, transient UI state
- **Context**: `AuthContext` (user session), `CartContext` (cart items)
- **Server state**: fetched per page; use `useEffect` + `useState` for loading/data/error
- No Redux, Zustand, or other state libraries in MVP

## API Layer

All API calls go through `src/api/client.js`:

```js
import client from '../api/client';

// In a component or hook:
const response = await client.get('/restaurants');
const { data } = response.data; // unwrap the envelope
```

The Axios instance (`client.js`) handles:
- Base URL (`http://localhost:5000/api`)
- Authorization header injection from localStorage token
- 401 response → automatic token refresh attempt
- 403/404/500 → pass error through for caller to handle

## Forms

- Controlled inputs: value and onChange always paired
- Validate on submit; show inline field errors
- Disable submit button while request is pending
- Clear form on successful submission
- Example pattern:

```jsx
const [email, setEmail] = useState('');
const [error, setError] = useState('');

const handleSubmit = async (e) => {
  e.preventDefault();
  setError('');
  if (!email) { setError('Email is required'); return; }
  try {
    await login({ email, password });
  } catch (err) {
    setError(err.response?.data?.error?.message || 'Login failed');
  }
};
```

## Routing

React Router v6 patterns:

```jsx
// Protected route — redirect to /login if not authenticated
<Route element={<ProtectedRoute />}>
  <Route path="/orders" element={<OrderHistory />} />
</Route>

// Role route — redirect if wrong role
<Route element={<RoleRoute roles={['RESTAURANT_ADMIN']} />}>
  <Route path="/restaurant/dashboard" element={<Dashboard />} />
</Route>
```

## Styling with Tailwind CSS

- Use Tailwind utility classes exclusively; no inline styles, no CSS modules, no styled-components
- Responsive design: mobile-first (`sm:`, `md:`, `lg:` prefixes)
- Color palette: use Tailwind defaults; define brand colors in `tailwind.config.js`
- Dark mode: not required for MVP

## Loading and Error States

Every component that fetches data MUST handle:

```jsx
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);
const [data, setData] = useState(null);

// Show <Spinner /> when loading
// Show error message when error
// Show data when available
```

## Currency Formatting

Always use the `formatCurrency` utility:

```js
import { formatCurrency } from '../utils/formatCurrency';
formatCurrency(12.5); // "$12.50"
```

Never format prices inline with template literals.

## Date and Time

Use `toLocaleDateString` and `toLocaleTimeString` for display:

```js
new Date(order.createdAt).toLocaleDateString('en-US', {
  year: 'numeric', month: 'short', day: 'numeric'
});
```

## Order Status Badges

Use the `OrderStatusBadge` component for all order status displays. Never hardcode status colors inline.

## Accessibility

- All interactive elements (`button`, `a`, `input`) must be keyboard-reachable
- Images must have `alt` text
- Forms must have labels associated with inputs via `htmlFor`/`id` pairs
- Error messages must be announced to screen readers (use `role="alert"`)

## Performance

- Lazy-load page-level components: `const OrderHistory = lazy(() => import('./pages/customer/OrderHistory'))`
- Wrap lazy-loaded routes in `<Suspense fallback={<Spinner />}>`
- Do not fetch data inside loops; batch requests where possible
