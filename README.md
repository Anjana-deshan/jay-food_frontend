# Jay Street Food — Frontend Client

React-based frontend for the **Jay Street Food** web application — a Sri Lankan restaurant menu and admin management system. Built with Vite, React 19, and Tailwind CSS v4.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS v4 (via `@tailwindcss/vite` plugin) |
| Routing | React Router DOM v7 |
| Notifications | react-hot-toast |
| Linting | ESLint 10 with react-hooks + react-refresh plugins |

---

## Project Structure

```
client/
├── public/
│   ├── favicon.svg             # App favicon
│   └── icons.svg               # SVG icon set
├── src/
│   ├── assets/                 # Static assets (images, SVGs)
│   ├── components/
│   │   └── ProtectedRoute.jsx  # Role-based route guard
│   ├── context/
│   │   └── AuthContext.jsx     # Global auth state (token + user)
│   ├── pages/
│   │   ├── JaySriLankanMenu.jsx  # Public-facing menu page
│   │   ├── AdminLogin.jsx        # Admin login page
│   │   └── AdminDashboard.jsx    # Protected admin management panel
│   ├── App.jsx                 # Root component — routing setup
│   ├── App.css                 # Component-level styles
│   ├── index.css               # Global styles + Tailwind import
│   └── main.jsx                # React entry point
├── index.html
├── vite.config.js
├── eslint.config.js
└── package.json
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- The backend server running on `http://localhost:5000` (see `/server`)

### Installation

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

The app will be available at `http://localhost:5173` by default.

### Other Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the project |

---

## Pages

### `/` — Public Menu (`JaySriLankanMenu.jsx`)

The customer-facing menu page. No authentication required.

**Features:**
- Fetches active categories and available menu items from the backend on load
- Full-page loading spinner while data is being fetched
- Hero banner with the restaurant name and brand styling
- Category filter bar — click any category to filter the menu grid
- Responsive menu grid: 1 column on mobile, 2 on tablet, 3 on desktop
- Each card shows the item image, name, description, price, category badge, and availability status
- Empty state with a "View all items" button if a category has no items
- Item images are loaded from the backend's `/uploads/` static directory

---

### `/admin/login` — Admin Login (`AdminLogin.jsx`)

The login page for admin users only.

**Features:**
- Email and password form with client-side validation
- Show/hide password toggle with inline SVG eye icons
- Calls `POST /api/auth/login` on the backend
- Blocks login if the returned user role is not `admin`
- On success, stores the JWT and user data via `AuthContext` and redirects to the original protected page (or `/admin`)
- Toast notifications for loading, success, and error states
- "Setup guide" hint for first-time setup that explains how to use the seed-admin endpoint
- "Back to menu" link

---

### `/admin` — Admin Dashboard (`AdminDashboard.jsx`)

Protected route — accessible only to authenticated admin users.

**Features:**

**Stats bar** — three summary cards at the top:
- Total menu items
- Total categories
- Average item price (LKR)

**Navbar:**
- Brand logo and title
- "Add Category" and "Add Menu Item" buttons (desktop)
- Responsive hamburger menu (mobile) with a full action drawer including user info and logout

**Menu Items table:**
- Desktop: a full data table with columns for item image, name, category badge, price, availability status, and description
- Mobile: a card-based list layout with image, name, price, category, status, and a truncated description
- Loading spinner while items are being fetched
- Empty state with a prompt to add the first item

**Add Category modal:**
- Fields: Category Name (required), Description (optional)
- Posts to `POST /api/admin/categories` with the admin JWT
- Refreshes the categories list on success

**Add Menu Item modal:**
- Fields: Item Name, Category (dropdown populated from live categories), Price (LKR), Description
- Image upload with drag-and-drop support
  - Click to browse or drag a file onto the drop zone
  - Live image preview with a remove button
  - Client-side validation: only JPEG, JPG, PNG, or WEBP; max 5 MB
  - Sends `multipart/form-data` to `POST /api/admin/menu`
- Refreshes the menu items list on success

---

## Routing

Routing is handled by React Router DOM v7 in `App.jsx`.

| Path | Component | Access |
|---|---|---|
| `/` | `JaySriLankanMenu` | Public |
| `/admin/login` | `AdminLogin` | Public |
| `/admin` | `AdminDashboard` | Admin only (protected) |

---

## Authentication

Authentication state is managed globally with React Context (`AuthContext.jsx`).

### What it stores

| Value | Description |
|---|---|
| `token` | The JWT returned by the backend on login |
| `user` | Object containing `id`, `name`, `email`, and `role` |
| `isLoggedIn` | `true` if a token is present |
| `isAdmin` | `true` if `user.role === 'admin'` |

### Persistence

The token and user are persisted to `localStorage` under the keys `jsf_token` and `jsf_user`. They are restored on page refresh via lazy state initializers and cleared from storage on logout.

### Hook

```jsx
import { useAuth } from '../context/AuthContext';

const { token, user, isLoggedIn, isAdmin, login, logout } = useAuth();
```

Throws an error if used outside of `<AuthProvider>`.

---

## Route Protection

`ProtectedRoute.jsx` wraps routes that require authentication.

```jsx
<Route
  path="/admin"
  element={
    <ProtectedRoute role="admin">
      <AdminDashboard />
    </ProtectedRoute>
  }
/>
```

**Redirect logic:**
- Not logged in → redirected to `/admin/login` (preserves the original destination in `location.state.from`)
- Logged in but wrong role → redirected to `/`
- Correct role → renders the child component

---

## Styling

- **Tailwind CSS v4** is integrated via the `@tailwindcss/vite` plugin — no `tailwind.config.js` file is needed.
- Custom brand colors are defined in `index.css` using the `@theme` directive:

```css
@theme {
  --color-brand-orange: #FF5A00;
  --color-brand-dark:   #1A1A1A;
}
```

- The primary brand palette is **orange** (`orange-500` / `#FF5A00`) throughout the UI.
- All interactive elements include hover, focus, and active states.
- The layout is fully responsive across mobile, tablet, and desktop breakpoints.

---

## Toast Notifications

[react-hot-toast](https://react-hot-toast.com/) is configured globally in `App.jsx`:

- Position: top-right
- Duration: 3.5 seconds
- Custom orange success icon theme to match the brand
- Used across login, logout, form submissions, and fetch error states

---

## API Communication

All API calls go to `http://localhost:5000`. The base URL is currently hardcoded in each page/component.

| Operation | Method | Endpoint |
|---|---|---|
| Fetch public categories | `GET` | `/api/categories` |
| Fetch public menu items | `GET` | `/api/menu` |
| Admin login | `POST` | `/api/auth/login` |
| Fetch admin categories | `GET` | `/api/admin/categories` |
| Create category | `POST` | `/api/admin/categories` |
| Fetch admin menu items | `GET` | `/api/admin/menu` |
| Create menu item | `POST` | `/api/admin/menu` |

Protected admin requests include the JWT in the `Authorization: Bearer <token>` header. The menu item creation request uses `multipart/form-data` — the `Content-Type` header is intentionally omitted so the browser sets the correct boundary automatically.
