import React, { Suspense, useEffect, useRef, useState } from "react";
import { Routes, Route, useLocation, useNavigate, useNavigationType } from "react-router-dom";
import Navigation from "./components/Navigation";
import Footer from "./components/Footer";
import AppErrorBoundary from "./components/AppErrorBoundary";
import { canonicalPath, getRouteMeta } from "./config/routes.js";
import { routePages } from "./routePages";
import { usePageNavigation } from "./components/usePageNavigation";
import "./App.css";

const Home = routePages["/"].Component;
const WebsiteAppDesign = routePages["/website-app-design"].Component;
const Services = routePages["/services"].Component;
const About = routePages["/about"].Component;
const Contact = routePages["/contact"].Component;
const Privacy = routePages["/privacy"].Component;
const Terms = routePages["/terms"].Component;
const Admin = routePages["/admin"].Component;
const SolutionReduceWorkload = routePages["/solutions/reduce-workload"].Component;
const SolutionIncreaseConversion = routePages["/solutions/increase-conversion"].Component;
const NotFound = routePages["*"].Component;

function LoadingPage({ admin = false }) {
  return <div className="min-h-[65vh] px-6 pt-24" style={{ background: "var(--surface)", color: "var(--muted)" }} role="status">{admin ? "Loading admin access…" : "Loading page…"}</div>;
}

// No session storage, API requests, or private data enter the static build.
function AdminPage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? <Admin /> : <LoadingPage admin />;
}

function setMeta(name, content, attribute = "name") {
  let element = document.head.querySelector(`meta[${attribute}="${name}"]`);
  if (!content) {
    element?.remove();
    return;
  }
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, name);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

export function RouteMeta() {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    const path = canonicalPath(pathname);
    if (path && path !== pathname) navigate(path + search + hash, { replace: true });
    const meta = getRouteMeta(pathname);
    document.title = meta.title;
    setMeta("description", meta.description);
    setMeta("og:title", meta.title, "property");
    setMeta("og:description", meta.description, "property");
    setMeta("og:url", meta.canonical, "property");
    setMeta("twitter:title", meta.title);
    setMeta("twitter:description", meta.description);
    setMeta("robots", meta.robots);
    setMeta("googlebot", meta.robots);
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (meta.canonical) {
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        document.head.appendChild(canonical);
      }
      canonical.href = meta.canonical;
    } else {
      canonical?.remove();
    }
  }, [pathname, search, hash, navigate]);
  return null;
}

function RouteFocus({ previousPath, onPageReady }) {
  const { pathname, hash, key } = useLocation();
  // POP includes the initial render and Back/Forward. Re-selecting the current
  // page through a link is a PUSH or REPLACE, even when the URL is identical.
  const explicitNavigation = useNavigationType() !== "POP";
  useEffect(() => {
    const changed = previousPath.current !== pathname;
    previousPath.current = pathname;
    if (hash) {
      let id;
      try { id = decodeURIComponent(hash.slice(1)); } catch { id = null; }
      const target = id && document.getElementById(id);
      if (target) {
        target.scrollIntoView();
        if (changed && explicitNavigation) target.focus({ preventScroll: true });
      }
    } else if (changed || explicitNavigation) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      document.getElementById("main")?.focus({ preventScroll: true });
    }
    onPageReady(pathname);
  }, [pathname, hash, key, explicitNavigation, onPageReady]);
  return null;
}

export default function App() {
  const { pathname } = useLocation();
  // The shell persists; only the page error boundary resets between routes.
  const previousPath = useRef(pathname);
  const { onPageReady, navigationPending, ...navigationEvents } = usePageNavigation();
  return (
    <AppErrorBoundary>
        <div className="app-shell" data-testid="app-shell" {...navigationEvents}>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] bg-white text-black px-4 py-2">Skip to content</a>
          <RouteMeta />
          <Navigation />
          {navigationPending && <div className="navigation-progress" role="status"><span className="sr-only">Loading page…</span></div>}
          <main id="main" tabIndex={-1} aria-busy={navigationPending} className="relative z-10 outline-none" style={{ scrollMarginTop: "6rem" }}>
            <Suspense fallback={<LoadingPage />}>
              <AppErrorBoundary key={pathname} inline>
              <div className={pathname === "/admin" ? "route-content" : "route-content route-entrance"}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/website-app-design" element={<WebsiteAppDesign />} />
                <Route path="/services" element={<Services />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="/solutions/reduce-workload" element={<SolutionReduceWorkload />} />
                <Route path="/solutions/increase-conversion" element={<SolutionIncreaseConversion />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
              </div>
              </AppErrorBoundary>
              <RouteFocus previousPath={previousPath} onPageReady={onPageReady} />
            </Suspense>
          </main>
          <Footer />
        </div>
    </AppErrorBoundary>
  );
}
