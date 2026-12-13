// Where the API lives. Empty in development (Vite forwards /api to the local backend);
// in production VITE_API_URL is the Render URL, set in Vercel at build time.
const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

// One place for every call to the backend.
// - adds the login token if we have one
// - turns the backend's { error: { message } } into a normal JS Error
export async function api(path, { method = "GET", body } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const token = localStorage.getItem("token");
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}/api${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null; // success with no body (e.g. delete)

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error?.message || "Something went wrong, please try again");
  }
  return data;
}
