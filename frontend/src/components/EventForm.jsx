import { useState } from "react";
import { CATEGORIES, categoryStyle } from "../categories";
import { buttonClass, cardClass, inputClass, labelClass, secondaryButtonClass } from "../styles";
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
      <span className={labelClass}>{label}</span>
      <input name={name} value={form[name]} onChange={handleChange} className={inputClass} required {...props} />
    </label>
  );

  return (
    <form onSubmit={handleSubmit} className={`${cardClass} space-y-5 p-6`}>
      <div>
        <h2 className="text-xl font-bold text-slate-900">{event ? `Edit “${event.name}”` : "New event"}</h2>
        <p className="text-sm text-slate-500">All fields are required. The event code must be unique.</p>
      </div>
      <Alert>{error}</Alert>

      <div>
        <span className={labelClass}>Category</span>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Category">
          {CATEGORIES.map((c) => {
            const style = categoryStyle(c);
            const active = form.category === c;
            return (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setForm({ ...form, category: c })}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold ring-1 transition ${active ? style.chipActive : style.chip}`}
              >
                <span aria-hidden="true">{style.icon}</span> {style.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {field("Name", "name", { placeholder: "Monsoon Beats Live" })}
        {field("Event code", "eventCode", { placeholder: "MONSOON-27" })}
        {field("Venue", "venue", { placeholder: "NSCI Dome, Mumbai" })}
        {field("Date and time", "dateTime", { type: "datetime-local" })}
        {field("Ticket price (₹)", "ticketPrice", { type: "number", min: 0, step: "0.01", placeholder: "1499" })}
        {field("Seats available", "seatsAvailable", { type: "number", min: 0, step: 1, placeholder: "400" })}
      </div>

      <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-5">
        <button disabled={busy} className={buttonClass}>
          {busy ? "Saving..." : event ? "Save changes" : "Create event"}
        </button>
        <button type="button" onClick={onCancel} className={secondaryButtonClass}>
          Cancel
        </button>
      </div>
    </form>
  );
}
