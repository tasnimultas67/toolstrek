import { withToolMetadata } from "@/lib/toolMetadata";
import InternetSpeedTest from "@/app/(main)/tools-compo/tools/InternetSpeedTest";
import React from "react";

export const metadata = withToolMetadata("/tools/internet-speed-test", {
  alternates: { canonical: "https://toolstrek.vercel.app/tools/internet-speed-test" },
  title: "Internet Speed Test — Download, Upload, Ping & Jitter",
  description:
    "Measure internet download and upload speeds, ping, jitter and test data usage in your browser. Check HD video call and 4K streaming baselines.",
});

const page = () => {
  return (
    <div>
      <InternetSpeedTest />
    </div>
  );
};

export default page;
