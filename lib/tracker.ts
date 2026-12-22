export const STAGES = [["saved", "Saved"], ["preparing", "Preparing"], ["submitted", "Submitted"], ["result", "Result"]] as const;
export type Stage = (typeof STAGES)[number][0];
export const isStage = (s: unknown): s is Stage => STAGES.some(([id]) => id === s);
export const uncheckedCount = (required: string[], checked: string[]): number => required.filter((d) => !checked.includes(d)).length;
