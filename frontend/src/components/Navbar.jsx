import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

const linkClass = ({ isActive }) =>
  `px-2 py-1 rounded ${isActive ? "bg-indigo-100 text-indigo-700" : "hover:text-indigo-600"}`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <nav className="border-b bg-white">
      <div className="mx-auto flex max-w-5xl items-center gap-4 px-6 py-3">
        <Link to="/" className="text-lg font-bold text-indigo-700">
          Event Tickets
        </Link>
        <NavLink to="/" end className={linkClass}>
          Events
        </NavLink>
        {user && (
          <NavLink to="/my-bookings" className={linkClass}>
            My bookings
          </NavLink>
        )}
        {user?.role === "admin" && (
          <NavLink to="/admin" className={linkClass}>
            Admin
          </NavLink>
        )}

        <div className="ml-auto flex items-center gap-3 text-sm">
          {user ? (
            <>
              <span className="text-slate-600">Hi, {user.name}</span>
              <button onClick={handleLogout} className="rounded border px-3 py-1 hover:bg-slate-100">
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>
                Log in
              </NavLink>
              <NavLink to="/register" className={linkClass}>
                Register
              </NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
