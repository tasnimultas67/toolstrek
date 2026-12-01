import { withToolMetadata } from "@/lib/toolMetadata";
import DummyTextGenerator from "@/app/(main)/tools-compo/tools/DummyTextGenerator";
import { getDummyTextLanguage, getDummyTextMetadata } from "@/lib/dummyTextLanguages";

const pageMetadata = getDummyTextMetadata(getDummyTextLanguage("spanish"));
export const metadata = withToolMetadata("/tools/spanish-dummy-text-generator", {
  ...pageMetadata,
  alternates: { canonical: "https://toolstrek.vercel.app/tools/spanish-dummy-text-generator" },
  openGraph: { ...pageMetadata.openGraph, url: "https://toolstrek.vercel.app/tools/spanish-dummy-text-generator" },
});

export default function SpanishDummyTextGeneratorPage() {
  return <DummyTextGenerator languageId="spanish" />;
}
