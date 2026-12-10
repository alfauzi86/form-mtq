/**
 * Uji E2E memakai Chrome yang terpasang di komputer (tanpa unduh browser).
 * Pastikan server sudah berjalan, lalu: npm run test:e2e
 */
import { config } from "dotenv";
import { chromium } from "playwright-core";

config({ path: ".env.local", quiet: true });
config({ path: ".env", quiet: true });

const { prisma } = await import("../src/lib/db");
const { hashNik } = await import("../src/lib/crypto");

const WEB = (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
const TEST_NIK = "3506010303900003";

const browser = await chromium.launch({ channel: "chrome", headless: true });

try {
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });
  const mobilePage = await mobile.newPage();
  await mobilePage.goto(WEB, { waitUntil: "load" });

  const overflow = await mobilePage.evaluate(() => {
    const viewportWidth = document.documentElement.clientWidth;
    const offenders = Array.from(document.querySelectorAll("*"))
      .map((element) => {
        const rect = element.getBoundingClientRect();
        return {
          tag: element.tagName,
          className: String(element.className ?? "").slice(0, 140),
          right: Math.round(rect.right),
          width: Math.round(rect.width),
          text: (element.textContent ?? "").trim().slice(0, 50),
        };
      })
      .filter((item) => item.right > viewportWidth + 1)
      .slice(0, 25);
    return {
      viewportWidth,
      scrollWidth: document.documentElement.scrollWidth,
      bodyScrollWidth: document.body.scrollWidth,
      offenders,
    };
  });

  console.log("Cek overflow mobile:", JSON.stringify(overflow, null, 2));
  await mobile.close();

  // ---------------------------------------------------------------- form E2E
  const desktop = await browser.newContext({
    viewport: { width: 1280, height: 900 },
  });
  const page = await desktop.newPage();
  page.on("response", async (response) => {
    if (response.url().includes("/api/pendaftaran")) {
      console.log("[api]", response.status(), await response.text().catch(() => ""));
    }
  });
  page.on("console", (message) => {
    if (message.type() === "error") console.log("[browser error]", message.text());
  });

  await page.goto(`${WEB}/pendaftaran`, { waitUntil: "load" });
  await page.fill("#nama", "Peserta E2E Browser");
  await page.fill("#nik", TEST_NIK);
  await page.getByText("Laki-laki", { exact: true }).click();
  await page.fill("#tempatLahir", "Kediri");
  await page.fill("#tanggalLahir", "1990-03-03");
  await page.fill("#noHp", "081298765432");
  await page.fill("#email", "e2e@example.com");
  await page.fill("#alamat", "Jl. Uji Browser No. 10, RT 01/RW 02");
  await page.selectOption("#kecamatanKode", "35.06.17");
  await page.fill("#desaNama", "Bendo");
  await page.fill("#sekolah", "MA Uji E2E");

  await page.waitForTimeout(4_000); // melewati batas minimum waktu isi form
  await page.getByText("Tilawah Al-Qur'an Dewasa", { exact: true }).click();
  await page.getByRole("checkbox").check();

  await page.waitForFunction(
    () => {
      const input = document.querySelector<HTMLInputElement>(
        'input[name="cf-turnstile-response"]',
      );
      return Boolean(input?.value);
    },
    undefined,
    { timeout: 30_000 },
  );
  console.log("Turnstile token terisi:", true);

  await page.getByRole("button", { name: /Kirim Pendaftaran/i }).click();
  await page.waitForURL(/\/pendaftaran\/sukses\//, { timeout: 30_000 });
  await page.waitForLoadState("load");

  const judul = await page.locator("h1").first().textContent();
  const kode = await page
    .locator("p")
    .filter({ hasText: /^MTQ-\d{4}-\d{6}$/ })
    .first()
    .textContent();

  console.log("URL sukses:", page.url());
  console.log("Judul:", judul);
  console.log("Kode:", kode);

  await page.screenshot({
    path: "C:\\Users\\Alfauzi\\AppData\\Local\\Temp\\opencode\\e2e-sukses.png",
    fullPage: true,
  });

  const pdfStatus = await page.evaluate(async (url) => {
    const response = await fetch(url);
    return response.status;
  }, `${WEB}/api/pendaftaran/${page.url().split("/").pop()}/pdf`);
  console.log("PDF dari halaman sukses:", pdfStatus);

  await desktop.close();
} finally {
  const rows = await prisma.pendaftaran.findMany({
    where: { nikHash: hashNik(TEST_NIK) },
    select: { cabangId: true },
  });
  await prisma.pendaftaran.deleteMany({ where: { nikHash: hashNik(TEST_NIK) } });

  // Sinkronkan kembali counter kuota setelah data uji dihapus.
  for (const cabangId of new Set(rows.map((row) => row.cabangId))) {
    const terpakai = await prisma.pendaftaran.count({ where: { cabangId } });
    await prisma.cabangLomba.update({
      where: { id: cabangId },
      data: { terpakai },
    });
  }

  await prisma.$disconnect();
  await browser.close();
}
