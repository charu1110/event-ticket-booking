import { Routes, Route } from "react-router-dom";

export default function App() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <Routes>
        <Route path="/" element={<h1 className="text-2xl font-bold">Event Tickets</h1>} />
      </Routes>
    </main>
  );
}
