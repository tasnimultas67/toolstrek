import DummyTextGenerator from "@/app/(main)/tools-compo/tools/DummyTextGenerator";
import { getDummyTextLanguage, getDummyTextMetadata } from "@/lib/dummyTextLanguages";

const pageMetadata = getDummyTextMetadata(getDummyTextLanguage("german"));
export const metadata = {
  ...pageMetadata,
  alternates: { canonical: "https://toolstrek.vercel.app/tools/german-dummy-text-generator" },
  openGraph: { ...pageMetadata.openGraph, url: "https://toolstrek.vercel.app/tools/german-dummy-text-generator" },
};

export default function GermanDummyTextGeneratorPage() {
  return <DummyTextGenerator languageId="german" />;
}
