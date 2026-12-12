import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./AuthContext";
import Navbar from "./components/Navbar";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

export default function App() {
  return (
    <AuthProvider>
      <Navbar />
      <main className="mx-auto max-w-5xl p-6">
        <Routes>
          <Route path="/" element={<h1 className="text-2xl font-bold">Upcoming events</h1>} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Routes>
      </main>
    </AuthProvider>
  );
}
