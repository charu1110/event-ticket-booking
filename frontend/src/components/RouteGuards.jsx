import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../AuthContext";

// Pages that need a login. Not logged in → go to /login, then come back here.
export function ProtectedRoute({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

// Pages only for admins. This only hides the page; the backend still checks
// the role on every admin request (403), which is the real protection.
export function AdminRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "admin") return <Navigate to="/" replace />;
  return children;
}
