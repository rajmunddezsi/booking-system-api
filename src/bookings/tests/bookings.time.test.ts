import { describe, expect, it } from "vitest";
import { overlaps, type TimeInterval } from "../bookings.time.js";

type OverlapTestCase = {
  description: string;
  first: TimeInterval;
  second: TimeInterval;
  expected: boolean;
};

const overlapCases: OverlapTestCase[] = [
  {
    description: "completely before",
    first: { start: 10, end: 12 },
    second: { start: 8, end: 9 },
    expected: false,
  },
  {
    description: "completely after",
    first: { start: 10, end: 12 },
    second: { start: 13, end: 14 },
    expected: false,
  },
  {
    description: "left overlap",
    first: { start: 10, end: 12 },
    second: { start: 9, end: 11 },
    expected: true,
  },
  {
    description: "right overlap",
    first: { start: 10, end: 12 },
    second: { start: 11, end: 13 },
    expected: true,
  },
  {
    description: "fully contained",
    first: { start: 10, end: 12 },
    second: { start: 10.5, end: 11.5 },
    expected: true,
  },
  {
    description: "fully contains",
    first: { start: 10, end: 12 },
    second: { start: 9, end: 13 },
    expected: true,
  },
  {
    description: "identical intervals",
    first: { start: 10, end: 12 },
    second: { start: 10, end: 12 },
    expected: true,
  },
  {
    description: "adjacent before",
    first: { start: 10, end: 12 },
    second: { start: 8, end: 10 },
    expected: false,
  },
  {
    description: "adjacent after",
    first: { start: 10, end: 12 },
    second: { start: 12, end: 14 },
    expected: false,
  },
];

describe("overlaps", () => {
  it.each(overlapCases)(
    "returns $expected when the second interval is $description",
    ({ first, second, expected }) => {
      expect(overlaps(first, second)).toBe(expected);
    },
  );
});
