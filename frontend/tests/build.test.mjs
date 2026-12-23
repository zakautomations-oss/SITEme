import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { JSDOM } from "jsdom";
import { createPreviewServer } from "../scripts/preview.mjs";
import { CONTACT_EMAIL } from "../src/config/site.js";

let server;
let origin;
before(async () => {
  server = createPreviewServer({ directory: resolve("dist") });
  await new Promise((done, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", done);
  });
  origin = `http://127.0.0.1:${server.address().port}`;
});
after(() => server?.listening ? new Promise((done) => server.close(done)) : undefined);

const paths = ["/", "/website-app-design", "/services", "/about", "/contact", "/privacy", "/terms", "/solutions/reduce-workload", "/solutions/increase-conversion"];
function checkGoogleTag(document) {
  const loader = document.head.querySelectorAll('script[src="https://www.googletagmanager.com/gtag/js?id=AW-18560302392"]');
  assert.equal(loader.length, 1);
  assert.ok(loader[0].hasAttribute("async"));
  assert.match(loader[0].nextElementSibling.textContent, /gtag\('config', 'AW-18560302392'\)/);
}

for (const path of paths) {
  test(`initial HTML contains the complete public page and route metadata: ${path}`, async () => {
    const response = await fetch(origin + path);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.ok(!html.includes("\0"), "prerendered HTML must not contain NUL bytes");
    const dom = new JSDOM(html);
    const document = dom.window.document;
    checkGoogleTag(document);
    assert.equal(document.querySelectorAll("main h1").length, 1);
    assert.ok(document.querySelector("main").textContent.trim().length > 200);
    assert.ok(!document.querySelector("main").textContent.includes("Loading page…"));
    assert.equal(document.querySelector('link[rel="canonical"]').href, "https://ackra.ai" + path);
    assert.equal(document.querySelector('meta[property="og:url"]').content, "https://ackra.ai" + path);
    assert.equal(document.querySelector('meta[property="og:title"]').content, document.title);
    assert.equal(document.querySelector('meta[name="twitter:title"]').content, document.title);
    assert.ok(!document.querySelector('meta[name="robots"]').content.includes("noindex"));
    assert.equal(document.querySelector("#root").dataset.prerendered, "true");
    assert.ok(!html.includes("<!--app-html-->"));
    dom.window.close();
  });
}

test("before hydration the contact form offers email and keeps personal details out of the URL", async () => {
  const dom = new JSDOM(await (await fetch(origin + "/contact")).text());
  const form = dom.window.document.querySelector('[data-testid="contact-form"]');
  assert.equal(form.method, "post");
  assert.ok(form.querySelector("fieldset").disabled);
  assert.ok(form.querySelector('button[type="submit"]').disabled);
  assert.deepEqual([...new dom.window.FormData(form).keys()], []);
  assert.equal(form.querySelector("a").href, "mailto:" + CONTACT_EMAIL);
  assert.equal(form.querySelector('a[href="/privacy"]').target, "_blank");
  dom.window.close();
});

test("deep links preserve the three current process stages", async () => {
  const dom = new JSDOM(await (await fetch(origin + "/services")).text());
  for (const id of ["step-01", "step-02", "step-04"]) assert.ok(dom.window.document.getElementById(id), id);
  dom.window.close();
});

for (const study of [
  { id: "app", text: ["Design review", "Material palette"], photographs: ["/images/app-courtyard.webp", "/images/app-materials.webp"] },
  { id: "website", text: ["Architecture for", "the way we live.", "Courtyard House"], photographs: ["/images/app-courtyard.webp"] },
]) {
test(`the full ${study.id} study renders native interface content and serves its photographs`, async () => {
  const response = await fetch(origin + `/studies/alder-rowe-${study.id}.html`);
  assert.equal(response.status, 200);
  const dom = new JSDOM(await response.text());
  const document = dom.window.document;
  assert.ok(document.querySelector('meta[name="robots"]').content.includes("noindex"));
  checkGoogleTag(document);
  assert.equal(document.querySelectorAll("script").length, 2, "only the Google tag scripts are needed for a static study");
  for (const text of study.text) assert.ok(document.querySelector("main").textContent.includes(text), text);
  const preview = document.querySelector('main [role="img"]');
  assert.ok(preview?.getAttribute("aria-label"));
  assert.equal(preview.querySelector('button, a, input, select, textarea, [tabindex]'), null, "the illustrative preview must not expose nonfunctional controls");
  const sources = [...document.querySelectorAll("main img")].map((image) => image.getAttribute("src"));
  for (const photograph of study.photographs) assert.ok(sources.includes(photograph), photograph);
  assert.ok(sources.every((source) => !/design-(app|website)-/.test(source)), "UI text must not be baked into a raster screenshot");
  for (const source of new Set(sources)) {
    const image = await fetch(origin + source);
    assert.equal(image.status, 200, source);
    assert.equal(image.headers.get("content-type"), "image/webp");
  }
  dom.window.close();
});
}

