import { renderToStaticMarkup } from "react-dom/server";
import { motionValue } from "framer-motion";
import { describe, expect, it, vi } from "vitest";

import { Testimonials } from "./Testimonials";

describe("Testimonials", () => {
  it("renders the compact deck content and accessible controls in server HTML", () => {
    const html = renderToStaticMarkup(
      <Testimonials currentIndex={0} transition={null} dragX={motionValue(0)} onIndexChange={vi.fn()} />,
    );

    expect(html).toContain("[ Kind words ]");
    expect(html).toContain("Drag to explore");
    expect(html).toContain("Aqsa Mehboob");
    expect(html).toContain("Muhammad Khinshan Arif");
    expect(html).toContain("Aleeza Younas");
    expect(html).toContain("LinkedIn recommendations summarized for brevity.");
    expect(html).toContain('aria-label="Next recommendation"');
    expect(html).toContain('href="https://www.linkedin.com/in/atiq-umer/"');
    expect(html.match(/data-card-layer="front"/g) ?? []).toHaveLength(1);
    expect(html.match(/data-testid="testimonial-background-card"/g) ?? []).toHaveLength(2);
  });

  it("keeps an outgoing readable card above the newly active card while it exits", () => {
    const html = renderToStaticMarkup(
      <Testimonials currentIndex={1} transition={{ id: 1, outgoingIndex: 0, direction: -1, startX: 0, exitX: -640 }} dragX={motionValue(0)} onIndexChange={vi.fn()} />,
    );

    expect(html).toContain("Muhammad Khinshan Arif");
    expect(html.match(/data-testid="testimonial-readable-card"/g) ?? []).toHaveLength(1);
    expect(html.match(/data-testid="testimonial-outgoing-card"/g) ?? []).toHaveLength(1);
    expect(html.match(/data-testid="testimonial-background-card"/g) ?? []).toHaveLength(1);
  });
});
