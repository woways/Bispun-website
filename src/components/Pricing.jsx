import { useEffect, useState } from "react";
import { ShieldCheck, Zap, Lock } from "lucide-react";
import { site } from "../data/site";
import { fetchPublicPlans } from "../lib/api";
import { authHref } from "../lib/url";
import Icon from "./Icon";

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const toNumber = (v) => Number(String(v ?? "").replace(/[^\d.]/g, "")) || 0;
const perMonth = (yearly) => inr(Math.round(toNumber(yearly) / 12));

const TRUST_ICONS = { shield: ShieldCheck, activation: Zap, secure: Lock };

export default function Pricing() {
  const { pricing } = site;
  const [plans, setPlans] = useState(pricing.plans);

  // Pull live pricing (and any Super Admin offer) from the CRM, merging it over
  // the static plan definitions by name. Falls back silently to the static data.
  useEffect(() => {
    let active = true;
    fetchPublicPlans().then((livePlans) => {
      if (!active || !livePlans) return;
      const byName = new Map(
        livePlans.map((lp) => [String(lp.name || "").toLowerCase(), lp])
      );
      setPlans(
        pricing.plans.map((p) => {
          const live = byName.get(String(p.name || "").toLowerCase());
          if (!live || live.yearlyPrice == null) return p;
          const b = live.breakdown || {};
          const offerLive = Boolean(b.offerActive);
          const pct =
            offerLive && live.yearlyPrice > 0
              ? Math.round((Number(b.discount) / Number(live.yearlyPrice)) * 100)
              : 0;
          return {
            ...p,
            // Route to the authoritative CRM plan shown at this price.
            key: live.key || p.key,
            price: inr(live.yearlyPrice),
            offerActive: offerLive,
            offerPrice: offerLive ? inr(b.subtotal) : null,
            offerEndsAt: offerLive ? live.offerEndsAt : null,
            offerLabel: offerLive ? `~${pct}% OFF` : null,
            offerValidUntil:
              offerLive && live.offerEndsAt
                ? new Date(live.offerEndsAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    timeZone: "Asia/Kolkata",
                  })
                : null,
          };
        })
      );
    });
    return () => {
      active = false;
    };
  }, [pricing.plans]);

  const isOfferActive = (plan) => Boolean(plan.offerActive && plan.offerPrice);

  // Deep-link each plan button to the CRM-hosted signup with the plan key
  // preselected (e.g. /signup/starter). Falls back to the plain signup URL.
  const signupBase = String(site.actions.signup.href || "").replace(/\/+$/, "");
  const planHref = (plan) =>
    authHref(plan.key ? `${signupBase}/${plan.key}` : signupBase);

  return (
    <section
      id="pricing"
      aria-labelledby="pricing-title"
      className="bg-white py-20 sm:py-24"
    >
      <div className="container-x">
        <div className="rounded-[28px] border border-slate-200 bg-gradient-to-b from-brand-50/70 to-white p-6 sm:p-10">
          {/* Header */}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">
                {pricing.eyebrow}
              </div>
              <h2
                id="pricing-title"
                className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl"
              >
                {pricing.title}
              </h2>
              <p className="mt-3 max-w-2xl leading-7 text-slate-600">
                {pricing.subtitle}
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center rounded-full border border-brand-200 bg-white px-4 py-2 text-xs font-bold text-brand-700">
              Annual billing
            </span>
          </div>

          {/* Plans */}
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:items-stretch">
            {plans.map((p) => {
              const hl = p.highlighted;
              const offer = isOfferActive(p);
              const monthlySource = offer ? p.offerPrice : p.price;
              return (
                <div
                  key={p.name}
                  className={`relative flex flex-col rounded-[22px] p-6 ${
                    hl
                      ? "bg-brand-950 text-white shadow-[0_24px_60px_rgba(30,27,75,.35)] ring-1 ring-brand-800"
                      : "border border-slate-200 bg-white text-slate-950 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
                  }`}
                >
                  {hl ? (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-amber-400 px-3 py-1 text-[10px] font-black uppercase tracking-[0.1em] text-amber-950 shadow-md">
                      ★ Most popular
                    </span>
                  ) : null}

                  <div className="flex items-center justify-between gap-2">
                    <h3
                      className={`text-sm font-extrabold uppercase tracking-[0.1em] ${
                        hl ? "text-white" : "text-slate-900"
                      }`}
                    >
                      {p.name}
                    </h3>
                    {p.tag ? (
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.06em] ${
                          hl ? "bg-white/10 text-brand-100" : "bg-brand-50 text-brand-700"
                        }`}
                      >
                        {p.tag}
                      </span>
                    ) : null}
                  </div>

                  {/* Price */}
                  {offer ? (
                    <div className="mt-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-sm font-semibold line-through decoration-2 ${
                            hl ? "text-slate-400" : "text-slate-500"
                          }`}
                        >
                          {p.price}
                          {p.period}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.08em] ${
                            hl
                              ? "bg-emerald-400/20 text-emerald-200 ring-1 ring-inset ring-emerald-300/40"
                              : "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200"
                          }`}
                        >
                          {p.offerLabel}
                        </span>
                      </div>
                      <div className="mt-1 flex items-end gap-1.5">
                        <span className="text-4xl font-extrabold tracking-tight">
                          {p.offerPrice}
                        </span>
                        <span
                          className={`pb-1.5 text-sm ${
                            hl ? "text-slate-400" : "text-slate-500"
                          }`}
                        >
                          {p.period}
                        </span>
                      </div>
                      <div
                        className={`mt-1 text-xs font-medium ${
                          hl ? "text-slate-400" : "text-slate-500"
                        }`}
                      >
                        ≈ {perMonth(monthlySource)} / month
                      </div>
                      {p.offerValidUntil ? (
                        <div
                          className={`mt-1 text-xs font-semibold ${
                            hl ? "text-brand-100" : "text-brand-700"
                          }`}
                        >
                          Offer valid till {p.offerValidUntil}
                        </div>
                      ) : null}
                    </div>
                  ) : (
                    <div className="mt-5">
                      <div className="flex items-end gap-1.5">
                        <span className="text-4xl font-extrabold tracking-tight">
                          {p.price}
                        </span>
                        <span
                          className={`pb-1.5 text-sm ${
                            hl ? "text-slate-400" : "text-slate-500"
                          }`}
                        >
                          {p.period}
                        </span>
                      </div>
                      <div
                        className={`mt-1 text-xs font-medium ${
                          hl ? "text-slate-400" : "text-slate-500"
                        }`}
                      >
                        ≈ {perMonth(monthlySource)} / month
                      </div>
                    </div>
                  )}

                  <div className={`my-5 h-px ${hl ? "bg-white/15" : "bg-slate-200"}`} />

                  <ul className="flex-1 space-y-3">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-sm">
                        <Icon
                          name="Check"
                          size={17}
                          aria-hidden="true"
                          focusable="false"
                          className={`mt-0.5 shrink-0 ${
                            hl ? "text-brand-300" : "text-brand-600"
                          }`}
                        />
                        <span className={hl ? "text-slate-200" : "text-slate-600"}>
                          {f}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div
                    className={`mt-6 rounded-xl p-3 text-xs leading-5 ${
                      hl ? "bg-white/10 text-slate-200" : "bg-slate-50 text-slate-500"
                    }`}
                  >
                    {p.blurb}
                  </div>

                  <a
                    href={planHref(p)}
                    aria-label={`${p.cta} — ${p.name} plan`}
                    className={`mt-5 inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                      hl
                        ? "bg-white text-brand-700 hover:bg-brand-50 focus-visible:ring-white focus-visible:ring-offset-brand-950"
                        : "border border-slate-400 text-slate-800 hover:border-brand-500 hover:text-brand-700 focus-visible:ring-brand-500"
                    }`}
                  >
                    {p.cta}
                  </a>
                </div>
              );
            })}
          </div>

          {/* Trust strip */}
          <div className="mt-8 grid gap-6 rounded-2xl border border-slate-200 bg-white p-6 sm:grid-cols-3">
            {pricing.trust.map((t) => {
              const Ti = TRUST_ICONS[t.icon] || ShieldCheck;
              return (
                <div key={t.title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <Ti size={18} aria-hidden="true" focusable="false" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{t.title}</p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">{t.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
