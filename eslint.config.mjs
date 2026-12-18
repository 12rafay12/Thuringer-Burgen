import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = defineConfig([
  ...nextVitals,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Reference material from the old Joomla site, not part of this app.
    "old-architecture/**",
    // The promo video is its own Remotion project with its own lint setup.
    "video/**",
  ]),
]);

export default eslintConfig;
