import { IconBuildingCastle, IconBuildingFortress, IconTower, IconWall } from "@tabler/icons-react";
import { kindGroup } from "@/lib/castle-kind";

const ICONS = { castle: IconBuildingFortress, palace: IconBuildingCastle, fortress: IconWall };
// Written out in full so Tailwind finds the class names.
const COLORS = { castle: "text-castle", palace: "text-palace", fortress: "text-fortress" };
const RUIN_COLOR = "text-ruin";

// One icon per kind of site: a ruin is a lone tower, a "Burg" a fortified
// building, a "Schloss" (palace) a castle with a gate and a "Festung" (fortress)
// a wall. `kind` is the castle's type. The icon is decoration, the kind is
// always also written as text. `colored` uses the map's colour for the kind;
// without it the icon takes the text colour around it.
export default function KindIcon({ kind, ruin = false, colored = false, className = "" }) {
  const group = kindGroup(kind);
  const Icon = ruin ? IconTower : ICONS[group];
  const color = colored ? (ruin ? RUIN_COLOR : COLORS[group]) : "";

  return <Icon className={`size-5 shrink-0 ${color} ${className}`} stroke={1.75} aria-hidden="true" />;
}
