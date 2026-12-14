import React from "react";
import FAQCon from "../tools-compo/FAQCon";
import faqs from "../data/faqs.json";
import { SITE_URL, TOOL_COUNT } from "@/lib/siteConfig";

export const metadata = {
  title: "Frequently Asked Questions",
  alternates: { canonical: `${SITE_URL}/faq` },
  keywords: [
    "faq",
    "frequently asked questions",
    "toolstrek help",
    "online tools documentation",
    "free web utilities questions",
    "pdf tools guide",
    "developer tools faq",
    "privacy questions",
    "website changelog",
  ],
  description:
    `Find answers about our browser-based website, privacy, and ${TOOL_COUNT} free online tools.`,
};

const structuredFaqs = [
  ...faqs.general,
  ...faqs.privacyAndSecurity,
  ...faqs.cssClipPathGenerator,
  ...faqs.githubWorth,
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: structuredFaqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
};

const page = () => {
  return (
    <div className="m-auto">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c"),
        }}
      />
      <div className="w-full md:w-11/12 m-auto">
        <FAQCon></FAQCon>
      </div>
    </div>
  );
};

export default page;
