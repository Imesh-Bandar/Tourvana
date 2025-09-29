# Tourvana Client

React + Vite + TypeScript app using Tailwind CSS, React Router, Axios, and React Context for authentication.

## Setup

1. Copy env and set API base URL

```bash
cp .env.example .env
# edit .env if needed
```

2. Install deps and run

```bash
npm install
npm run dev
```

App runs at http://localhost:5173

## Tech
- React (functional components + hooks)
- TypeScript
- Tailwind CSS
- React Router
- Axios (central client with JWT interceptor)
- react-hot-toast for notifications
- Vitest + RTL for tests

## Auth
- Login: POST `${VITE_API_BASE_URL}/api/v1/auth/login`
- Register: POST `${VITE_API_BASE_URL}/api/v1/auth/register` (multi-step UI)
- Edit profile: PUT `${VITE_API_BASE_URL}/api/v1/auth/edit/profile` (FormData)
- 401 responses auto-redirect to `/login`
- Token stored in memory + localStorage (dev). For production prefer httpOnly cookies.

Admin test credentials:
- email: admin@tourvana.com
- password: Admin@123

## Scripts
- `npm run dev` — start dev server
- `npm run build` — production build
- `npm run preview` — preview build

## API examples
- Get pending users: `GET ${VITE_API_BASE_URL}/api/v1/admin/users/pending-verification`
- Approve provider: `PUT ${VITE_API_BASE_URL}/api/v1/admin/users/verify/hotel_manager` body:
```json
{ "userId": "68b498fc89ba3bb1147072f8", "approved": true }
```
- Approve documents: `PUT ${VITE_API_BASE_URL}/api/v1/admin/users/verify/hotel_manager/documents` body:
```json
{ "status": "approved", "comments": "All documents verified and approved" }
```

## Components & Pages
- Common: `Navbar`, `Card`, `Modal`, `Spinner`, `Pagination`, `SearchBar`, `DateRangePicker`
- Forms: `FormInput`, `FileUploader`
- Pages: Login, Signup, Forgot/Reset, Home, Search, Provider details, Booking history, Profile edit, Admin dashboard, Event manager dashboard, Hotel manager dashboard

## Tests
- Add smoke tests under `src/__tests__/` (Login, Event form, Search). Run with Vitest.

## Notes
- All uploads use FormData
- Lists include pagination, loading, and empty states
- Sorting and advanced filters can be added via query params