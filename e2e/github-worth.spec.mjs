import { test, expect } from "@playwright/test";
import { readFileSync, statSync } from "node:fs";

const username = process.env.GITHUB_WORTH_TEST_USERNAME || "tasnimultas67";

test("converts a public GitHub profile with live rates and exports responsive result cards", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/tools/github-worth");

  const currencySelect = page.getByLabel("Display currency");
  await expect(currencySelect).toBeEnabled({ timeout: 45000 });
  const currencyCodes = await currencySelect.locator("option").evaluateAll((options) => options.map((option) => option.value));
  expect(currencyCodes.slice(0, 2)).toEqual(["USD", "BDT"]);
  await expect(currencySelect).toHaveValue("USD");

  await page.getByLabel("GitHub username").fill(username);
  await page.getByRole("button", { name: "Generate worth" }).click();
  await expect(page.getByRole("heading", { name: `@${username}` })).toBeVisible({ timeout: 45000 });
  await expect(page.getByText("Repository stars", { exact: true })).toBeVisible();
  await expect(page.getByText("All-time contributions", { exact: true })).toBeVisible();
  await expect(page.getByText(/\$[\d,]+\.\d{2}/).first()).toBeVisible();
  await expect(page.getByRole("img", { name: /GitHub contribution graph for the last 12 months/ })).toBeVisible();

  const avatar = page.getByRole("img", { name: `${username}'s GitHub avatar` });
  await expect(avatar).toBeVisible();
  await expect.poll(() => avatar.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
  await currencySelect.selectOption("BDT");

  const convertedAmount = page.getByTestId("converted-worth");
  await expect(convertedAmount).toContainText("৳");
  await expect(page.getByText(/1 USD = .* BDT · rate as of \d{4}-\d{2}-\d{2}/)).toBeVisible();
  const conversion = await convertedAmount.evaluate((element) => ({
    usd: Number(element.dataset.usdWorth),
    rate: Number(element.dataset.exchangeRate),
    converted: Number(element.dataset.convertedWorth),
  }));
  expect(conversion.rate).toBeGreaterThan(0);
  expect(conversion.converted).toBeCloseTo(conversion.usd * conversion.rate, 8);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save image" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe(`github-worth-${username}.png`);
  const imagePath = await download.path();
  expect(statSync(imagePath).size).toBeGreaterThan(1000);
  const imageBase64 = readFileSync(imagePath).toString("base64");
  const exportedImage = await page.evaluate(async (dataUrl) => {
    const image = new Image();
    image.src = dataUrl;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0);
    const background = [...context.getImageData(10, 10, 1, 1).data];
    const avatarPixels = context.getImageData(82, 146, 88, 88).data;
    const avatarColors = new Set();
    for (let index = 0; index < avatarPixels.length; index += 4) {
      avatarColors.add(`${avatarPixels[index]},${avatarPixels[index + 1]},${avatarPixels[index + 2]}`);
    }
    const palette = new Set(["235,237,240", "155,233,168", "64,196,99", "48,161,78", "33,110,57"]);
    const graphPixels = context.getImageData(100, 590, 1000, 180).data;
    let heatmapPixelCount = 0;
    for (let index = 0; index < graphPixels.length; index += 4) {
      if (palette.has(`${graphPixels[index]},${graphPixels[index + 1]},${graphPixels[index + 2]}`)) heatmapPixelCount += 1;
    }
    return { width: image.naturalWidth, height: image.naturalHeight, background, avatarColorCount: avatarColors.size, heatmapPixelCount };
  }, `data:image/png;base64,${imageBase64}`);
  expect(exportedImage.width).toBe(1200);
  expect(exportedImage.height).toBe(900);
  expect(exportedImage.background[0]).toBeGreaterThan(230);
  expect(exportedImage.background[1]).toBeGreaterThan(230);
  expect(exportedImage.avatarColorCount).toBeGreaterThan(80);
  expect(exportedImage.heatmapPixelCount).toBeGreaterThan(5000);

  const customize = page.locator("details").first();
  await customize.locator("summary").click();
  await customize.getByLabel("PNG theme").selectOption("dark");
  await customize.getByLabel("Estimate number format").selectOption("compact");
  await customize.getByRole("checkbox", { name: /Contribution graph/ }).uncheck();
  await expect(convertedAmount).toContainText(/[KMB]/);
  const customDownloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save image" }).click();
  const customDownload = await customDownloadPromise;
  const customImageBase64 = readFileSync(await customDownload.path()).toString("base64");
  const customImage = await page.evaluate(async (dataUrl) => {
    const image = new Image();
    image.src = dataUrl;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0);
    return { width: image.naturalWidth, height: image.naturalHeight, background: [...context.getImageData(10, 10, 1, 1).data] };
  }, `data:image/png;base64,${customImageBase64}`);
  expect(customImage.width).toBe(1200);
  expect(customImage.height).toBe(590);
  expect(customImage.background[0]).toBeLessThan(40);

  await page.setViewportSize({ width: 320, height: 740 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
});
