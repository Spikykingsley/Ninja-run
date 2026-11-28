/** Replaceable progression curve. Keep level calculation on server as authority. */
export function xpRequiredForLevel(level: number): number {
  const safeLevel = Math.max(1, Math.floor(level));
  return 100 * safeLevel * safeLevel;
}
export function levelFromXp(xp: number): number {
  let level = 1;
  const safeXp = Math.max(0, Math.floor(xp));
  while (level < 10000 && safeXp >= xpRequiredForLevel(level + 1)) level++;
  return level;
}
export function levelProgress(xp: number) {
  const level = levelFromXp(xp);
  const currentFloor = level === 1 ? 0 : xpRequiredForLevel(level);
  const next = xpRequiredForLevel(level + 1);
  return { level, currentXp: Math.max(0, xp - currentFloor), neededXp: next - currentFloor, nextLevelXp: next };
}
