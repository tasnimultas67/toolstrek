import { withToolMetadata } from "@/lib/toolMetadata";
import BijoyUnicodeConverterClient from "./BijoyUnicodeConverterClient";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/bijoy-unicode-converter");

export default function BijoyUnicodeConverterPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/bijoy-unicode-converter"> <ToolStructuredData toolPath="/tools/bijoy-unicode-converter" /><BijoyUnicodeConverterClient /></ToolRouteExperienceServer></>;
}
