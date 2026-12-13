import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { useToast } from "../ToastContext";
import { APP_NAME, buttonClass } from "../styles";

const linkClass = ({ isActive }) =>
  `text-sm font-medium underline-offset-[18px] transition-colors ${
    isActive ? "text-coral-dark underline decoration-2" : "text-muted hover:text-ink"
  }`;

const textAction = "text-sm font-medium text-muted hover:text-ink";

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
    <div className="flex items-center gap-5">
      <span className="text-sm text-ink">{user.name}</span>
      <button onClick={handleLogout} className={textAction}>
        Log out
      </button>
    </div>
  ) : (
    <div className="flex items-center gap-4">
      <Link to="/login" onClick={close} className={textAction}>
        Log in
      </Link>
      <Link to="/register" onClick={close} className={`${buttonClass} px-4 py-2`}>
        Sign up
      </Link>
    </div>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper">
      {/* Fixed height (h-14) so the sticky filter bar can sit right under it */}
      <nav className="mx-auto flex h-14 max-w-6xl items-center gap-8 px-4 sm:px-6">
        <Link to="/" onClick={close} className="flex items-center gap-2">
          <span className="h-3.5 w-3.5 rounded-sm bg-coral-dark" aria-hidden="true" />
          <span className="text-lg font-bold tracking-tight">{APP_NAME}</span>
        </Link>

        <div className="hidden items-center gap-7 md:flex">{links}</div>
        <div className="ml-auto hidden md:block">{account}</div>

        {/* Mobile: a menu button instead of the links */}
        <button onClick={() => setOpen(!open)} className="ml-auto text-sm font-semibold md:hidden" aria-expanded={open}>
          {open ? "Close" : "Menu"}
        </button>
      </nav>

      {open && (
        <div className="space-y-4 border-t border-line px-4 py-4 md:hidden">
          <div className="flex flex-col gap-4">{links}</div>
          <div className="border-t border-line pt-4">{account}</div>
        </div>
      )}
    </header>
  );
}
