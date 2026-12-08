/* The home page shows these sections in this order. Each id is the anchor
   of its section, so the nav links to `/#<id>`. */
export const SECTIONS = [
  'about',
  'projects',
  // The writings section is off for now (see src/app/page.tsx).
  // 'writings',
  'resume',
] as const;

export type SectionId = (typeof SECTIONS)[number];