test("noncanonical paths redirect without losing query parameters", async () => {
  for (const [path, canonical] of [
    ["/services/", "/services"],
    ["/Services", "/services"],
    ["/SERVICES/", "/services"],
    ["/services.html", "/services"],
    ["/Solutions/Reduce-Workload/", "/solutions/reduce-workload"],
    ["/Website-App-Design/", "/website-app-design"],
    ["/website-app-design.html", "/website-app-design"],
  ]) {
    const response = await fetch(origin + path + "?source=mail", { redirect: "manual" });
    assert.equal(response.status, 308, path);
    assert.equal(response.headers.get("location"), canonical + "?source=mail");
  }
});

test("missing pages and JavaScript assets return 404 instead of the homepage", async () => {
  for (const path of ["/not-a-real-page", "/assets/no-such-chunk.js", "/solutions/missing"]) {
    const response = await fetch(origin + path);
    assert.equal(response.status, 404, path);
    assert.equal(response.headers.get("cache-control"), "no-store");
    const dom = new JSDOM(await response.text());
    assert.equal(dom.window.document.title, "Page not found | Ackra AI");
    assert.ok(dom.window.document.querySelector('meta[name="robots"]').content.includes("noindex"));
    dom.window.close();
  }
});

test("admin starts with a noindex shell and never renders stored submissions", async () => {
  const response = await fetch(origin + "/admin");
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("x-robots-tag"), "noindex, nofollow");
  assert.equal(response.headers.get("cache-control"), "no-store");
  const dom = new JSDOM(await response.text());
  assert.equal(dom.window.document.title, "Admin | Ackra AI");
  assert.ok(dom.window.document.querySelector('meta[name="robots"]').content.includes("noindex"));
  assert.equal(dom.window.document.querySelector("table"), null);
  dom.window.close();
});

test("preview negotiates text compression and serves WebP and JPEG images with their MIME types", async () => {
  for (const encoding of ["br", "gzip"]) {
    const response = await fetch(origin + "/", { headers: { "Accept-Encoding": encoding } });
    assert.equal(response.headers.get("content-encoding"), encoding);
    assert.equal(response.headers.get("vary"), "Accept-Encoding");
    assert.ok((await response.text()).includes('data-prerendered="true"'));
  }
  const plain = await fetch(origin + "/", { headers: { "Accept-Encoding": "br;q=0, gzip;q=0" } });
  assert.equal(plain.headers.get("content-encoding"), null);
  const image = await fetch(origin + "/images/systems-640.webp");
  assert.equal(image.headers.get("content-type"), "image/webp");
  for (const photo of ["workbench", "showroom", "orders"]) {
    const response = await fetch(origin + "/images/jewelry-" + photo + "-960.jpg");
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("content-type"), "image/jpeg");
  }
});

test("the sitemap has exactly the public routes and no admin entry", async () => {
  const dom = new JSDOM(await readFile(resolve("dist/sitemap.xml"), "utf8"), { contentType: "application/xml" });
  const urls = Array.from(dom.window.document.querySelectorAll("loc"), (node) => node.textContent);
  assert.deepEqual(urls, paths.map((path) => "https://ackra.ai" + path));
  dom.window.close();
});

test("deployment rewrites leave missing resources alone and retain the Python API", async () => {
  const config = JSON.parse(await readFile(resolve("vercel.json"), "utf8"));
  assert.equal(config.framework, "vite");
  assert.equal(config.outputDirectory, "dist");
  assert.equal(config.cleanUrls, true);
  assert.equal(config.trailingSlash, false);
  assert.deepEqual(config.rewrites, [{ source: "/api/:path*", destination: "/api/index" }]);
  assert.ok(!config.routes, "a catch-all route would mask missing assets");
  for (const redirect of config.redirects) {
    const source = new RegExp("^/" + redirect.source.slice("/:path(".length, -1) + "$");
    assert.ok(source.test(redirect.destination.toUpperCase()), redirect.destination);
    assert.ok(!source.test(redirect.destination), "canonical URLs must not redirect to themselves");
  }
});
