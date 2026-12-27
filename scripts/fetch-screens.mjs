import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import gplay from "google-play-scraper";
import { apps } from "../src/data/projects.js";

const TMP_DIR = path.resolve("tmp/screens");
fs.mkdirSync(TMP_DIR, { recursive: true });

function parseAppStoreLink(url) {
  const ccMatch = url.match(/apps\.apple\.com\/([a-z]{2})\/app\//i);
  const idMatch = url.match(/\/id(\d+)/);
  if (!idMatch) return null;
  return {
    country: (ccMatch?.[1] || "us").toLowerCase(),
    id: idMatch[1],
  };
}

function parsePlayId(url) {
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.includes("play.google.com")) return null;
    if (!parsed.pathname.includes("/store/apps/details")) return null;
    return parsed.searchParams.get("id");
  } catch {
    return null;
  }
}

function upgradeAppleUrl(url) {
  return url.replace(/\/\d+x\d+bb(\.[a-z0-9]+)$/i, "/1290x2796bb$1");
}

function upgradePlayUrl(url) {
  const base = url.replace(/=(?:w\d+|h\d+|s\d+)[^/]*$/i, "");
  return `${base}=w2560-h2560`;
}

function extFromUrlOrType(url, contentType = "") {
  if (contentType.includes("png")) return ".png";
  if (contentType.includes("webp")) return ".webp";
  if (contentType.includes("jpeg") || contentType.includes("jpg")) return ".jpg";
  const m = url.split("?")[0].match(/\.(png|jpg|jpeg|webp)$/i);
  return m ? `.${m[1].toLowerCase()}` : ".png";
}

function withTimeout(promise, ms, label) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`Timeout after ${ms}ms: ${label}`)), ms)
    ),
  ]);
}

async function downloadImage(url, fallbackUrl, outBase) {
  const candidates = fallbackUrl && fallbackUrl !== url ? [url, url, fallbackUrl] : [url];
  let lastErr = null;
  for (const target of candidates) {
    try {
      const res = await fetch(target, {
        signal: AbortSignal.timeout(45000),
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
      });
      if (!res.ok) {
        lastErr = new Error(`HTTP ${res.status} for ${target}`);
        continue;
      }
      const buf = Buffer.from(await res.arrayBuffer());
      const ext = extFromUrlOrType(target, res.headers.get("content-type") || "");
      const outPath = `${outBase}${ext}`;
      fs.writeFileSync(outPath, buf);
      let meta = { width: null, height: null };
      try {
        const info = await sharp(buf).metadata();
        meta = { width: info.width || null, height: info.height || null };
      } catch {
        // leave null
      }
      return {
        file: path.relative(process.cwd(), outPath).replace(/\\/g, "/"),
        url: target,
        bytes: buf.length,
        ...meta,
      };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error(`Failed to download ${url}`);
}

const manifest = [];

for (const app of apps) {
  const appStoreLink = app.links.find((l) => l.kind === "app")?.url || null;
  const playLink = app.links.find((l) => l.kind === "play")?.url || null;
  const appStoreParsed = appStoreLink ? parseAppStoreLink(appStoreLink) : null;
  const playId = playLink ? parsePlayId(playLink) : null;

  const entry = {
    slug: app.slug,
    title: app.title,
    deviceType: app.deviceType || "phone",
    source: null,
    lookupUrl: null,
    playId,
    candidates: [],
    error: null,
  };

  if (!appStoreParsed && !playId) {
    entry.source = "none";
    entry.error = "No public store listing";
    manifest.push(entry);
    console.log(`[SKIP] ${app.title}: no public App Store or Google Play listing`);
    continue;
  }

  const appDir = path.join(TMP_DIR, app.slug);
  fs.rmSync(appDir, { recursive: true, force: true });
  fs.mkdirSync(appDir, { recursive: true });

  let rawUrls = [];

  // 1. App Store first
  if (appStoreParsed) {
    const lookupUrl = `https://itunes.apple.com/lookup?id=${appStoreParsed.id}&country=${appStoreParsed.country}`;
    entry.lookupUrl = lookupUrl;
    try {
      const res = await fetch(lookupUrl, { signal: AbortSignal.timeout(12000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const item = json.results?.[0];
      const list =
        app.deviceType === "tablet" && item?.ipadScreenshotUrls?.length
          ? item.ipadScreenshotUrls
          : item?.screenshotUrls || [];
      if (list.length > 0) {
        entry.source = `app-store (${appStoreParsed.country})`;
        rawUrls = list.map((u) => ({
          url: upgradeAppleUrl(u),
          fallback: u,
        }));
      } else {
        console.log(`[INFO] ${app.title}: Apple returned 0 screenshots (${lookupUrl})`);
      }
    } catch (err) {
      console.log(`[WARN] ${app.title}: Apple lookup failed (${err.message})`);
      entry.error = `Apple lookup: ${err.message}`;
    }
  }

  // 2. Google Play fallback (or primary if no App Store link)
  if (rawUrls.length === 0 && playId) {
    try {
      const info = await withTimeout(
        gplay.app({ appId: playId }),
        15000,
        `gplay ${playId}`
      );
      const list = info?.screenshots || [];
      if (list.length > 0) {
        entry.source = `google-play (${playId})`;
        entry.error = null;
        rawUrls = list.map((u) => ({
          url: upgradePlayUrl(u),
          fallback: u,
        }));
      } else {
        entry.error = `Play returned 0 screenshots for ${playId}`;
        console.log(`[WARN] ${app.title}: ${entry.error}`);
      }
    } catch (err) {
      entry.error = `Play lookup (${playId}): ${err.message}`;
      console.log(`[WARN] ${app.title}: ${entry.error}`);
    }
  }

  if (rawUrls.length > 0) {
    const results = await Promise.allSettled(
      rawUrls.map((r, i) => {
        const num = String(i + 1).padStart(2, "0");
        return downloadImage(r.url, r.fallback, path.join(appDir, num));
      })
    );
    results.forEach((res, i) => {
      if (res.status === "fulfilled") {
        entry.candidates.push(res.value);
      } else {
        console.log(`[ERR]  ${app.title} #${i + 1}: ${res.reason?.message}`);
      }
    });
  }

  console.log(
    `[DONE] ${app.title}: ${entry.candidates.length}/${rawUrls.length} candidates from ${entry.source || "none"}${
      entry.error ? ` (${entry.error})` : ""
    }`
  );
  manifest.push(entry);
}

fs.writeFileSync(
  path.join(TMP_DIR, "manifest.json"),
  JSON.stringify(manifest, null, 2)
);
console.log(`\nSaved manifest to tmp/screens/manifest.json`);
