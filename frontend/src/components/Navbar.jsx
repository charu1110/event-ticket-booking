import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { useToast } from "../ToastContext";
import { APP_NAME, buttonClass } from "../styles";

const linkClass = ({ isActive }) =>
  `font-mono text-xs font-medium tracking-[0.14em] uppercase underline-offset-[10px] transition ${
    isActive ? "text-ink underline decoration-accent decoration-2" : "text-ink/60 hover:text-ink"
  }`;

const textAction = "font-mono text-xs font-medium tracking-[0.14em] uppercase text-ink/70 hover:text-ink";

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
      <span className="font-mono text-xs tracking-[0.14em] text-ink uppercase">{user.name}</span>
      <button onClick={handleLogout} className={textAction}>
        Log out
      </button>
    </div>
  ) : (
    <div className="flex items-center gap-5">
      <Link to="/login" onClick={close} className={textAction}>
        Log in
      </Link>
      <Link to="/register" onClick={close} className={`${buttonClass} px-4 py-2`}>
        Sign up
      </Link>
    </div>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-ink bg-paper">
      <nav className="mx-auto flex max-w-6xl items-center gap-10 px-4 py-4 sm:px-8">
        <Link to="/" onClick={close} className="flex items-center gap-2.5">
          <span className="h-3.5 w-3.5 bg-accent" aria-hidden="true" />
          <span className="font-display text-2xl leading-none tracking-wide uppercase">{APP_NAME}</span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">{links}</div>
        <div className="ml-auto hidden md:block">{account}</div>

        {/* Mobile: a menu button instead of the links */}
        <button
          onClick={() => setOpen(!open)}
          className="ml-auto font-mono text-xs font-semibold tracking-[0.14em] uppercase md:hidden"
          aria-expanded={open}
        >
          {open ? "Close" : "Menu"}
        </button>
      </nav>

      {open && (
        <div className="space-y-5 border-t border-ink/20 px-4 py-5 md:hidden">
          <div className="flex flex-col gap-4">{links}</div>
          <div className="border-t border-ink/20 pt-4">{account}</div>
        </div>
      )}
    </header>
  );
}
