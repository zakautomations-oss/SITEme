import React, { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { EditorialImage } from "./PageElements";
import "./CapabilitiesAccordion.css";

const CAPABILITIES = [
  {
    label: "Business automation",
    title: "Keep orders and updates moving.",
    text: "Keep customer records, order details, and repair updates in step with your existing tools. AI handles routine updates and flags anything your jewelry team needs to review.",
    image: "jewelry-workbench",
    alt: "Gold and silver rings beside a jeweler’s loupe and tools on a stone workbench",
    to: "/solutions/reduce-workload",
    action: "Explore business automation",
  },
  {
    label: "Conversion Agents",
    title: "Capture every customer enquiry.",
    text: "Ackra’s infrastructure connects calls, texts, and web chat to your customer records. Our agents log each enquiry, book consultations, and follow up on open questions.",
    image: "jewelry-showroom",
    alt: "A selection of jewelry on a velvet tray in a showroom",
    to: "/solutions/increase-conversion",
    action: "Explore Conversion Agents",
  },
  {
    label: "Custom projects",
    title: "Built around the way you sell.",
    text: "Connect the steps behind custom orders, repair requests, or trade enquiries. We build around your jewelry business and agree on which decisions stay with your team.",
    image: "jewelry-orders",
    alt: "A gold necklace in an open box on a packing desk",
    to: "/contact",
    action: "Discuss a custom project",
  },
];

/** Native disclosure markup stays usable while JavaScript loads. */
export default function CapabilitiesAccordion({ className = "" }) {
  const id = useId();
  const summaries = useRef([]);
  const [active, setActive] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  useEffect(() => { setHydrated(true); }, []);
  useEffect(() => {
    // Closing a taller panel above can move the newly opened summary behind the header.
    if (hasInteracted && active !== null && window.matchMedia?.("(max-width: 1023px)").matches) {
      summaries.current[active]?.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  }, [active, hasInteracted]);

  const toggle = (index) => {
    setHasInteracted(true);
    setActive((current) => current === index ? null : index);
  };
  const onKeyDown = (event, index) => {
    let next;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % CAPABILITIES.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index + CAPABILITIES.length - 1) % CAPABILITIES.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = CAPABILITIES.length - 1;
    else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggle(index);
      return;
    } else return;
    event.preventDefault();
    summaries.current[next]?.focus();
  };

  return (
    <div className={`capabilities-accordion ${className}`} data-testid="capabilities-accordion" data-interacted={hasInteracted ? "true" : undefined}>
      {CAPABILITIES.map(({ label, title, text, image, alt, to, action }, index) => {
        const expanded = active === index;
        const summaryId = `${id}-capability-${index}`;
        const panelId = `${summaryId}-panel`;
        return (
          <details
            className="capabilities-panel"
            key={label}
            name={`${id}-capabilities`}
            open={expanded}
            onToggle={(event) => {
              if (!hydrated) return;
              const isOpen = event.currentTarget.open;
              setActive((current) => isOpen ? index : current === index ? null : current);
            }}
          >
            <summary
              ref={(element) => { summaries.current[index] = element; }}
              id={summaryId}
              className="capabilities-trigger"
              role="button"
              aria-expanded={hydrated ? expanded : undefined}
              aria-controls={panelId}
              onClick={(event) => { event.preventDefault(); toggle(index); }}
              onKeyDown={(event) => onKeyDown(event, index)}
            >
              <span>{label}</span>
              <span className="capabilities-toggle-icon" aria-hidden="true">
                <Plus className="capabilities-plus" size={19} strokeWidth={1.5} />
                <Minus className="capabilities-minus" size={19} strokeWidth={1.5} />
              </span>
            </summary>
            <div id={panelId} role="region" aria-labelledby={summaryId} className="capabilities-content" hidden={hydrated ? !expanded : undefined}>
              <div className="capabilities-image-wrap">
                <EditorialImage name={image} className={image} alt={alt}
                  sizes="(max-width: 767px) calc(100vw - 88px), (max-width: 1023px) calc(100vw - 128px), 748px" />
              </div>
              <div className="capabilities-copy">
                <h3>{title}</h3>
                <p>{text}</p>
                <Link className="text-link" to={to}>{action}<ArrowRight size={16} aria-hidden="true" /></Link>
              </div>
            </div>
          </details>
        );
      })}
    </div>
  );
}
