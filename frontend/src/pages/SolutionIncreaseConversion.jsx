import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Phone, MessageSquare, Star, RefreshCw } from "lucide-react";
import { PageHero, BookingLink, ClosingSection } from "../components/PageElements";
import { Reveal } from "../components/AnimatedText";

export default function SolutionIncreaseConversion() {
  return <div data-testid="page-solution-conversion">
    <PageHero title="Conversion Agents" text="Capture every customer enquiry by phone, text, or web chat. Ackra’s infrastructure connects those channels to your customer records so our agents can answer questions, book visits, and follow up." image="jewelry-showroom" imageAlt="Rings, earrings, and a necklace on a velvet tray in a jewelry showroom consultation area"><BookingLink testId="solution-conversion-cta-top" /></PageHero>
    <section className="section-space site-container solution-intro"><h2 className="section-title">From a ring enquiry to a fitting.</h2><div className="prose"><p>A customer texts to ask whether a ring is available in their size. The agent checks your product records, saves the request, and offers a fitting. If the customer asks for a custom quote, your jeweler gets the ring details and the original question.</p><p>We build these agentic workflows around your store’s tools and follow-up process. Your team handles personal recommendations, pricing decisions, and complex requests.</p></div></section>
    <section className="section-space solution-capabilities"><div className="site-container"><h2 className="section-title">How the agents support your customers.</h2><div className="usecase-grid">{[
      [Phone,"Calls and appointments","Answer incoming calls, find out what the customer is looking for, and help book a store visit or consultation."],
      [MessageSquare,"Text and web chat","Answer product and availability questions using your records, collect custom-order enquiries, and involve your team when needed."],
      [Star,"Customer feedback","Invite customers to share their experience after a purchase or visit, and help your team follow up on service issues."],
      [RefreshCw,"Follow up after a visit","Reconnect about a piece or consultation a customer showed interest in, and stop contacting them when they ask."],
    ].map(([Icon,title,text])=><Reveal key={title} className="usecase-item"><Icon size={26} strokeWidth={1.5} aria-hidden="true" /><h3>{title}</h3><p>{text}</p></Reveal>)}</div></div></section>
    <section className="section-space site-container outcome-section"><h2 className="section-title">See which enquiries need attention.</h2><p className="section-intro">Track unanswered enquiries, response times, and consultation bookings. Agree on the measures that matter to your jewelry business before launch.</p><div className="outcome-questions"><p>Which customers are waiting for a reply?</p><p>Was it easy to arrange a consultation?</p><p>Did your team have the right details?</p></div><Link to="/services" className="text-link">How it works<ArrowRight size={17} aria-hidden="true" /></Link></section>
    <ClosingSection title="Make the next enquiry count." text="Tell us where customer enquiries come in and where follow-ups get missed. We’ll map how Conversion Agents can help your team respond." />
    <div className="site-container back-link-wrap"><Link to="/" data-testid="solution-back-link" className="text-link"><ArrowLeft size={17} aria-hidden="true" />Back to home</Link></div>
  </div>;
}
