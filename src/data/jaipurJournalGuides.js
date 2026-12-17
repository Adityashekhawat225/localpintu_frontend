import { movingGuides } from './jaipurMovingGuides.js';
﻿import { addJaipurApplianceGuides } from './jaipurApplianceGuides.js';
import { addJaipurDriverGuides } from './jaipurDriverGuides.js';
export { getJaipurDriverGuide } from './jaipurDriverGuides.js';

export const addJaipurJournalGuides = blogs => {
  const current = addJaipurDriverGuides(addJaipurApplianceGuides(blogs));
  const existing = new Set(current.map(blog => blog.slug));
  return [...movingGuides.filter(guide => !existing.has(guide.slug)), ...current];
};
