/** XP threshold curve: threshold for level L is 100 * L². Server remains authoritative. */
export const xpRequiredForLevel = (level: number) => 100 * Math.max(1, Math.floor(level)) ** 2;
export function levelFromXp(xp: number): number { return Math.max(1, Math.floor(Math.sqrt(Math.max(0, xp) / 100))); }
export function getLevelProgress(xp: number) {
  const level = levelFromXp(xp), floor = level === 1 ? 0 : xpRequiredForLevel(level), next = xpRequiredForLevel(level + 1);
  return { level, inLevelXp: Math.max(0, xp - floor), xpNeeded: next - floor, nextLevelXp: next, percentage: Math.min(100, Math.max(0, (Math.max(0, xp - floor) / Math.max(1, next - floor)) * 100)) };
}
