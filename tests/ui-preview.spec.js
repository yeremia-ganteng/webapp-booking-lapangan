const { test, expect } = require("@playwright/test");

const previewUrl = process.env.PREVIEW_URL || "http://127.0.0.1:4173/preview/";

async function chooseSlot(page, hour) {
  const slot = page.locator(`.schedule-slot[aria-label^="${hour}"]`).first();
  await expect(slot).toBeEnabled();
  await slot.click();
}

test("desktop booking flow and screenshots", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(previewUrl);
  await expect(page.getByRole("heading", { name: /Main sekarang/ })).toBeVisible();
  await page.screenshot({ path: "test-results/preview-desktop-home.png", fullPage: true });

  await page.getByRole("tab", { name: /Lapangan Futsal/ }).click();
  await expect(page.getByRole("heading", { name: "Jadwal hari ini" })).toBeVisible();
  await chooseSlot(page, "11.00");
  await expect(page.getByRole("heading", { name: "Siap main?" })).toBeVisible();
  await page.getByLabel("Nama lengkap").fill("Rani Pratama");
  await page.getByLabel("Nomor WhatsApp").fill("081234567890");
  await page.getByRole("button", { name: /Bayar Rp/ }).click();
  await expect(page.getByRole("heading", { name: "Bayar dengan QRIS" })).toBeVisible();
  await expect(page.getByRole("img", { name: /Kode QR pembayaran/ })).toBeVisible();
  await page.screenshot({ path: "test-results/preview-desktop-payment.png", fullPage: false });

  await page.getByRole("button", { name: "Saya sudah bayar" }).click();
  await expect(page.getByRole("heading", { name: "Pembayaran diterima" })).toBeVisible();
  await page.getByRole("button", { name: /Buka bukti booking/ }).click();
  await expect(page.getByRole("heading", { name: "Bukti booking" })).toBeVisible();
  await page.screenshot({ path: "test-results/preview-desktop-receipt.png", fullPage: false });
});

test("mobile layout has no horizontal overflow and booking works", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(previewUrl);
  await expect(page.getByRole("navigation", { name: "Navigasi mobile" })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
  await page.screenshot({ path: "test-results/preview-mobile-home.png", fullPage: false });

  await page.getByRole("tab", { name: /Lapangan Futsal/ }).click();
  await chooseSlot(page, "11.00");
  await expect(page.getByRole("heading", { name: "Siap main?" })).toBeVisible();
  await page.getByLabel("Nama lengkap").fill("Budi Santoso");
  await page.getByLabel("Nomor WhatsApp").fill("+62 812-3456-7890");
  await page.getByRole("button", { name: /Bayar Rp/ }).click();
  await expect(page.getByRole("heading", { name: "Bayar dengan QRIS" })).toBeVisible();
  const paymentOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(paymentOverflow).toBeLessThanOrEqual(1);
  await page.screenshot({ path: "test-results/preview-mobile-payment.png", fullPage: false });
});

test("invalid contact keeps user input and shows actionable error", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(previewUrl);
  await page.getByRole("tab", { name: /Lapangan Futsal/ }).click();
  await chooseSlot(page, "11.00");
  await page.getByLabel("Nama lengkap").fill("A");
  await page.getByLabel("Nomor WhatsApp").fill("123");
  await page.getByRole("button", { name: /Bayar Rp/ }).click();
  await expect(page.getByText("Masukkan nama minimal dua karakter.")).toBeVisible();
  await expect(page.getByLabel("Nama lengkap")).toHaveValue("A");
  await expect(page.getByLabel("Nomor WhatsApp")).toHaveValue("123");
});
