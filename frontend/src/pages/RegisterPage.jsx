import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { useToast } from "../ToastContext";
import Alert from "../components/Alert";
import { buttonClass, cardClass, inputClass } from "../styles";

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
    <form onSubmit={handleSubmit} className={`${cardClass} mx-auto max-w-sm space-y-4`}>
      <h1 className="text-xl font-bold">Create an account</h1>
      <Alert>{error}</Alert>
      <label className="block">
        <span className="text-sm">Name</span>
        <input name="name" value={form.name} onChange={handleChange} className={inputClass} required />
      </label>
      <label className="block">
        <span className="text-sm">Email</span>
        <input name="email" type="email" value={form.email} onChange={handleChange} className={inputClass} required />
      </label>
      <label className="block">
        <span className="text-sm">Password (at least 8 characters)</span>
        <input name="password" type="password" value={form.password} onChange={handleChange} className={inputClass} minLength={8} required />
      </label>
      <button disabled={busy} className={`${buttonClass} w-full`}>
        {busy ? "Creating..." : "Register"}
      </button>
      <p className="text-sm text-slate-600">
        Already registered? <Link to="/login" className="text-indigo-600 hover:underline">Log in</Link>
      </p>
    </form>
  );
}
