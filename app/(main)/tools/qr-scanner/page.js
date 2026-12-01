import { withToolMetadata } from "@/lib/toolMetadata";
import QRScanner from "@/app/(main)/tools-compo/QRScanner";
import React from "react";
export const metadata = withToolMetadata("/tools/qr-scanner", {
  alternates: { canonical: "https://toolstrek.vercel.app/tools/qr-scanner" },
  title: "QR Scanner",
  keywords: ["qr", "scanner", "tools"],
  description: "Scan QR codes easily and quickly",
});

const page = () => {
  return (
    <div>
      <QRScanner />
    </div>
  );
};

export default page;
