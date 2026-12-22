import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const docsRoot = path.join(repositoryRoot, "docs");
const expectedSiteUrl = "https://mileschan852.github.io/HKMODate/";
const expectedSharedGuiUrl = "https://mileschan852.github.io/WhosNearbyBot";

async function readDocsFile(name) {
  return readFile(path.join(docsRoot, name), "utf8");
}

async function main() {
  const [manifestText, configText, indexHtml] = await Promise.all([
    readDocsFile("tonconnect-manifest.json"),
    readDocsFile("config.json"),
    readDocsFile("index.html"),
  ]);
  const manifest = JSON.parse(manifestText);
  const config = JSON.parse(configText);
  const errors = [];
  const hkmoEntry = config.entries?.["hkmo-date"];
  const starMenuItems = Array.isArray(hkmoEntry?.starMenuItems)
    ? hkmoEntry.starMenuItems
    : [];
  const tonflip = starMenuItems.find((item) => item?.id === "tonflip");
  const photify = starMenuItems.find((item) => item?.id === "photify");

  if (manifest.url !== expectedSiteUrl) {
    errors.push(`tonconnect-manifest.json must keep the public URL ${expectedSiteUrl}.`);
  }
  if (manifest.iconUrl !== `${expectedSiteUrl}favicon.png`) {
    errors.push("tonconnect-manifest.json must keep its icon relative to the HKMO Date Pages URL.");
  }
  if (config.tonConnectManifestUrl !== `${expectedSiteUrl}tonconnect-manifest.json`) {
    errors.push("config.json must keep the TonConnect manifest on the existing HKMO Date Pages URL.");
  }
  if (tonflip?.url !== "https://t.me/SpaceOdysseyPlay_bot?start=ref_1231127407") {
    errors.push("config.json must use the approved TonFlip bot link.");
  }
  if (photify?.url !== "https://t.me/PhotifyAIOfficialBot?start=referral_1231127407") {
    errors.push("config.json must keep the approved Photify bot link.");
  }

  // Audit 2026-12-22: check what the README claims the validator checks.
  const KNOWN_MODULES = new Set(["gridFilter", "map", "starWheel", "starRaffle", "flyingMessage"]);
  if (!hkmoEntry) errors.push("config.json must define the hkmo-date entry.");
  if (config.defaultEntryId !== "hkmo-date" || !config.entries?.[config.defaultEntryId]) {
    errors.push("config.json defaultEntryId must resolve to an existing entry.");
  }
  if (config.startParamEntries?.[config.defaultStartParam] !== config.defaultEntryId) {
    errors.push("config.json defaultStartParam must map to the default entry.");
  }
  if (hkmoEntry?.id !== "hkmo-date") errors.push("hkmo-date entry id must stay hkmo-date.");
  if (hkmoEntry?.botKey !== "botA") errors.push("hkmo-date botKey must stay botA.");
  if (hkmoEntry?.profileMode !== "hkmodate") errors.push("hkmo-date profileMode must be explicit: hkmodate.");
  if (hkmoEntry?.chatUrl !== "https://t.me/hkmochat") errors.push("hkmo-date chatUrl must stay https://t.me/hkmochat.");
  for (const [key, value] of Object.entries(hkmoEntry?.modules ?? {})) {
    if (!KNOWN_MODULES.has(key)) errors.push(`Unknown module key in config.json: ${key}.`);
    if (typeof value !== "boolean") errors.push(`Module ${key} must be a boolean.`);
  }
  const busta = starMenuItems.find((item) => item?.id === "busta");
  if (busta?.url !== "https://t.me/bustagift_xbot/app?startapp=pal1231127407") {
    errors.push("config.json must use the approved Busta link.");
  }
  if (typeof manifest.name !== "string" || !manifest.name) {
    errors.push("tonconnect-manifest.json must declare a name.");
  }
  const setup = hkmoEntry?.profileSetup ?? {};
  if (setup.lockIdentity !== true || setup.defaultGender !== "man" || setup.defaultSeeking !== "men") {
    errors.push("hkmo-date profileSetup must keep lockIdentity and man/men defaults.");
  }

  if (!indexHtml.includes("<title>HKMO Date</title>")) {
    errors.push("docs/index.html must retain the HKMO Date page title.");
  }
  if (!indexHtml.includes(expectedSharedGuiUrl)) {
    errors.push("docs/index.html must continue loading the shared Who's Nearby GUI.");
  }
  if (!/fallbackVersion\s*=\s*["'][0-9a-f]{40}["']/i.test(indexHtml)) {
    errors.push("docs/index.html must retain a 40-character shared-GUI fallback version.");
  }

  for (const name of ["index.html", "config.json", "tonconnect-manifest.json", "favicon.png", ".nojekyll"]) {
    try {
      await access(path.join(docsRoot, name));
    } catch {
      errors.push(`The Pages output is missing docs/${name}.`);
    }
  }

  if (errors.length > 0) {
    console.error(`HKMO Date Pages validation failed with ${errors.length} issue(s):`);
    for (const error of errors) console.error(`- ${error}`);
    process.exitCode = 1;
    return;
  }
  console.log(`HKMO Date Pages content is ready for ${expectedSiteUrl}.`);
}

await main();
