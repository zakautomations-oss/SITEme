import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Phone, MessageSquare, Star, RefreshCw } from "lucide-react";
import { PageHero, BookingLink, ClosingSection } from "../components/PageElements";
import { Reveal } from "../components/AnimatedText";

export default function SolutionIncreaseConversion() {
  return <div data-testid="page-solution-conversion">
    <PageHero
      eyebrow="Conversion Agents"
      title="Turn more leads into customers."
      text="Ackra’s AI agents answer product questions by phone, text, and web chat. They book showroom visits and follow up on the pieces your shoppers are considering."
      image="jewelry-showroom"
      imageAlt="Rings, earrings, and a necklace on a velvet tray in a jewelry showroom consultation area"
    >
      <BookingLink testId="solution-conversion-cta-top" />
    </PageHero>
    <section className="section-space site-container solution-intro">
      <h2 className="section-title">“Do you have this ring in a size 6?”</h2>
      <div className="prose">
        <p>Your agent checks your inventory, offers a fitting, and saves the ring and size with the appointment. Your jeweler can have the right piece ready when the shopper arrives.</p>
        <p>If the shopper wants a custom quote, your agent passes the details to your team and follows up after you send it. Personal recommendations and pricing stay with your jewelers.</p>
      </div>
    </section>
    <section className="section-space solution-capabilities"><div className="site-container"><h2 className="section-title">How the agents support your customers.</h2><div className="usecase-grid">{[
      [Phone,"Calls and appointments","Answer incoming calls, find out what the customer is looking for, and help book a store visit or consultation."],
      [MessageSquare,"Text and web chat","Answer product and availability questions using your records, collect custom-order enquiries, and involve your team when needed."],
      [Star,"Customer feedback","Invite customers to share their experience after a purchase or visit, and help your team follow up on service issues."],
      [RefreshCw,"Follow up after a visit","Reconnect about a piece or consultation a customer showed interest in, and stop contacting them when they ask."],
    ].map(([Icon,title,text])=><Reveal key={title} className="usecase-item"><Icon size={26} strokeWidth={1.5} aria-hidden="true" /><h3>{title}</h3><p>{text}</p></Reveal>)}</div></div></section>
    <section className="section-space site-container outcome-section">
      <h2 className="section-title">Which enquiries lead to sales?</h2>
      <p className="section-intro">Compare the enquiries your agents log with your appointment and sales records to see where shoppers lose interest.</p>
      <div className="outcome-questions">
        <p>How many enquiries led to a viewing?</p>
        <p>How many viewings led to a sale?</p>
        <p>Which quotes still need a follow-up?</p>
      </div>
      <Link to="/services" className="text-link">How it works<ArrowRight size={17} aria-hidden="true" /></Link>
    </section>
    <ClosingSection title="Where do your leads go quiet?" text="Think of a recent enquiry that didn’t turn into a sale. On the call, we’ll walk through what a Conversion Agent could say and when to follow up." />
    <div className="site-container back-link-wrap"><Link to="/" data-testid="solution-back-link" className="text-link"><ArrowLeft size={17} aria-hidden="true" />Back to home</Link></div>
  </div>;
}
