import { addJaipurApplianceGuides } from './jaipurApplianceGuides.js';
import { addJaipurDriverGuides } from './jaipurDriverGuides.js';
export { getJaipurDriverGuide } from './jaipurDriverGuides.js';

export const addJaipurJournalGuides = blogs => addJaipurDriverGuides(addJaipurApplianceGuides(blogs));
