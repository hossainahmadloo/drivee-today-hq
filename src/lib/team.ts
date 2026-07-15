export type TeamMember = { id: string; name: string; initials: string };

export const TEAM: TeamMember[] = [
  { id: "sarah", name: "Sarah Chen", initials: "SC" },
  { id: "david", name: "David Park", initials: "DP" },
  { id: "marcus", name: "Marcus Williams", initials: "MW" },
  { id: "priya", name: "Priya Patel", initials: "PP" },
  { id: "james", name: "James O'Brien", initials: "JO" },
  { id: "lauren", name: "Lauren Kim", initials: "LK" },
  { id: "mike", name: "Mike Torres", initials: "MT" },
  { id: "diane", name: "Diane Rivera", initials: "DR" },
];

export function getMember(id: string): TeamMember {
  return TEAM.find((m) => m.id === id) ?? { id, name: id, initials: id.slice(0, 2).toUpperCase() };
}

const PALETTE = [
  "bg-rose-500/15 text-rose-600 dark:text-rose-300",
  "bg-amber-500/15 text-amber-600 dark:text-amber-300",
  "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300",
  "bg-sky-500/15 text-sky-600 dark:text-sky-300",
  "bg-violet-500/15 text-violet-600 dark:text-violet-300",
  "bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-300",
  "bg-teal-500/15 text-teal-600 dark:text-teal-300",
  "bg-indigo-500/15 text-indigo-600 dark:text-indigo-300",
];

export function avatarTint(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
}
