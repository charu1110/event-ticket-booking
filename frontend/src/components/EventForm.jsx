import { useState } from "react";
import { CATEGORIES, categoryStyle } from "../categories";
import { buttonClass, cardClass, eyebrowClass, inputClass, labelClass, secondaryButtonClass } from "../styles";
import Alert from "./Alert";
import EventImage from "./EventImage";

const EMPTY = { eventCode: "", name: "", venue: "", category: "concert", dateTime: "", ticketPrice: "", seatsAvailable: "", imageUrl: "" };

// <input type="datetime-local"> wants "2027-01-31T19:30" in local time.
function toLocalInput(value) {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

// One form for both create and edit. `event` is the event being edited, or null.
export default function EventForm({ event, onSave, onCancel }) {
  const [form, setForm] = useState(
    event ? { ...event, dateTime: toLocalInput(event.dateTime), imageUrl: event.imageUrl || "" } : EMPTY,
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
        imageUrl: form.imageUrl.trim() || undefined, // empty = no image (left out of the request)
      });
      if (!event) setForm(EMPTY); // clear after creating
    } catch (err) {
      setError(err.message); // e.g. "Event code already exists" or "Image URL must be ..."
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

  // What the photo will look like, updated while typing.
  const preview = { name: form.name || "New event", category: form.category, imageUrl: form.imageUrl.trim() };

  return (
    <form onSubmit={handleSubmit} className={`${cardClass} space-y-6 sm:p-8`}>
      <div>
        <p className={eyebrowClass}>{event ? event.eventCode : "Create"}</p>
        <h2 className="mt-1 text-2xl font-bold text-ink">{event ? `Edit ${event.name}` : "New event"}</h2>
        <p className="mt-1 text-sm text-muted">Fields marked optional can stay empty. The event code must be unique.</p>
      </div>
      <Alert>{error}</Alert>

      <div className="grid gap-8 lg:grid-cols-[1fr_18rem]">
        <div className="space-y-5">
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
                    className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${active ? style.solid : `${style.soft} hover:brightness-95`}`}
                  >
                    {style.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {field("Name", "name", { placeholder: "Monsoon Beats Live" })}
            {field("Event code", "eventCode", { placeholder: "MONSOON-27" })}
            {field("Venue, city", "venue", { placeholder: "NSCI Dome, Mumbai" })}
            {field("Date and time", "dateTime", { type: "datetime-local" })}
            {field("Ticket price (₹)", "ticketPrice", { type: "number", min: 0, step: "0.01", placeholder: "1499" })}
            {field("Seats available", "seatsAvailable", { type: "number", min: 0, step: 1, placeholder: "400" })}
          </div>

          <label className="block">
            <span className={labelClass}>
              Image URL <span className="font-normal text-muted">(optional)</span>
            </span>
            <input
              name="imageUrl"
              value={form.imageUrl}
              onChange={handleChange}
              className={inputClass}
              placeholder="https://… or /events/monsoon-beats.webp"
              aria-describedby="image-help"
            />
            <span id="image-help" className="mt-1.5 block text-xs text-muted">
              A full https link or a path on this site. Empty, or a link that doesn't load, shows the category colour instead.
            </span>
          </label>
        </div>

        <div>
          <span className={labelClass}>Preview</span>
          <EventImage event={preview} className="aspect-[4/3] rounded-md" />
          <p className="mt-2 text-sm font-semibold text-ink">{preview.name}</p>
          <p className="text-xs text-muted">{form.venue || "Venue, city"}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 border-t border-line pt-6">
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
