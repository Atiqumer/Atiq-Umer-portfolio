import { describe, expect, it } from "vitest";

import { beginTestimonialShuffle, canAutoplayTestimonials, getTestimonialBackgroundIndexes, getTestimonialDeckIndex, testimonials } from "./testimonials";

describe("testimonials", () => {
  it("keeps the three verified LinkedIn recommendation summaries in typed data", () => {
    expect(testimonials.map(({ name, source }) => ({ name, source }))).toEqual([
      { name: "Aqsa Mehboob", source: "LinkedIn recommendation" },
      { name: "Muhammad Khinshan Arif", source: "LinkedIn recommendation" },
      { name: "Aleeza Younas", source: "LinkedIn recommendation" },
    ]);
  });

  it("wraps forward and backward through present and future deck lengths", () => {
    expect(getTestimonialDeckIndex(0, 1, 3)).toBe(1);
    expect(getTestimonialDeckIndex(0, -1, 3)).toBe(2);
    expect(getTestimonialDeckIndex(2, 1, 3)).toBe(0);
    expect(getTestimonialDeckIndex(4, 1, 5)).toBe(0);
    expect(getTestimonialDeckIndex(0, -1, 6)).toBe(5);
    expect(getTestimonialDeckIndex(0, 1, 0)).toBe(0);
    expect(getTestimonialBackgroundIndexes(0, 5)).toEqual([1, 2]);
    expect(getTestimonialBackgroundIndexes(5, 6)).toEqual([0, 1]);
    expect(getTestimonialBackgroundIndexes(0, 1)).toEqual([]);
  });

  it("advances the active testimonial before visual shuffle cleanup can occur", () => {
    expect(beginTestimonialShuffle(0, 1, 3, 1, false)).toEqual({
      currentIndex: 1,
      shuffle: { id: 1, outgoingIndex: 0, direction: -1 },
    });
    expect(beginTestimonialShuffle(1, 0, 3, 2, false)).toEqual({
      currentIndex: 0,
      shuffle: { id: 2, outgoingIndex: 1, direction: 1 },
    });
    expect(beginTestimonialShuffle(0, 1, 3, 3, true)).toEqual({
      currentIndex: 1,
      shuffle: null,
    });
  });

  it("only enables autoplay when a visible, unpaused deck can move", () => {
    expect(canAutoplayTestimonials({ total: 3, visible: true, documentHidden: false, hovering: false, focusWithin: false, manuallyPaused: false, reducedMotion: false })).toBe(true);
    expect(canAutoplayTestimonials({ total: 1, visible: true, documentHidden: false, hovering: false, focusWithin: false, manuallyPaused: false, reducedMotion: false })).toBe(false);
    expect(canAutoplayTestimonials({ total: 3, visible: false, documentHidden: false, hovering: false, focusWithin: false, manuallyPaused: false, reducedMotion: false })).toBe(false);
    expect(canAutoplayTestimonials({ total: 3, visible: true, documentHidden: true, hovering: false, focusWithin: false, manuallyPaused: false, reducedMotion: false })).toBe(false);
    expect(canAutoplayTestimonials({ total: 3, visible: true, documentHidden: false, hovering: false, focusWithin: false, manuallyPaused: true, reducedMotion: false })).toBe(false);
    expect(canAutoplayTestimonials({ total: 3, visible: true, documentHidden: false, hovering: false, focusWithin: false, manuallyPaused: false, reducedMotion: true })).toBe(false);
  });
});
