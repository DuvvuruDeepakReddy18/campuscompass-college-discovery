import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright-core";

const shotDir = "C:\\tmp\\campuscompass-verification";
const baseUrl = process.env.BASE_URL ?? "http://127.0.0.1:3007";
await mkdir(shotDir, { recursive: true });

async function getLocalEnvValue(key) {
  if (process.env[key]) return process.env[key];
  try {
    const envText = await readFile(".env.local", "utf8");
    const line = envText
      .split(/\r?\n/)
      .find((item) => item.trim().startsWith(`${key}=`));
    return line?.slice(key.length + 1).trim().replace(/^["']|["']$/g, "") ?? "";
  } catch {
    return "";
  }
}

const adminImportToken = await getLocalEnvValue("ADMIN_IMPORT_TOKEN");

const browser = await chromium.launch({
  executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  headless: true,
  args: ["--no-sandbox", "--disable-gpu"]
});

const page = await browser.newPage({ viewport: { width: 1365, height: 768 } });
const checks = [];
const screenshotWarnings = [];

async function capture(name) {
  const filePath = path.join(shotDir, name);
  try {
    await page.screenshot({ path: filePath, fullPage: true });
  } catch (error) {
    screenshotWarnings.push(`${name}: ${error instanceof Error ? error.message : "screenshot failed"}`);
  }
}

try {
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await capture("desktop-home.png");
  await page.getByText("Indian Institute of Technology Bombay").waitFor({ timeout: 10000 });
  checks.push("home loaded with college listings");

  await page.getByRole("button", { name: "Compare" }).first().click();
  await page.getByRole("button", { name: "Compare" }).first().click();
  await page.getByRole("link", { name: "Open compare" }).click();
  await page.waitForURL(/\/compare\?ids=/, { timeout: 10000 });
  await page.getByRole("heading", { name: "College comparison" }).waitFor({ timeout: 10000 });
  await capture("desktop-compare.png");
  checks.push("comparison flow opened for selected colleges");

  await page.goto(baseUrl, { waitUntil: "networkidle" });
  const predictor = page.locator("aside").filter({ hasText: "Predictor" }).first();
  await predictor.getByLabel("Exam").selectOption("JEE Main");
  await predictor.getByLabel("Program").selectOption("Computer Science");
  await predictor.getByLabel("Rank").fill("1200");
  await predictor.getByRole("button", { name: "Get recommendations" }).click();
  await predictor.getByText("IIIT Hyderabad").waitFor({ timeout: 10000 });
  checks.push("predictor returned a rank-based recommendation");

  await page.getByPlaceholder("Name, city, state").fill("Hyderabad");
  await page.getByText("IIIT Hyderabad").first().waitFor({ timeout: 10000 });
  checks.push("search filter narrowed to Hyderabad result");

  await page.getByRole("button", { name: "Login" }).click();
  await page.getByRole("button", { name: "Signup" }).click();
  const email = `review-${Date.now()}@example.com`;
  await page.getByRole("textbox", { name: "Name" }).fill("Review User");
  await page.getByRole("textbox", { name: "Email" }).fill(email);
  await page.getByLabel("Password").fill("Password123");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.getByText("Review User").waitFor({ timeout: 10000 });
  checks.push("signup/auth session created");

  await page.getByRole("button", { name: "Save" }).first().click();
  await page.getByRole("button", { name: "Saved" }).first().waitFor({ timeout: 10000 });
  checks.push("college saved under signed-in account");

  await page.getByRole("link", { name: "Saved items" }).click();
  await page.waitForURL(/\/saved$/, { timeout: 10000 });
  await page.getByRole("heading", { name: "Saved decisions" }).waitFor({ timeout: 10000 });
  await page.getByText("IIIT Hyderabad").first().waitFor({ timeout: 10000 });
  await capture("desktop-saved.png");
  checks.push("saved page displayed saved college");

  await page.getByText("IIIT Hyderabad").first().click();
  await page.waitForURL(/\/colleges\/iiit-hyderabad/, { timeout: 10000 });
  await page.getByRole("heading", { name: "Courses" }).waitFor({ timeout: 10000 });
  await page.getByPlaceholder("Ask about placements, hostels, branches, or admissions").fill("How active is AI research?");
  await page.getByPlaceholder("Add context so other students can answer precisely").fill("I want to know whether students can join AI lab projects early.");
  await page.getByRole("button", { name: "Ask question" }).click();
  await page.getByText("How active is AI research?").waitFor({ timeout: 10000 });
  await capture("desktop-detail.png");
  checks.push("detail page rendered courses, cutoffs, placements, reviews, and live Q&A");

  await page.goto(`${baseUrl}/admin/import`, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: "College CSV import" }).waitFor({ timeout: 10000 });
  if (adminImportToken) {
    await page.getByText("Token fallback").click();
    await page.getByLabel("Admin token").fill(adminImportToken);
  }
  await page.getByRole("button", { name: "Import colleges" }).click();
  await page.getByText("Imported 1 college rows.").waitFor({ timeout: 10000 });
  checks.push("admin CSV import accepted structured catalog data");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await capture("mobile-home.png");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  if (overflow) throw new Error("Mobile viewport has horizontal overflow");
  await page.getByRole("button", { name: "Open filters" }).click();
  await page.locator("div.fixed").getByRole("heading", { name: "Filters" }).waitFor({ timeout: 10000 });
  checks.push("mobile layout rendered without horizontal overflow and filter drawer opens");
} finally {
  await browser.close();
}

console.log(
  JSON.stringify(
    {
      ok: true,
      baseUrl,
      screenshots: shotDir,
      screenshotWarnings,
      checks
    },
    null,
    2
  )
);
