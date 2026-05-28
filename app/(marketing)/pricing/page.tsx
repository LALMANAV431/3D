import type { Metadata } from "next";
import { Pricing } from "@/components/marketing/Pricing";
import { CTA } from "@/components/marketing/CTA";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple plans that scale with you. Start free with 3 tours/month, upgrade for unlimited tours, white-labeling, and team seats.",
  alternates: { canonical: "/pricing" },
};

const faqs = [
  {
    q: "Do I need special equipment to capture a tour?",
    a: "No — any modern smartphone works. Walk through the property slowly with your camera held steady. Our capture guide has tips for the best results.",
  },
  {
    q: "How long does processing take?",
    a: "Most tours finish in under 10 minutes. Larger properties or higher-quality settings can take up to 30 minutes.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes. Plans are month-to-month and you can cancel any time from your dashboard. You'll keep access until the end of your billing period.",
  },
  {
    q: "Is there a free trial?",
    a: "The Starter plan is free forever and includes 3 tours/month with a watermark. Upgrade to Pro to remove the watermark.",
  },
  {
    q: "Can I embed tours on my own website?",
    a: "Absolutely. Every tour comes with an embed code (iframe) and a public share link.",
  },
];

export default function PricingPage() {
  return (
    <main className="pt-24">
      <section className="container mx-auto px-4 pt-12 text-center">
        <p className="text-sm font-semibold text-gradient">Pricing</p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-6xl">
          Plans for every stage.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
          Whether you&apos;re shooting your first listing or running a 50-agent
          brokerage, TourFlow has you covered.
        </p>
      </section>

      <Pricing compact />

      <section className="container mx-auto max-w-3xl px-4 py-24">
        <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Frequently asked questions
        </h2>
        <dl className="mt-10 space-y-4">
          {faqs.map((faq) => (
            <details
              key={faq.q}
              className="group rounded-2xl border border-border bg-card p-6 transition-shadow open:shadow-md"
            >
              <summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold marker:hidden list-none">
                {faq.q}
                <span className="text-muted-foreground transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm text-muted-foreground">{faq.a}</p>
            </details>
          ))}
        </dl>
      </section>

      <CTA />
    </main>
  );
}
