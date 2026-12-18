import Reveal from "./Reveal";

// A white card with a heading, used in the column beside the castle text.
export default function AsidePanel({ title, delay = 0, children }) {
  return (
    <Reveal
      as="section"
      delay={delay}
      className="rounded-panel border border-line bg-surface p-6 shadow-sm"
    >
      <h2 className="mb-4 font-display text-2xl font-semibold text-primary-800">{title}</h2>
      {children}
    </Reveal>
  );
}
