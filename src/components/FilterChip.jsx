const chipBase =
  "flex h-11 cursor-pointer items-center gap-2 rounded-control border px-3 text-sm font-medium transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus";
const chipOff = "border-line bg-surface hover:border-primary-600 hover:text-primary-700";
const chipOn = "border-primary-600 bg-primary-600 text-surface";

// A filter button that is really a radio button or a checkbox: the input is
// hidden, and the label next to it is drawn as the button.
export default function FilterChip({ id, type, name, value, checked, onChange, children }) {
  return (
    <div className="relative">
      <input
        id={id}
        type={type}
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="peer sr-only"
      />
      <label htmlFor={id} className={`${chipBase} ${checked ? chipOn : chipOff}`}>
        {children}
      </label>
    </div>
  );
}
