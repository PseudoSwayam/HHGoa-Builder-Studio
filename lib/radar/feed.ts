export const DEFAULT_RADAR_PAGE_SIZE = 48;
export const MAX_RADAR_PAGE_SIZE = 100;

export function parseRadarLimit(value: string | null): number {
  const parsed = Number.parseInt(value || String(DEFAULT_RADAR_PAGE_SIZE), 10);

  if (!Number.isFinite(parsed) || parsed < 1) {
    return DEFAULT_RADAR_PAGE_SIZE;
  }

  return Math.min(parsed, MAX_RADAR_PAGE_SIZE);
}
