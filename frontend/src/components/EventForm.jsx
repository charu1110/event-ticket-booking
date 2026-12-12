import { useState } from "react";
import { CATEGORIES } from "../categories";
import { buttonClass, cardClass, inputClass } from "../styles";
import Alert from "./Alert";

const EMPTY = { eventCode: "", name: "", venue: "", category: "concert", dateTime: "", ticketPrice: "", seatsAvailable: "" };

// <input type="datetime-local"> wants "2027-01-31T19:30" in local time.
function toLocalInput(value) {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

// One form for both create and edit. `event` is the event being edited, or null.
export default function EventForm({ event, onSave, onCancel }) {
  const [form, setForm] = useState(
    event ? { ...event, dateTime: toLocalInput(event.dateTime) } : EMPTY,
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await onSave({
        eventCode: form.eventCode,
        name: form.name,
        venue: form.venue,
        category: form.category,
        dateTime: new Date(form.dateTime).toISOString(), // back to a full date for the API
        ticketPrice: Number(form.ticketPrice),
        seatsAvailable: Number(form.seatsAvailable),
      });
      if (!event) setForm(EMPTY); // clear after creating
    } catch (err) {
      setError(err.message); // e.g. "Event code already exists"
    } finally {
      setBusy(false);
    }
  }

  const field = (label, name, props = {}) => (
    <label className="block">
      <span className="text-sm">{label}</span>
      <input name={name} value={form[name]} onChange={handleChange} className={inputClass} required {...props} />
    </label>
  );

  return (
    <form onSubmit={handleSubmit} className={`${cardClass} space-y-3`}>
      <h2 className="text-lg font-semibold">{event ? `Edit ${event.name}` : "Create an event"}</h2>
      <Alert>{error}</Alert>
      <div className="grid gap-3 sm:grid-cols-2">
        {field("Event code", "eventCode")}
        {field("Name", "name")}
        {field("Venue", "venue")}
        <label className="block">
          <span className="text-sm">Category</span>
          <select name="category" value={form.category} onChange={handleChange} className={`${inputClass} capitalize`}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        {field("Date and time", "dateTime", { type: "datetime-local" })}
        {field("Ticket price", "ticketPrice", { type: "number", min: 0, step: "0.01" })}
        {field("Seats available", "seatsAvailable", { type: "number", min: 0, step: 1 })}
      </div>
      <div className="flex gap-2">
        <button disabled={busy} className={buttonClass}>
          {busy ? "Saving..." : event ? "Save changes" : "Create event"}
        </button>
        {event && (
          <button type="button" onClick={onCancel} className="rounded border px-4 py-2 hover:bg-slate-100">
            Cancel edit
          </button>
        )}
      </div>
    </form>
  );
}
