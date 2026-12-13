import { categoryStyle } from "../categories";

// A small pill like "Concert", in the category's soft colour.
export default function CategoryTag({ category }) {
  const style = categoryStyle(category);
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold ${style.soft}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      {style.name}
    </span>
  );
}
