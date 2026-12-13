import { dateParts } from "../format";

// A small paper "ticket" with the date, placed on top of a photo: DEC / 20 / Sun.
export default function DateChip({ value }) {
  const date = dateParts(value);
  return (
    <div className="w-14 rounded-md bg-card text-center shadow-sm ring-1 ring-ink/10">
      <p className="border-b border-dashed border-line py-0.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-coral-dark">{date.month}</p>
      <p className="pt-1 text-xl leading-none font-bold text-ink">{date.day}</p>
      <p className="pb-1 font-mono text-[10px] text-muted">{date.weekday}</p>
    </div>
  );
}
