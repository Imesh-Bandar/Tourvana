## Tourvana Client (React + Vite + Tailwind)

### Run

1. Copy `.env.example` to `.env` and adjust if needed.
```
cp .env.example .env
```
2. Install deps and start dev server:
```
npm install
npm run dev
```

App runs on `http://localhost:5173` by default.

### Env

```
VITE_API_BASE_URL=http://localhost:8085
```

### Auth

- Admin credentials for testing: `admin@tourvana.com` / `Admin@123`
- Login endpoint: `POST /api/v1/auth/login`
- Register endpoint: `POST /api/v1/auth/register`
- Edit profile: `PUT /api/v1/auth/edit/profile`

### Architecture

- Centralized Axios client at `src/lib/api/client.ts` that adds `Authorization: Bearer <token>` and redirects to `/signin` on 401.
- Auth context at `src/context/AuthContext.tsx` with `login`, `logout`, `register`, and `updateProfile` (FormData) helpers.
- Protected routing with `src/components/routing/PrivateRoute.tsx`.
- Tailwind CSS integrated via `@tailwindcss/vite` plugin and `src/index.css`.

### Pages & Components (initial)

- `Home`, `About`, `SignIn`, `SignUp` placeholders
- Header with role-aware links; protected placeholders for Admin, Manager, Hotel, Bookings, Profile

### Next Steps

- Build Admin dashboard (pending users, filter, approve/reject, view details)
- Event Manager (CRUD events with image upload and bookings)
- Hotel Manager (rooms/packages CRUD, bookings, reports)
- Tourist flows (search providers, booking, history)
- Reusable components: Card, Modal, Spinner, Pagination, Forms, FileUploader, Toasts
- Tests with React Testing Library; ESLint/Prettier configs

