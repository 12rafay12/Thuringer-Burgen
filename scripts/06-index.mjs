// Step 6: regenerate data/castles.json (the light index) from data/castles/.
// Run it after editing a castle file by hand or adding one.
import { writeIndex } from "./lib/castle-index.mjs";

const { totals } = await writeIndex();
console.log("index: written to data/castles.json");
console.log("index: totals", JSON.stringify(totals));
