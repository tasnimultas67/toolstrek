import { withToolMetadata } from "@/lib/toolMetadata";
import DummyTextGenerator from "@/app/(main)/tools-compo/tools/DummyTextGenerator";
import { getDummyTextLanguage, getDummyTextMetadata } from "@/lib/dummyTextLanguages";

const pageMetadata = getDummyTextMetadata(getDummyTextLanguage("russian"));
export const metadata = withToolMetadata("/tools/russian-dummy-text-generator", {
  ...pageMetadata,
  alternates: { canonical: "https://toolstrek.vercel.app/tools/russian-dummy-text-generator" },
  openGraph: { ...pageMetadata.openGraph, url: "https://toolstrek.vercel.app/tools/russian-dummy-text-generator" },
});

export default function RussianDummyTextGeneratorPage() {
  return <DummyTextGenerator languageId="russian" />;
}
