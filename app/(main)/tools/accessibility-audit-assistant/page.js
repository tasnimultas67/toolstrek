import { withToolMetadata } from "@/lib/toolMetadata";
import AccessibilityAuditAssistant from "@/app/(main)/tools-compo/tools/AccessibilityAuditAssistant";

const CANONICAL = "https://toolstrek.vercel.app/tools/accessibility-audit-assistant";

export const metadata = withToolMetadata("/tools/accessibility-audit-assistant", {
  title: "Accessibility Audit Assistant — WCAG HTML Checker | ToolsTrek",
  description: "Scan pasted or uploaded HTML locally for common accessibility issues. Review document structure, accessible names, form labels, image alternatives, keyboard risks and inline text contrast with WCAG references and fix advice.",
  keywords: ["accessibility audit assistant", "html accessibility checker", "wcag checker", "website accessibility audit", "accessibility testing tool", "html a11y checker", "form label checker", "image alt checker", "wcag 2.2 audit", "web accessibility tools"],
  alternates: { canonical: CANONICAL },
  openGraph: { title: "Accessibility Audit Assistant | ToolsTrek", description: "Run a privacy-friendly static HTML scan for common accessibility issues and practical fixes.", url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Accessibility Audit Assistant | ToolsTrek", description: "Scan HTML for accessibility issues locally and export a fix-ready report." },
});

export default function AccessibilityAuditAssistantPage() {
  return <AccessibilityAuditAssistant />;
}
