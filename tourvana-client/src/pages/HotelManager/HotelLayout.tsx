import { NavLink, Outlet } from 'react-router-dom';

export default function HotelLayout() {
  return (
    <div className="max-w-7xl mx-auto p-4">
      <h1 className="text-2xl font-semibold mb-4">Hotel Manager</h1>
      <div className="flex gap-4 mb-4 border-b">
        <Tab to="rooms" label="Rooms" />
        <Tab to="bookings" label="Bookings" />
        <Tab to="packages" label="Packages" />
        <Tab to="reports" label="Reports" />
      </div>
      <Outlet />
    </div>
  );
}

function Tab({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `-mb-px px-3 py-2 border-b-2 ${isActive ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-600'}`
      }
      end
    >
      {label}
    </NavLink>
  );
}

