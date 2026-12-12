import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { useToast } from "../ToastContext";
import Alert from "../components/Alert";
import { buttonClass, cardClass, inputClass } from "../styles";

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name}!`);
      navigate(location.state?.from || "/"); // back to the page that sent us here
    } catch (err) {
      setError(err.message); // e.g. "Invalid email or password" from the backend
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={`${cardClass} mx-auto max-w-sm space-y-4`}>
      <h1 className="text-xl font-bold">Log in</h1>
      <Alert>{error}</Alert>
      <label className="block">
        <span className="text-sm">Email</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} required />
      </label>
      <label className="block">
        <span className="text-sm">Password</span>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} required />
      </label>
      <button disabled={busy} className={`${buttonClass} w-full`}>
        {busy ? "Logging in..." : "Log in"}
      </button>
      <p className="text-sm text-slate-600">
        No account? <Link to="/register" className="text-indigo-600 hover:underline">Register</Link>
      </p>
    </form>
  );
}
