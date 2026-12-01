import { withToolMetadata } from "@/lib/toolMetadata";
import DummyTextGenerator from "@/app/(main)/tools-compo/tools/DummyTextGenerator";
import { getDummyTextLanguage, getDummyTextMetadata } from "@/lib/dummyTextLanguages";

const pageMetadata = getDummyTextMetadata(getDummyTextLanguage("arabic"));
export const metadata = withToolMetadata("/tools/arabic-dummy-text-generator", {
  ...pageMetadata,
  alternates: { canonical: "https://toolstrek.vercel.app/tools/arabic-dummy-text-generator" },
  openGraph: { ...pageMetadata.openGraph, url: "https://toolstrek.vercel.app/tools/arabic-dummy-text-generator" },
});

export default function ArabicDummyTextGeneratorPage() {
  return <DummyTextGenerator languageId="arabic" />;
}
