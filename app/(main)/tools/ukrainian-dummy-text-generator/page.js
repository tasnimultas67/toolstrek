import { withToolMetadata } from "@/lib/toolMetadata";
import DummyTextGenerator from "@/app/(main)/tools-compo/tools/DummyTextGenerator";
import { getDummyTextLanguage, getDummyTextMetadata } from "@/lib/dummyTextLanguages";

const pageMetadata = getDummyTextMetadata(getDummyTextLanguage("ukrainian"));
export const metadata = withToolMetadata("/tools/ukrainian-dummy-text-generator", {
  ...pageMetadata,
  alternates: { canonical: "https://toolstrek.vercel.app/tools/ukrainian-dummy-text-generator" },
  openGraph: { ...pageMetadata.openGraph, url: "https://toolstrek.vercel.app/tools/ukrainian-dummy-text-generator" },
});

export default function UkrainianDummyTextGeneratorPage() {
  return <DummyTextGenerator languageId="ukrainian" />;
}
