import React from "react";
import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import IntegrationMarquee from "./IntegrationMarquee";

describe("integration marquee", () => {
  it("hydrates the logo slider without a pause or play button", () => {
    const container = document.body.appendChild(document.createElement("div"));
    container.innerHTML = renderToString(<IntegrationMarquee />);
    render(<IntegrationMarquee />, { container, hydrate: true });
    const region = screen.getByRole("region", { name: "Integrations" });
    expect(region).toHaveClass("is-ready");
    expect(within(region).queryByRole("button", { hidden: true })).toBeNull();
  });

  it("exposes one integration list while decorative looping copies stay inaccessible", () => {
    render(<IntegrationMarquee />);
    const region = screen.getByRole("region", { name: "Integrations" });
    expect(within(region).getAllByRole("list")).toHaveLength(1);
    expect(within(region).getAllByRole("listitem")).toHaveLength(5);
    for (const name of ["HubSpot", "Notion", "Stripe", "Zapier", "Google Sheets"]) {
      expect(within(within(region).getByRole("list")).getByText(name)).toBeVisible();
    }
    const duplicate = region.querySelector('[aria-hidden="true"].integration-copy');
    expect(duplicate).not.toBeNull();
    expect(duplicate.querySelectorAll("a, button, input, [tabindex]")).toHaveLength(0);
  });

  it("prerenders a readable static list without controls", () => {
    const html = renderToString(<IntegrationMarquee />);
    expect(html).toContain("HubSpot");
    expect(html).not.toContain("is-ready");
    expect(html).not.toContain("<button");
  });
});
