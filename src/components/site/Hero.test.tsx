import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Hero } from "./Hero";

describe("Hero", () => {
  it("reserves the page H1 for the route and uses a lower-level visible heading", () => {
    const markup = renderToStaticMarkup(<Hero height={720} onNav={() => {}} />);

    expect(markup).toContain("<h2");
    expect(markup).not.toContain("<h1");
  });

  it("renders the visually mirrored hero headline as presentational text", () => {
    const markup = renderToStaticMarkup(<Hero ariaHidden height={720} onNav={() => {}} />);

    expect(markup).toContain('<p class="t-hero text-ink"');
    expect(markup).not.toContain("<h1");
    expect(markup).not.toContain("<h2");
  });
});
