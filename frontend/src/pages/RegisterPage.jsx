import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { useToast } from "../ToastContext";
import Alert from "../components/Alert";
import AuthLayout from "../components/AuthLayout";
import { buttonClass, inputClass, labelClass } from "../styles";

export default function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // One change handler for all three inputs, using the input's name.
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await register(form.name, form.email, form.password);
      toast.success(`Welcome, ${form.name}! Your account is ready.`);
      navigate("/");
    } catch (err) {
      setError(err.message); // e.g. "Email is already registered"
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="It takes less than a minute, and then you can book.">
      <form onSubmit={handleSubmit} className="space-y-5">
        <Alert>{error}</Alert>
        <label className="block">
          <span className={labelClass}>Name</span>
          <input name="name" value={form.name} onChange={handleChange} className={inputClass} placeholder="Priya Sharma" autoComplete="name" required />
        </label>
        <label className="block">
          <span className={labelClass}>Email</span>
          <input name="email" type="email" value={form.email} onChange={handleChange} className={inputClass} placeholder="you@example.com" autoComplete="email" required />
        </label>
        <label className="block">
          <span className={labelClass}>Password</span>
          <input name="password" type="password" value={form.password} onChange={handleChange} className={inputClass} placeholder="At least 8 characters" autoComplete="new-password" minLength={8} required />
        </label>
        <button disabled={busy} className={`${buttonClass} w-full py-3`}>
          {busy ? "Creating..." : "Create account"}
        </button>
        <p className="text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-violet-600 hover:underline">
            Log in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
