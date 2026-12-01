import { renderToStaticMarkup } from "react-dom/server";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { motionValue } from "framer-motion";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { ScreenCtx } from "./screen-context";
import { Testimonials } from "./Testimonials";

describe("Testimonials", () => {
  const props = {
    currentIndex: 0,
    shuffle: null,
    onIndexChange: vi.fn(),
    onShuffleSettled: vi.fn(),
    manuallyPaused: false,
    onManualPauseChange: vi.fn(),
    interactionPaused: false,
    onInteractionChange: vi.fn(),
  };

  function renderDeck(overrides: Partial<typeof props> = {}) {
    function DeckHarness() {
      const [manuallyPaused, setManuallyPaused] = useState(overrides.manuallyPaused ?? false);
      return <Testimonials {...props} {...overrides} manuallyPaused={manuallyPaused} onManualPauseChange={setManuallyPaused} />;
    }
    return render(
      <ScreenCtx.Provider value={{ y: motionValue(0), screenH: 900 }}>
        <DeckHarness />
      </ScreenCtx.Provider>,
    );
  }

  it("renders one opaque readable card with decorative background layers and accessible controls", () => {
    const html = renderToStaticMarkup(
      <Testimonials {...props} />,
    );

    expect(html).toContain("KIND WORDS.");
    expect(html).toContain("Aqsa Mehboob");
    expect(html).toContain("LinkedIn recommendations summarized for brevity.");
    expect(html).toContain('aria-label="Pause automatic testimonials"');
    expect(html).toContain('aria-label="Show recommendation 2 from Muhammad Khinshan Arif"');
    expect(html).toContain('href="https://www.linkedin.com/in/atiq-umer/"');
    expect(html.match(/data-card-layer="front"/g) ?? []).toHaveLength(1);
    expect(html.match(/data-testid="testimonial-background-card"/g) ?? []).toHaveLength(2);
    expect(html.match(/data-testid="testimonial-readable-card"/g) ?? []).toHaveLength(1);
    expect(html.match(/data-testid="testimonial-paper-strap"/g) ?? []).toHaveLength(1);
    expect(html).not.toContain('data-testid="testimonial-outgoing-card"');
  });

  it("keeps an outgoing readable card above the newly active card while it exits", () => {
    const html = renderToStaticMarkup(
      <Testimonials {...props} currentIndex={1} shuffle={{ id: 1, outgoingIndex: 0, direction: -1 }} />,
    );

    expect(html).toContain("Muhammad Khinshan Arif");
    expect(html.match(/data-testid="testimonial-readable-card"/g) ?? []).toHaveLength(1);
    expect(html.match(/data-testid="testimonial-outgoing-card"/g) ?? []).toHaveLength(1);
    expect(html.match(/data-testid="testimonial-background-card"/g) ?? []).toHaveLength(2);
  });

  it("autoplays once after three seconds and resets the timer after a parent index change", () => {
    vi.useFakeTimers();
    const offsetHeight = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(320);
    const onIndexChange = vi.fn();
    const view = renderDeck({ onIndexChange });

    act(() => { vi.advanceTimersByTime(2999); });
    expect(onIndexChange).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(1); });
    expect(onIndexChange).toHaveBeenCalledWith(1);

    view.rerender(
      <ScreenCtx.Provider value={{ y: motionValue(0), screenH: 900 }}>
        <Testimonials {...props} currentIndex={1} onIndexChange={onIndexChange} />
      </ScreenCtx.Provider>,
    );
    act(() => { vi.advanceTimersByTime(2999); });
    expect(onIndexChange).toHaveBeenCalledTimes(1);
    act(() => { vi.advanceTimersByTime(1); });
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
    offsetHeight.mockRestore();
    vi.useRealTimers();
  });

  it("stops autoplay when the visitor explicitly pauses the deck", () => {
    vi.useFakeTimers();
    const offsetHeight = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(320);
    const onIndexChange = vi.fn();
    renderDeck({ onIndexChange });

    fireEvent.click(screen.getByRole("button", { name: "Pause automatic testimonials" }));
    expect(screen.getByRole("button", { name: "Resume automatic testimonials" })).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(8000); });
    expect(onIndexChange).not.toHaveBeenCalled();
    offsetHeight.mockRestore();
    vi.useRealTimers();
  });

  it("keeps looping through twenty automatic shuffles and clears its timer on unmount", () => {
    vi.useFakeTimers();
    const offsetHeight = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(320);
    function AutoplayHarness() {
      const [currentIndex, setCurrentIndex] = useState(0);
      return <Testimonials {...props} currentIndex={currentIndex} onIndexChange={setCurrentIndex} />;
    }
    const view = render(
      <ScreenCtx.Provider value={{ y: motionValue(0), screenH: 900 }}>
        <AutoplayHarness />
      </ScreenCtx.Provider>,
    );

    for (let index = 0; index < 20; index += 1) act(() => { vi.advanceTimersByTime(3000); });
    expect(screen.getByText("Recommendation 3 of 3: Aleeza Younas")).toBeInTheDocument();

    view.unmount();
    act(() => { vi.advanceTimersByTime(8000); });
    offsetHeight.mockRestore();
    vi.useRealTimers();
  });
});
