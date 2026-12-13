import { withToolMetadata } from "@/lib/toolMetadata";
import CurrencyConverter from "@/app/(main)/tools-compo/tools/CurrencyConverter";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/currency-converter");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/currency-converter"> <ToolStructuredData toolPath="/tools/currency-converter" /><CurrencyConverter /></ToolRouteExperienceServer></>;
};

export default page;
