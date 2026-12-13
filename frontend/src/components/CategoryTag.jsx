import { categoryStyle } from "../categories";

// A small printed label like "CONCERT", in the category's muted colour.
export default function CategoryTag({ category }) {
  const style = categoryStyle(category);
  return (
    <span className={`inline-block border px-1.5 py-0.5 font-mono text-[10px] leading-none font-semibold tracking-[0.14em] uppercase ${style.tag}`}>
      {style.name}
    </span>
  );
}
