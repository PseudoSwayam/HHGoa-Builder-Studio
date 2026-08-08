import { describe, expect, it } from 'vitest';
import { DEFAULT_RADAR_PAGE_SIZE, MAX_RADAR_PAGE_SIZE, parseRadarLimit } from '@/lib/radar/feed';

describe('parseRadarLimit', () => {
  it('defaults to the full Radar first page instead of 24 builders', () => {
    expect(parseRadarLimit(null)).toBe(DEFAULT_RADAR_PAGE_SIZE);
    expect(parseRadarLimit(null)).toBe(48);
  });

  it('accepts requested page sizes without silently clipping at 24', () => {
    expect(parseRadarLimit('25')).toBe(25);
    expect(parseRadarLimit('50')).toBe(50);
  });

  it('caps unusually large requests for scalable pagination', () => {
    expect(parseRadarLimit('500')).toBe(MAX_RADAR_PAGE_SIZE);
  });

  it('falls back for invalid input', () => {
    expect(parseRadarLimit('nope')).toBe(DEFAULT_RADAR_PAGE_SIZE);
    expect(parseRadarLimit('0')).toBe(DEFAULT_RADAR_PAGE_SIZE);
  });
});
