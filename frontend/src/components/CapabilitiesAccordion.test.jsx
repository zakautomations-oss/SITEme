import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, StaticRouter } from "react-router-dom";
import CapabilitiesAccordion from "./CapabilitiesAccordion";

function renderAccordion() {
  return render(<MemoryRouter><CapabilitiesAccordion /></MemoryRouter>);
}

describe("capabilities accordion", () => {
  it("starts with Conversion Agents expanded ahead of automation and custom projects", () => {
    renderAccordion();
    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual([
      "Conversion Agents", "Business automation", "Custom projects",
    ]);
    expect(screen.getByRole("button", { name: "Conversion Agents" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("region")).toHaveLength(1);
    expect(screen.getByRole("region", { name: "Conversion Agents" })).toBeVisible();
    expect(screen.getByRole("heading", { level: 3, name: "Turn more enquiries into sales." })).toBeVisible();
    expect(screen.getByRole("link")).toHaveAttribute("href", "/solutions/increase-conversion");
    expect(screen.getByText("Keep orders and updates moving.")).not.toBeVisible();
  });

  it("opens a panel on click, closes the previous panel, and supports collapsing all", async () => {
    renderAccordion();
    const operations = screen.getByRole("button", { name: "Business automation" });
    await userEvent.click(operations);
    expect(operations).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Conversion Agents" })).toHaveAttribute("aria-expanded", "false");
    expect(screen.getAllByRole("region")).toHaveLength(1);
    expect(screen.getByRole("region", { name: "Business automation" })).toHaveTextContent("Keep customer records, order details, and repair updates in step with your existing tools. AI handles routine updates and flags anything your jewelry team needs to review.");
    expect(screen.getByRole("link")).toHaveAttribute("href", "/solutions/reduce-workload");
    await userEvent.click(operations);
    expect(operations).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Custom projects" }));
    expect(screen.getAllByRole("region")).toHaveLength(1);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/contact");
    expect(screen.getByRole("region", { name: "Custom projects" })).toHaveTextContent("Connect the steps behind custom orders, repair requests, or trade enquiries. We build around your jewelry business and agree on which decisions stay with your team.");
  });

  it("supports Enter, Space, arrow keys, Home and End without moving focus into hidden content", async () => {
    renderAccordion();
    const user = userEvent.setup();
    const conversionAgents = screen.getByRole("button", { name: "Conversion Agents" });
    const operations = screen.getByRole("button", { name: "Business automation" });
    conversionAgents.focus();
    await user.keyboard("{ArrowRight}");
    expect(operations).toHaveFocus();
    expect(operations).toHaveAttribute("aria-expanded", "false");
    await user.keyboard("{Enter}");
    expect(operations).toHaveAttribute("aria-expanded", "true");
    expect(operations).toHaveFocus();
    await user.keyboard(" ");
    expect(operations).toHaveAttribute("aria-expanded", "false");
    await user.keyboard("{End}");
    expect(screen.getByRole("button", { name: "Custom projects" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Custom projects" })).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{ArrowRight}");
    expect(conversionAgents).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("button", { name: "Custom projects" })).toHaveFocus();
    await user.keyboard("{Home}");
    expect(conversionAgents).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("button", { name: "Custom projects" })).toHaveFocus();
    expect(screen.getAllByRole("link")).toHaveLength(1);
    await user.tab();
    expect(screen.getByRole("link", { name: "Discuss a custom project" })).toHaveFocus();
  });

  it("provides native disclosures with all copy in server-rendered HTML", () => {
    const markup = renderToStaticMarkup(<StaticRouter location="/"><CapabilitiesAccordion /></StaticRouter>);
    const document = new DOMParser().parseFromString(markup, "text/html");
    expect(document.querySelectorAll("details")).toHaveLength(3);
    expect(document.querySelectorAll("details[open]")).toHaveLength(1);
    const firstPanel = document.querySelector("details");
    expect(firstPanel.open).toBe(true);
    expect(firstPanel.querySelector("summary").textContent).toBe("Conversion Agents");
    expect(firstPanel.querySelector("h3").textContent).toBe("Turn more enquiries into sales.");
    expect(document.querySelectorAll("summary[aria-expanded]")).toHaveLength(0);
    expect([...document.querySelectorAll("details a")].map(link => link.getAttribute("href"))).toEqual([
      "/solutions/increase-conversion", "/solutions/reduce-workload", "/contact",
    ]);
    expect(document.querySelectorAll('details img[alt]:not([alt=""])[loading="lazy"]')).toHaveLength(3);
    expect(document.querySelector("[data-interacted]")).toBeNull();
    expect(document.body.textContent).not.toContain("Review follow-ups");
    expect(document.body.textContent).not.toContain("Ask customers for honest reviews and bring service issues to the right person.");
    expect(document.body.textContent).toContain("Connect the steps behind custom orders, repair requests, or trade enquiries. We build around your jewelry business and agree on which decisions stay with your team.");
    document.querySelectorAll("summary").forEach((summary) => {
      expect(document.getElementById(summary.getAttribute("aria-controls"))).not.toBeNull();
    });
  });

  it("keeps only the latest disclosure accessible when switched before an entrance finishes", async () => {
    renderAccordion();
    const user = userEvent.setup();
    const accordion = screen.getByTestId("capabilities-accordion");
    // Hydration must not fade out content that was already readable in HTML.
    expect(accordion).not.toHaveAttribute("data-interacted");
    const conversionAgents = screen.getByRole("button", { name: "Conversion Agents" });
    const custom = screen.getByRole("button", { name: "Custom projects" });
    const operations = screen.getByRole("button", { name: "Business automation" });

    await user.click(operations);
    await user.click(custom);
    await user.click(conversionAgents);
    expect(conversionAgents).toHaveFocus();
    expect(screen.getAllByRole("region")).toHaveLength(1);
    expect(screen.getByRole("region", { name: "Conversion Agents" })).toBeVisible();
    expect(accordion.querySelectorAll("details[open]")).toHaveLength(1);
    for (const closed of accordion.querySelectorAll("details:not([open])")) {
      expect(closed.querySelector('[role="region"]')).toHaveAttribute("hidden");
      expect(closed.querySelector("summary")).toHaveAttribute("aria-expanded", "false");
    }

    // A late animation event from the outgoing panel cannot restore it or
    // delay a subsequent collapse. Motion never owns the disclosure state.
    fireEvent.animationEnd(document.getElementById(custom.getAttribute("aria-controls")));
    await user.keyboard("{Enter}");
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
    expect(conversionAgents).toHaveFocus();
  });

  it("keeps identifiers independent if more than one accordion is mounted", () => {
    render(<MemoryRouter><CapabilitiesAccordion /><CapabilitiesAccordion /></MemoryRouter>);
    const ids = [...document.querySelectorAll(".capabilities-accordion [id]")].map((element) => element.id);
    expect(new Set(ids).size).toBe(ids.length);
    const buttons = screen.getAllByRole("button", { name: "Business automation" });
    fireEvent.click(buttons[0]);
    expect(buttons[0]).toHaveAttribute("aria-expanded", "true");
    expect(buttons[1]).toHaveAttribute("aria-expanded", "false");
  });
});
