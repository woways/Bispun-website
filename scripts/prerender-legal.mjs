import fs from "node:fs/promises";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

// Generate HTML from the actual React legal pages. The client app still mounts
// normally, retaining the original navigation, design and contact form.
const output = path.resolve("dist");
const template = await fs.readFile(path.join(output, "index.html"), "utf8");
const rootMarker = '<div id="root">';
const start = template.indexOf(rootMarker);
const bodyEnd = template.indexOf("</body>");
const end = template.lastIndexOf("</div>", bodyEnd);
if (start < 0 || end <= start || bodyEnd < 0) {
  throw new Error("Unable to locate the root element in the built HTML.");
}
const escape = s => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const vite = await createServer({
  appType: "custom",
  server: { middlewareMode: true, hmr: false, watch: null },
});
try {
  const pages = await vite.ssrLoadModule("/src/pages/LegalPages.jsx");
  const routes = [
    ["privacy", "Privacy Policy — Bispun", "Bispun CRM privacy policy, Google account data and integrations.", pages.PrivacyPolicyPage],
    ["terms", "Terms & Conditions — Bispun", "Terms and conditions for Bispun CRM's public website.", pages.TermsPage],
    ["contact", "Contact — Bispun", "Contact the Bispun CRM team.", pages.ContactPage],
  ];
  for (const [slug, title, description, Page] of routes) {
    const content = renderToStaticMarkup(React.createElement(Page));
    const nav = '<nav class="container-x py-4"><a href="/" class="font-bold text-brand-700">Bispun CRM</a></nav>';
    const footer = '<footer class="container-x py-8 text-sm"><a href="/">Home</a> · <a href="/privacy">Privacy Policy</a> · <a href="/terms">Terms &amp; Conditions</a> · <a href="/contact">Contact</a></footer>';
    let html = template.slice(0, start + rootMarker.length) + nav + "<main>" + content + "</main>" + footer + template.slice(end);
    html = html.replace(/<title>[\s\S]*?<\/title>/, "<title>" + escape(title) + "</title>");
    html = html.replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, "$1" + escape(description) + "$2");
    html = html.replace(/(<meta\s+property="og:title"\s+content=")[^"]*(")/, "$1" + escape(title) + "$2");
    html = html.replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/, "$1" + escape(description) + "$2");
    await fs.writeFile(path.join(output, slug + ".html"), html, "utf8");
    console.log("Generated " + slug + ".html");
  }
} finally {
  await vite.close();
}
