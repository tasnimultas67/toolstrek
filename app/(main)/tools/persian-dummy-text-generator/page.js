import { withToolMetadata } from "@/lib/toolMetadata";
import DummyTextGenerator from "@/app/(main)/tools-compo/tools/DummyTextGenerator";
import { getDummyTextLanguage, getDummyTextMetadata } from "@/lib/dummyTextLanguages";

const pageMetadata = getDummyTextMetadata(getDummyTextLanguage("persian"));
export const metadata = withToolMetadata("/tools/persian-dummy-text-generator", {
  ...pageMetadata,
  alternates: { canonical: "https://toolstrek.vercel.app/tools/persian-dummy-text-generator" },
  openGraph: { ...pageMetadata.openGraph, url: "https://toolstrek.vercel.app/tools/persian-dummy-text-generator" },
});

export default function PersianDummyTextGeneratorPage() {
  return <DummyTextGenerator languageId="persian" />;
}
