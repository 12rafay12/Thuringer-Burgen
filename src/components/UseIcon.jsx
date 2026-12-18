import {
  IconArchive,
  IconBed,
  IconBeer,
  IconBinoculars,
  IconBabyCarriage,
  IconBooks,
  IconBriefcase,
  IconBuildingBank,
  IconBuildingChurch,
  IconCalendarEvent,
  IconHome,
  IconStethoscope,
  IconToolsKitchen2,
} from "@tabler/icons-react";

// One icon per kind of present-day use (USE_KINDS in src/lib/castle-uses.js).
// Decoration only: the use is always also written as text beside or behind it.
const ICONS = {
  hotel: IconBed,
  hostel: IconBed,
  restaurant: IconToolsKitchen2,
  brewery: IconBeer,
  // A building with columns and a pediment, the usual sign for a museum.
  museum: IconBuildingBank,
  library: IconBooks,
  archive: IconArchive,
  events: IconCalendarEvent,
  office: IconBriefcase,
  housing: IconHome,
  health: IconStethoscope,
  kindergarten: IconBabyCarriage,
  viewpoint: IconBinoculars,
  church: IconBuildingChurch,
};

export default function UseIcon({ kind, className = "" }) {
  const Icon = ICONS[kind];
  if (!Icon) throw new Error(`No icon for the use "${kind}"`);

  return <Icon className={`size-4 shrink-0 ${className}`} stroke={1.75} aria-hidden="true" />;
}
