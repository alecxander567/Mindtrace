const UNIT_TO_MS = {
  s: 1_000,
  m: 60_000,
  h: 3_600_000,
  d: 86_400_000,
} as const;

type DurationUnit = keyof typeof UNIT_TO_MS;

/**
 * Parses a short duration such as "30s", "15m", "12h", or "30d" into
 * milliseconds.
 */
export function parseDuration(value: string): number {
  const match = /^(?<amount>\d+)(?<unit>[smhd])$/.exec(value);
  const groups = match?.groups;
  if (!groups) {
    throw new Error(`Invalid duration "${value}". Use a number followed by s, m, h, or d.`);
  }

  const amount = Number(groups.amount);
  const unit = groups.unit as DurationUnit;

  return amount * UNIT_TO_MS[unit];
}
