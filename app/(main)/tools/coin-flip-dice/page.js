import { withToolMetadata } from "@/lib/toolMetadata";
import CoinFlipDice from "@/app/(main)/tools-compo/tools/coin-flip-dice/CoinFlipDice";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/coin-flip-dice");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/coin-flip-dice"> <ToolStructuredData toolPath="/tools/coin-flip-dice" /><div>
      <ToolPageShell>
        <CoinFlipDice />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
