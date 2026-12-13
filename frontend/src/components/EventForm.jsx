import { useState } from "react";
import { CATEGORIES, categoryStyle } from "../categories";
import { buttonClass, cardClass, eyebrowClass, inputClass, labelClass, secondaryButtonClass } from "../styles";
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
    <form onSubmit={handleSubmit} className={`${cardClass} space-y-6 border-ink sm:p-8`}>
      <div>
        <p className={eyebrowClass}>{event ? event.eventCode : "Create"}</p>
        <h2 className="mt-2 font-display text-4xl leading-none uppercase">{event ? `Edit ${event.name}` : "New event"}</h2>
        <p className="mt-2 text-sm text-ink/60">All fields are required. The event code must be unique.</p>
      </div>
      <Alert>{error}</Alert>

      <div>
        <span className={labelClass}>Category</span>
        {/* A row of joined buttons; the chosen one is filled with ink */}
        <div className="inline-flex flex-wrap border border-ink" role="radiogroup" aria-label="Category">
          {CATEGORIES.map((c) => {
            const active = form.category === c;
            return (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setForm({ ...form, category: c })}
                className={`border-r border-ink px-4 py-2 font-mono text-xs font-semibold tracking-[0.14em] uppercase last:border-r-0 ${
                  active ? "bg-ink text-paper" : "hover:bg-paper-dark"
                }`}
              >
                {categoryStyle(c).name}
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

      <div className="flex flex-wrap gap-3 border-t border-ink/15 pt-6">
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
