import plan from './palette-plan.json';
import {requirePalettePlan} from '../palette/validate.mjs';
requirePalettePlan(plan);
// The scene consumes the checked color assignments, not a separate hard-coded look.
export const referencePalette = {references:plan.references,checkout:plan.swatches};
