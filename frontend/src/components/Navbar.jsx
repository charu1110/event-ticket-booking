import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { useToast } from "../ToastContext";
import { APP_NAME, buttonClass, secondaryButtonClass } from "../styles";

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? "bg-violet-50 text-violet-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
  }`;

// "Priya Sharma" → "PS"
function initials(name) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [open, setOpen] = useState(false); // the mobile menu
  const close = () => setOpen(false);

  function handleLogout() {
    logout();
    close();
    toast.success("You are logged out.");
    navigate("/login");
  }

  // The same links are used in the desktop bar and in the mobile menu.
  const links = (
    <>
      <NavLink to="/" end className={linkClass} onClick={close}>
        Events
      </NavLink>
      {user && (
        <NavLink to="/my-bookings" className={linkClass} onClick={close}>
          My bookings
        </NavLink>
      )}
      {user?.role === "admin" && (
        <NavLink to="/admin" className={linkClass} onClick={close}>
          Admin
        </NavLink>
      )}
    </>
  );

  const account = user ? (
    <div className="flex items-center gap-3">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-linear-to-br from-violet-500 to-fuchsia-500 text-sm font-bold text-white">
        {initials(user.name)}
      </span>
      <span className="text-sm font-medium text-slate-700">{user.name}</span>
      <button onClick={handleLogout} className={`${secondaryButtonClass} px-3 py-1.5 text-sm`}>
        Log out
      </button>
    </div>
  ) : (
    <div className="flex items-center gap-2">
      <Link to="/login" onClick={close} className={`${secondaryButtonClass} px-4 py-2 text-sm`}>
        Log in
      </Link>
      <Link to="/register" onClick={close} className={`${buttonClass} px-4 py-2 text-sm`}>
        Sign up
      </Link>
    </div>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-lg">
      <nav className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3 sm:px-6">
        <Link to="/" onClick={close} className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-violet-600 to-fuchsia-600 text-lg shadow-md shadow-violet-500/30">
            🎟️
          </span>
          <span className="text-lg font-extrabold tracking-tight text-slate-900">{APP_NAME}</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">{links}</div>
        <div className="ml-auto hidden md:block">{account}</div>

        {/* Mobile: a menu button instead of the links */}
        <button
          onClick={() => setOpen(!open)}
          className="ml-auto rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            {open ? (
              <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </nav>

      {open && (
        <div className="space-y-3 border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">{links}</div>
          <div className="border-t border-slate-100 pt-3">{account}</div>
        </div>
      )}
    </header>
  );
}
