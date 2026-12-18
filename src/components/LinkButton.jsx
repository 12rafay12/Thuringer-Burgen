import { Link } from "@/i18n/navigation";
import { buttonClasses } from "./buttonStyles";

// A locale-aware link that looks like a button.
export default function LinkButton({ variant, className = "", ...props }) {
  return <Link className={`${buttonClasses(variant)} ${className}`} {...props} />;
}
