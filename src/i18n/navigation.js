import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Locale-aware wrappers around the Next.js navigation APIs. Use these instead of
// `next/link` and `next/navigation` so every internal link keeps its locale prefix.
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
