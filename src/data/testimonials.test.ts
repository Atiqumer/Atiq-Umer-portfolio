import { describe, expect, it } from "vitest";

import { beginTestimonialTransition, completeTestimonialTransition, getTestimonialDeckDirection, getTestimonialDeckIndex, testimonials } from "./testimonials";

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
  });

  it("only dismisses a card after a deliberate horizontal drag or fling", () => {
    expect(getTestimonialDeckDirection(-69, 0)).toBe(1);
    expect(getTestimonialDeckDirection(0, -481)).toBe(1);
    expect(getTestimonialDeckDirection(69, 0)).toBe(-1);
    expect(getTestimonialDeckDirection(0, 481)).toBe(-1);
    expect(getTestimonialDeckDirection(32, 200)).toBe(0);
  });

  it("advances the active testimonial before animation cleanup can occur", () => {
    expect(beginTestimonialTransition(0, 1, 0, 3, 1, false, 640)).toEqual({
      currentIndex: 1,
      transition: { id: 1, outgoingIndex: 0, direction: -1, startX: 0, exitX: -640 },
    });
    expect(beginTestimonialTransition(1, 0, 0, 3, 2, false, 640)).toEqual({
      currentIndex: 0,
      transition: { id: 2, outgoingIndex: 1, direction: 1, startX: 0, exitX: 640 },
    });
    expect(beginTestimonialTransition(0, 1, -84, 3, 3, true, 640)).toEqual({
      currentIndex: 1,
      transition: null,
    });
  });

  it("does not let stale completion callbacks clear a newer outgoing card", () => {
    const activeTransition = { id: 7, outgoingIndex: 1, direction: -1 as const, startX: 0, exitX: -640 };
    expect(completeTestimonialTransition(activeTransition, 6)).toEqual(activeTransition);
    expect(completeTestimonialTransition(activeTransition, 7)).toBeNull();
  });
});
