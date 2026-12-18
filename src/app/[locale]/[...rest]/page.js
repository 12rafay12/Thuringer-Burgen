import { notFound } from "next/navigation";

// Any address under a locale that no other route matches ends here, so unknown
// URLs show the translated 404 page inside the normal layout with a 404 status.
export default function CatchAllPage() {
  notFound();
}
