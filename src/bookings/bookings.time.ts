export type TimeInterval = {
  start: number;
  end: number;
};

export function overlaps(first: TimeInterval, second: TimeInterval): boolean {
  return first.start < second.end && first.end > second.start;
}
