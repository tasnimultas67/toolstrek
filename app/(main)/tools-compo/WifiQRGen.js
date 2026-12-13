"use client";

import { useState } from "react";
import QRCode from "qrcode";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Copy, Download, Eye, EyeOff, QrCode, Palette } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import Image from "next/image";
import { motion } from "framer-motion";
import { HexColorPicker } from "react-colorful";
import ToolPageShell from "./ToolPageShell";

const WifiQRGen = () => {
  const [ssid, setSsid] = useState("");
  const [password, setPassword] = useState("");
  const [encryption, setEncryption] = useState("WPA");
  const [qrCode, setQrCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passChecked, setPassUnChecked] = useState(true);
  const [qrColor, setQrColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [showQrColorPicker, setShowQrColorPicker] = useState(false);
  const [showBgColorPicker, setShowBgColorPicker] = useState(false);

  // Helper function to escape special characters
  const escapeSpecialChars = (str) => {
    return str
      .replace(/\\/g, "\\\\") // escape backslashes first
      .replace(/;/g, "\\;") // escape semicolons
      .replace(/"/g, '\\"') // escape quotes
      .replace(/,/g, "\\,") // escape commas
      .replace(/:/g, "\\:"); // escape colons
  };

  // Generate the QR code
  const generateQRCode = async () => {
    if (!ssid.trim()) {
      alert("Please enter a WiFi name (SSID)");
      return;
    }

    let formattedEncryption = encryption;
    let finalPassword = password;

    if (encryption === "nopass") {
      formattedEncryption = "nopass";
      finalPassword = "";
    }

    const wifiDetails = `WIFI:T:${formattedEncryption};S:${escapeSpecialChars(
      ssid,
    )}${finalPassword ? `;P:${escapeSpecialChars(finalPassword)}` : ""};`;

    try {
      const qr = await QRCode.toDataURL(wifiDetails, {
        width: 500,
        margin: 1,
        errorCorrectionLevel: "H",
        type: "image/png",
        color: {
          dark: qrColor,
          light: bgColor,
        },
      });
      setQrCode(qr);
    } catch (error) {
      console.error("Error generating QR code", error);
      alert("Error generating QR code. Please try again.");
    }
  };

  // Download the QR code image
  const downloadQRCode = () => {
    if (!qrCode) return;
    const link = document.createElement("a");
    link.href = qrCode;
    link.download = `${ssid || "wifi"}_qr_code.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Generate the PDF template
  const generatePDF = async () => {
    const { jsPDF } = await import("jspdf");
    if (!qrCode || !ssid) return;

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const wifiIcon = "/WIFI-ICON.png";

    doc.addImage(wifiIcon, "PNG", (pageWidth - 40) / 2, 50, 40, 40);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(38);
    doc.text("Connect to WiFi", pageWidth / 2, 100, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.text(`Network Name: ${ssid}`, pageWidth / 2, 113, { align: "center" });

    if (passChecked && password) {
      doc.text(`Network Password: ${password}`, pageWidth / 2, 120, {
        align: "center",
      });
    }

    doc.addImage(qrCode, "PNG", (pageWidth - 75) / 2, 125, 75, 75);
    doc.setFontSize(14);
    doc.text("Scan to connect!", pageWidth / 2, 205, { align: "center" });

    const dateYear = new Date().getFullYear();
    doc.setFontSize(8);
    doc.text(
      `© ${dateYear} | Generated at TinyWaveQR, Developed by Tasnimul Haque`,
      pageWidth / 2,
      290,
      {
        align: "center",
      },
    );

    doc.save(`${ssid || "wifi"}_qr_template.pdf`);
  };

  return (
    <ToolPageShell widthClassName="max-w-6xl pt-24 pb-10">
      <div className="space-y-6">
        <div className="mx-auto flex flex-col justify-between rounded-4xl border border-slate-200 dark:border-neutral-700 bg-white/85 dark:bg-neutral-900/85 p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.3)] backdrop-blur lg:flex-row">
          <div className="w-full lg:w-2/3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                generateQRCode();
              }}
              className="space-y-4 w-full lg:w-2/3"
            >
              {/* SSID Input */}
              <div className="space-y-2">
                <label className="text-sm font-medium dark:text-gray-300">
                  WiFi Name/SSID{" "}
                  <span className="text-red-700 dark:text-red-500">*</span>
                </label>
                <input
                  className="p-2 border border-gray-300 dark:border-neutral-600 rounded-md text-sm w-full bg-white dark:bg-neutral-800 dark:text-gray-200 dark:placeholder-gray-500 mt-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  type="text"
                  value={ssid}
                  placeholder="Enter your WiFi name"
                  onChange={(e) => setSsid(e.target.value)}
                  required
                />
              </div>

              {/* Password Input */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium dark:text-gray-300">
                    WiFi Password{" "}
                    {encryption !== "nopass" && (
                      <span className="text-red-700 dark:text-red-500">*</span>
                    )}
                  </label>
                  {encryption !== "nopass" && (
                    <button
                      type="button"
                      className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 flex items-center gap-1"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  )}
                </div>
                <input
                  className="p-2 border border-gray-300 dark:border-neutral-600 rounded-md text-sm w-full bg-white dark:bg-neutral-800 dark:text-gray-200 dark:placeholder-gray-500 mt-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  placeholder={
                    encryption === "nopass"
                      ? "No password needed"
                      : "Enter your WiFi password"
                  }
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={encryption === "nopass"}
                  required={encryption !== "nopass"}
                />
              </div>

              {/* Encryption Type Selector */}
              <div className="space-y-2">
                <label className="text-sm font-medium dark:text-gray-300">
                  Encryption Type:
                </label>
                <Select
                  value={encryption}
                  onValueChange={(value) => {
                    setEncryption(value);
                    if (value === "nopass") {
                      setPassword("");
                    }
                  }}
                >
                  <SelectTrigger className="w-45 bg-white dark:bg-neutral-800 dark:text-gray-200 dark:border-neutral-600">
                    <SelectValue placeholder="Select encryption" />
                  </SelectTrigger>
                  <SelectContent className="dark:bg-neutral-800 dark:border-neutral-700">
                    <SelectItem
                      value="WPA"
                      className="dark:text-gray-200 dark:hover:bg-neutral-700"
                    >
                      WPA/WPA2
                    </SelectItem>
                    <SelectItem
                      value="WEP"
                      className="dark:text-gray-200 dark:hover:bg-neutral-700"
                    >
                      WEP
                    </SelectItem>
                    <SelectItem
                      value="nopass"
                      className="dark:text-gray-200 dark:hover:bg-neutral-700"
                    >
                      No Password
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* QR Code Color Picker */}
              <div className="space-y-2">
                <label className="text-sm font-medium dark:text-gray-300">
                  QR Code Colors:
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative">
                    <button
                      type="button"
                      className="flex items-center gap-2 p-2 border border-gray-300 dark:border-neutral-600 rounded-md text-xs w-full bg-white dark:bg-neutral-800 dark:text-gray-200"
                      onClick={() => {
                        setShowQrColorPicker(!showQrColorPicker);
                        setShowBgColorPicker(false);
                      }}
                    >
                      <Palette className="size-4" />
                      <span>QR Color</span>
                      <div
                        className="w-4 h-4 rounded-full border border-gray-300 dark:border-neutral-600"
                        style={{ backgroundColor: qrColor }}
                      />
                    </button>
                    {showQrColorPicker && (
                      <div className="absolute z-10 mt-1 w-full md:w-96">
                        <HexColorPicker
                          color={qrColor}
                          onChange={setQrColor}
                          className="w-full!"
                        />
                        <div className="flex items-center gap-2 p-2 bg-white dark:bg-neutral-800 border border-t-0 border-gray-300 dark:border-neutral-600 rounded-b-md">
                          <input
                            type="text"
                            value={qrColor}
                            onChange={(e) => setQrColor(e.target.value)}
                            className="text-xs p-1 border border-gray-300 dark:border-neutral-600 rounded w-full bg-white dark:bg-neutral-700 dark:text-gray-200"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="relative">
                    <button
                      type="button"
                      className="flex items-center gap-2 p-2 border border-gray-300 dark:border-neutral-600 rounded-md text-xs w-full bg-white dark:bg-neutral-800 dark:text-gray-200"
                      onClick={() => {
                        setShowBgColorPicker(!showBgColorPicker);
                        setShowQrColorPicker(false);
                      }}
                    >
                      <Palette className="size-4" />
                      <span>Background</span>
                      <div
                        className="w-4 h-4 rounded-full border border-gray-300 dark:border-neutral-600"
                        style={{ backgroundColor: bgColor }}
                      />
                    </button>
                    {showBgColorPicker && (
                      <div className="absolute z-10 mt-1 w-full md:w-96">
                        <HexColorPicker
                          color={bgColor}
                          onChange={setBgColor}
                          className="w-full!"
                        />
                        <div className="flex items-center gap-2 p-2 bg-white dark:bg-neutral-800 border border-t-0 border-gray-300 dark:border-neutral-600 rounded-b-md">
                          <input
                            type="text"
                            value={bgColor}
                            onChange={(e) => setBgColor(e.target.value)}
                            className="text-xs p-1 border border-gray-300 dark:border-neutral-600 rounded w-full bg-white dark:bg-neutral-700 dark:text-gray-200"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Generate QR Code Button */}
              <button
                className={`bg-brandColor text-white px-3 py-1.5 rounded-md text-sm flex items-center justify-center gap-2 hover:bg-brandColorHover cursor-pointer transition-all ${
                  (!password && encryption !== "nopass") || !ssid
                    ? "opacity-50 cursor-not-allowed"
                    : ""
                }`}
                type="submit"
                disabled={(!password && encryption !== "nopass") || !ssid}
              >
                <QrCode className="size-4" />
                Generate QR Code
              </button>
            </form>
          </div>

          {/* QR Code Preview & Buttons */}
          <div className="w-full lg:w-1/3 flex flex-col items-center lg:items-end justify-center mt-6 lg:mt-0">
            {!qrCode ? (
              <div className="w-full max-w-62.5 h-75 flex items-center justify-center border border-dashed border-gray-300 dark:border-neutral-600 rounded-xl bg-gray-50 dark:bg-neutral-800">
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center px-4">
                  Your WiFi QR Code will appear here after generation
                </p>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-62.5"
              >
                <div
                  className="p-4 flex flex-col items-center justify-start border border-gray-300 dark:border-neutral-600 rounded-xl"
                  style={{ backgroundColor: bgColor }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- generated QR code data URL; next/image adds no benefit */}
                  <img
                    src={qrCode}
                    alt="WiFi QR Code"
                    className="m-2 w-50 h-50"
                  />
                  <button
                    className="flex items-center justify-center gap-2 text-xs bg-brandColor hover:bg-brandColorHover transition-all text-white px-4 py-2 rounded-md w-full cursor-pointer mt-2"
                    onClick={downloadQRCode}
                  >
                    <Download className="size-4" />
                    Download QR Code
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* PDF Template Download section */}
        {qrCode && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="flex flex-col items-center justify-between gap-4 rounded-[1.75rem] border border-slate-200 dark:border-neutral-700 bg-white/85 dark:bg-neutral-900/85 p-4 shadow-[0_20px_60px_rgba(15,23,42,0.06)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.3)] backdrop-blur lg:flex-row"
          >
            <div className="mb-4 flex w-full items-center gap-4 lg:mb-0 lg:w-1/2">
              <Image
                src="/wifi_qr_template.jpg"
                alt="WiFi QR Template Demo"
                width={50}
                height={50}
                className="rounded-sm border border-gray-300 dark:border-neutral-600 -rotate-6"
              />
              <h3 className="bg-linear-to-r from-pink-500 to-violet-500 bg-clip-text text-left text-base font-semibold text-transparent md:text-xl">
                Download the PDF template to print or share your WiFi QR code.
              </h3>
            </div>

            <div className="flex w-full flex-col items-center justify-end gap-3 lg:w-1/2 lg:flex-row">
              {password && (
                <div className="flex w-full items-center justify-between space-x-2 text-xs lg:w-auto lg:justify-start dark:text-gray-300">
                  <label htmlFor="show-password">Show password on PDF:</label>
                  <Switch
                    id="show-password"
                    checked={passChecked}
                    onCheckedChange={() => setPassUnChecked(!passChecked)}
                    className="dark:bg-neutral-700"
                  />
                </div>
              )}

              <button
                className="flex items-center justify-center gap-2 text-xs bg-brandColor hover:bg-brandColorHover transition-all text-white px-4 py-2 rounded-md w-full lg:w-auto cursor-pointer"
                onClick={generatePDF}
              >
                <Copy className="size-4" />
                Download PDF Template
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </ToolPageShell>
  );
};

export default WifiQRGen;
