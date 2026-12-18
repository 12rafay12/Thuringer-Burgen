// Flag of Germany. Decorative: the language name is the accessible text.
export default function FlagDe({ className }) {
  return (
    <svg
      viewBox="0 0 5 3"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect width="5" height="3" fill="#000000" />
      <rect y="1" width="5" height="2" fill="#dd0000" />
      <rect y="2" width="5" height="1" fill="#ffce00" />
    </svg>
  );
}
