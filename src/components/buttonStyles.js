// The one button look for the whole site. Variants map to the colour roles in
// src/app/theme.css. Shared by links styled as buttons and by real buttons.
const base =
  "inline-flex h-12 items-center justify-center rounded-pill px-6 text-base font-semibold transition duration-200 active:scale-95 motion-safe:hover:-translate-y-0.5";

const variants = {
  // Main action: the logo green.
  solid: "bg-primary-600 text-surface shadow-sm hover:bg-primary-700 hover:shadow-lift",
  // Quiet action next to a main one.
  outline: "border-2 border-primary-600 text-primary-700 hover:bg-primary-600 hover:text-surface",
};

export function buttonClasses(variant = "solid") {
  return `${base} ${variants[variant]}`;
}
