import { withToolMetadata } from "@/lib/toolMetadata";
import SubnetCalculator from "@/app/(main)/tools-compo/tools/SubnetCalculator";
import React from "react";

export const metadata = withToolMetadata("/tools/subnet-calculator", {
  alternates: { canonical: "https://toolstrek.vercel.app/tools/subnet-calculator" },
  title: "Subnet Calculator — IPv4, IPv6, VLSM & CIDR",
  description:
    "Calculate IPv4 and IPv6 subnets, masks, network and host ranges. Visualize address bits, split CIDR blocks, and plan IPv4 VLSM allocations.",
});

const page = () => {
  return (
    <div>
      <SubnetCalculator />
    </div>
  );
};

export default page;
