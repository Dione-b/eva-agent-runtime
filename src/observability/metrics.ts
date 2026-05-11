export function elapsedMs(startedAt: number) {
  return Math.max(0, Date.now() - startedAt);
}
