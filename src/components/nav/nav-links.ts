/**
 * Nav destinations (PLAN.md §5.1). Writing is left out while its section is hidden (zero posts in v1);
 * add `{ id: "writing", label: "Writing" }` back when WritingList renders.
 */
export const navLinks = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
] as const;

export type NavLink = (typeof navLinks)[number];
