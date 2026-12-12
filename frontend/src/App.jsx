import { Routes, Route, Link } from "react-router-dom";
import { AuthProvider } from "./AuthContext";
import { ToastProvider } from "./ToastContext";
import Navbar from "./components/Navbar";
import { AdminRoute, ProtectedRoute } from "./components/RouteGuards";
import AdminPage from "./pages/AdminPage";
import EventsPage from "./pages/EventsPage";
import LoginPage from "./pages/LoginPage";
import MyBookingsPage from "./pages/MyBookingsPage";
import RegisterPage from "./pages/RegisterPage";
import { APP_NAME, buttonClass, pageClass } from "./styles";

// Centred page width for every page except Events (which has a full-width hero).
function Page({ children }) {
  return <div className={pageClass}>{children}</div>;
}

function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className="text-6xl">🎫</p>
      <h1 className="mt-4 text-2xl font-bold">Page not found</h1>
      <Link to="/" className={`${buttonClass} mt-6`}>
        Back to events
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <div className="flex min-h-screen flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<EventsPage />} />
              <Route path="/login" element={<Page><LoginPage /></Page>} />
              <Route path="/register" element={<Page><RegisterPage /></Page>} />
              <Route
                path="/my-bookings"
                element={
                  <ProtectedRoute>
                    <Page><MyBookingsPage /></Page>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <Page><AdminPage /></Page>
                  </AdminRoute>
                }
              />
              <Route path="*" element={<Page><NotFound /></Page>} />
            </Routes>
          </main>
          <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
            {APP_NAME} · Concerts, conferences, sports and theatre across India
          </footer>
        </div>
      </ToastProvider>
    </AuthProvider>
  );
}
