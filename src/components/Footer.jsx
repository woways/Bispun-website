import { site } from "../data/site";
import { authHref } from "../lib/url";

export default function Footer() {
  const { brand, footer } = site;

  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="container-x py-14">
        <div className="grid gap-10 md:grid-cols-4">
          {/* Brand */}
          <div>
            <div className="flex items-center">
              <img
                src="/brand/bispun-logo.png"
                alt={`${brand.name} logo`}
                className="h-9 w-auto object-contain"
              />
            </div>

            <p className="mt-3 max-w-xs text-sm text-slate-500">
              {brand.tagline}. Run your business from one clear workspace.
            </p>

            <p className="mt-3 max-w-xs text-xs leading-5 text-slate-500">
              Bispun CRM uses optional Google account integrations for scheduling Calendar events and Google Meet invitations, and for sending business emails through Gmail, including account verification and service notifications.{" "}
              <a href="/privacy" className="font-medium text-brand-700 hover:underline">Learn about Google data use.</a>
            </p>
            <div className="mt-4 space-y-1 text-sm text-slate-500">
              <a
                className="block transition hover:text-brand-700"
                href="mailto:info@bispun.com"
              >
                info@bispun.com
              </a>

              <a
                className="block transition hover:text-brand-700"
                href="tel:+919390188553"
              >
                +91 93901 88553
              </a>
            </div>
          </div>

          {/* Link columns */}
          {footer.columns.map((col) => (
            <div key={col.title}>
              <div className="text-sm font-bold text-slate-900">
                {col.title}
              </div>

              <ul className="mt-3 space-y-2">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <a
                      href={authHref(l.href)}
                      className="rounded text-sm text-slate-500 transition hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-end">
          <div className="flex flex-col items-center gap-2 sm:items-start">
            <p className="text-xs text-slate-400">
              © {new Date().getFullYear()} {brand.name}. All rights reserved.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:justify-start">
              <a
                href="/privacy"
                className="text-xs font-medium text-slate-500 transition hover:text-brand-700"
              >
                Privacy Policy
              </a>

              <a
                href="/terms"
                className="text-xs font-medium text-slate-500 transition hover:text-brand-700"
              >
                Terms & Conditions
              </a>
            </div>
          </div>

          <p className="text-center text-xs text-slate-400 sm:text-right">
            Illustrations by{" "}
            <a
              href="https://storyset.com/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-slate-500 hover:text-brand-700"
            >
              Storyset
            </a>
            {" "}· Made with care in India.
          </p>
        </div>
      </div>
    </footer>
  );
}
