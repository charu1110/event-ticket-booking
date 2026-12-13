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
import { APP_NAME, displayClass, eyebrowClass, pageClass, secondaryButtonClass } from "./styles";

// Centred page width for every page.
function Page({ children }) {
  return <div className={pageClass}>{children}</div>;
}

function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className={eyebrowClass}>Error 404</p>
      <h1 className={`${displayClass} mt-3 text-7xl`}>No such page</h1>
      <Link to="/" className={`${secondaryButtonClass} mt-8`}>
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
          <footer className="border-t border-ink">
            <div className={`${eyebrowClass} mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-4 py-6 sm:px-8`}>
              <span>{APP_NAME} © {new Date().getFullYear()}</span>
              <span>Prices in INR · Times in your local time</span>
            </div>
          </footer>
        </div>
      </ToastProvider>
    </AuthProvider>
  );
}
