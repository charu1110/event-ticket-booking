import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { useToast } from "../ToastContext";
import Alert from "../components/Alert";
import AuthLayout from "../components/AuthLayout";
import { buttonClass, inputClass, labelClass } from "../styles";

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
    <AuthLayout title="Log in" subtitle="Book tickets and see the ones you already have.">
      <form onSubmit={handleSubmit} className="space-y-5">
        <Alert>{error}</Alert>
        <label className="block">
          <span className={labelClass}>Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} placeholder="you@example.com" autoComplete="email" required />
        </label>
        <label className="block">
          <span className={labelClass}>Password</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} placeholder="••••••••" autoComplete="current-password" required />
        </label>
        <button disabled={busy} className={`${buttonClass} w-full py-3.5`}>
          {busy ? "Logging in..." : "Log in"}
        </button>
        <p className="text-sm text-muted">
          New here?{" "}
          <Link to="/register" className="font-semibold text-coral-dark underline underline-offset-4 hover:text-coral-darker">
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
