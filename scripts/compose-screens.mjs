import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const MANIFEST = JSON.parse(fs.readFileSync("tmp/screens/manifest.json", "utf8"));
const OUT_ROOT = path.resolve("public/screens");
fs.rmSync(OUT_ROOT, { recursive: true, force: true });
fs.mkdirSync(OUT_ROOT, { recursive: true });

const DEVICE_SIZES = {
  phone: { width: 1080, height: 2360 },
  tablet: { width: 1600, height: 1007 },
  tabletPortrait: { width: 1007, height: 1600 },
  tv: { width: 1920, height: 1064 },
};

// Up to 3 verified real, PII-free store screenshots per featured showcase app (1 for All-apps-only entries).
// Rejected: Eat at Home 05.jpg (phone number), EatBinary Hub 11.png (phone number),
// Smart Card 06.jpg (phone/email) and login/setup screens, UnApp/Infix/HealthoHolic (no public listing).
const SURAKSHA_CROP = { left: 162, top: 550, width: 936, height: 1930 };
const EAT_HOME_CROP = { left: 358, top: 1058, width: 554, height: 1140 };
const EAT_HOST_CROP = { left: 320, top: 1035, width: 648, height: 1177 };
const WETRAIN_CROP = { left: 282, top: 668, width: 680, height: 1357 };
const HRMS_CROP = { left: 162, top: 668, width: 939, height: 1869 };
const SAMPARK_CROP = { left: 0, top: 54, width: 720, height: 1192 };

const SELECTIONS = [
  {
    slug: "eatbinary-go",
    title: "EatBinary Go",
    device: "phone",
    items: [
      { file: "tmp/screens/eatbinary-go/03.jpg" },
      { file: "tmp/screens/eatbinary-go/05.jpg" },
      { file: "tmp/screens/eatbinary-go/06.jpg" },
    ],
  },
  {
    slug: "eatbinary-hub",
    title: "EatBinary Hub",
    device: "tablet",
    items: [
      { file: "tmp/screens/eatbinary-hub/15.png" },
      { file: "tmp/screens/eatbinary-hub/12.png" },
      { file: "tmp/screens/eatbinary-hub/10.png" },
    ],
  },
  {
    slug: "eatbinary-signage",
    title: "EatBinary Signage",
    device: "tv",
    items: [
      { file: "tmp/screens/eatbinary-signage/03.png" },
      { file: "tmp/screens/eatbinary-signage/04.png" },
      { file: "tmp/screens/eatbinary-signage/05.png" },
    ],
  },
  {
    slug: "suraksha-setu",
    title: "Suraksha Setu",
    device: "phone",
    items: [
      { file: "tmp/screens/suraksha-setu/01.jpg", crop: SURAKSHA_CROP },
      { file: "tmp/screens/suraksha-setu/07.jpg", crop: SURAKSHA_CROP },
      { file: "tmp/screens/suraksha-setu/08.jpg", crop: SURAKSHA_CROP },
    ],
  },
  {
    slug: "smart-card",
    title: "360 Smart Business Card",
    device: "phone",
    items: [{ file: "tmp/screens/smart-card/05.jpg" }],
  },
  {
    slug: "wetrain-ae",
    title: "WeTrain AE",
    device: "phone",
    items: [
      { file: "tmp/screens/wetrain-ae/09.jpg", crop: WETRAIN_CROP },
      { file: "tmp/screens/wetrain-ae/05.jpg", crop: WETRAIN_CROP },
      { file: "tmp/screens/wetrain-ae/10.jpg", crop: WETRAIN_CROP },
    ],
  },
  {
    slug: "opsbinary",
    title: "OpsBinary",
    device: "phone",
    items: [
      { file: "tmp/screens/opsbinary/03.jpg" },
      { file: "tmp/screens/opsbinary/05.jpg" },
      { file: "tmp/screens/opsbinary/09.jpg" },
    ],
  },
  {
    slug: "eat-at-home",
    title: "Eat at Home",
    device: "phone",
    items: [
      { file: "tmp/screens/eat-at-home/03.jpg", crop: EAT_HOME_CROP },
      { file: "tmp/screens/eat-at-home/04.jpg", crop: EAT_HOME_CROP },
    ],
  },
  {
    slug: "eat-at-home-host",
    title: "Eat at Home Host",
    device: "phone",
    items: [
      { file: "tmp/screens/eat-at-home-host/07.jpg", crop: EAT_HOST_CROP },
      { file: "tmp/screens/eat-at-home-host/04.jpg", crop: EAT_HOST_CROP },
      { file: "tmp/screens/eat-at-home-host/08.jpg", crop: EAT_HOST_CROP },
    ],
  },
  {
    slug: "hudlr",
    title: "Hudlr",
    device: "phone",
    items: [{ file: "tmp/screens/hudlr/06.png" }],
  },
  {
    slug: "hrms",
    title: "HRMS",
    device: "phone",
    items: [{ file: "tmp/screens/hrms/02.jpg", crop: HRMS_CROP }],
  },
  {
    slug: "sampark-setu",
    title: "Sampark Setu",
    device: "phone",
    items: [{ file: "tmp/screens/sampark-setu/04.png", crop: SAMPARK_CROP }],
  },
];

function relLuminance({ r, g, b }) {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

async function sampleRowColor(buf, rowFromTop = true) {
  const { data, info } = await sharp(buf).raw().toBuffer({ resolveWithObject: true });
  const y = rowFromTop ? Math.min(2, info.height - 1) : Math.max(0, info.height - 3);
  const samples = [];
  const step = Math.max(1, Math.floor(info.width / 24));
  for (let x = Math.floor(info.width * 0.08); x < info.width * 0.92; x += step) {
    const i = (y * info.width + x) * info.channels;
    samples.push([data[i], data[i + 1], data[i + 2]]);
  }
  const med = (idx) => {
    const arr = samples.map((s) => s[idx]).sort((a, b) => a - b);
    return arr[Math.floor(arr.length / 2)];
  };
  return { r: med(0), g: med(1), b: med(2), alpha: 1 };
}

function rgbCss(c) {
  return `rgb(${c.r},${c.g},${c.b})`;
}

function createStatusBandSvg(width, height, bgColor) {
  const fg = relLuminance(bgColor) > 140 ? "#0C1030" : "#FFFFFF";
  return Buffer.from(`<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${width}" height="${height}" fill="${rgbCss(bgColor)}" />
    <text x="94" y="88" fill="${fg}" font-family="system-ui, -apple-system, sans-serif" font-size="42" font-weight="700" letter-spacing="-0.5">9:41</text>
    <g transform="translate(836, 56)" fill="${fg}">
      <rect x="0" y="18" width="9" height="14" rx="2" />
      <rect x="14" y="12" width="9" height="20" rx="2" />
      <rect x="28" y="6" width="9" height="26" rx="2" />
      <rect x="42" y="0" width="9" height="32" rx="2" />
    </g>
    <g transform="translate(904, 57)" fill="none" stroke="${fg}" stroke-width="4.2" stroke-linecap="round">
      <path d="M2 12 C12 2, 28 2, 38 12" />
      <path d="M8 20 C14 14, 26 14, 32 20" />
      <circle cx="20" cy="27" r="3.2" fill="${fg}" stroke="none" />
    </g>
    <g transform="translate(960, 58)">
      <rect x="0" y="0" width="58" height="30" rx="7" fill="none" stroke="${fg}" stroke-width="3.5" opacity="0.55" />
      <rect x="5" y="5" width="44" height="20" rx="4" fill="${fg}" />
      <rect x="61" y="9" width="5" height="12" rx="2" fill="${fg}" opacity="0.55" />
    </g>
  </svg>`);
}

function createHomeBandSvg(width, height, bgColor) {
  const fg = relLuminance(bgColor) > 140 ? "#0C1030" : "#FFFFFF";
  const opacity = relLuminance(bgColor) > 140 ? "0.78" : "0.72";
  return Buffer.from(`<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${width}" height="${height}" fill="${rgbCss(bgColor)}" />
    <rect x="${Math.round((width - 360) / 2)}" y="${Math.round((height - 13) / 2) + 4}" width="360" height="13" rx="6.5" fill="${fg}" opacity="${opacity}" />
  </svg>`);
}

function findSourceUrl(slug, file) {
  const entry = MANIFEST.find((m) => m.slug === slug);
  if (!entry) return { source: "unknown", url: null };
  const base = path.basename(file);
  const cand = entry.candidates.find((c) => path.basename(c.file) === base);
  return {
    source: entry.source,
    url: cand?.url || null,
  };
}

const screensJson = {};
const contactEntries = [];

for (const sel of SELECTIONS) {
  const outDir = path.join(OUT_ROOT, sel.slug);
  fs.mkdirSync(outDir, { recursive: true });
  const publicPaths = [];
  const sourceUrls = [];
  const originFiles = [];
  let resolvedDeviceKey = sel.device;
  let resolvedSource = "unknown";
  let outW = 0;
  let outH = 0;

  for (let i = 0; i < sel.items.length; i += 1) {
    const item = sel.items[i];
    const num = String(i + 1).padStart(2, "0");
    const outPath = path.join(outDir, `${num}.webp`);

    const srcMeta = await sharp(item.file).metadata();
    const srcRatio = srcMeta.width / srcMeta.height;
    let targetKey = sel.device;
    if (sel.device === "tablet" && srcMeta.height > srcMeta.width) {
      targetKey = "tabletPortrait";
    }
    const target = DEVICE_SIZES[targetKey];
    resolvedDeviceKey = targetKey;

    if (sel.device === "phone") {
      const canRawIphone =
        !item.crop && srcRatio >= 0.445 && srcRatio <= 0.47;

      if (canRawIphone) {
        const resizedBuf = await sharp(item.file)
          .resize(target.width, null, { kernel: sharp.kernel.lanczos3 })
          .png()
          .toBuffer();
        const rMeta = await sharp(resizedBuf).metadata();
        const diffPct = Math.abs(rMeta.height - target.height) / target.height;
        if (diffPct > 0.03) {
          throw new Error(`${sel.slug}/${num}: iPhone aspect delta ${(diffPct * 100).toFixed(2)}% > 3%`);
        }

        if (rMeta.height > target.height) {
          await sharp(resizedBuf)
            .extract({ left: 0, top: 0, width: target.width, height: target.height })
            .webp({ quality: 85 })
            .toFile(outPath);
        } else if (rMeta.height < target.height) {
          const botColor = await sampleRowColor(resizedBuf, false);
          await sharp(resizedBuf)
            .extend({
              top: 0,
              left: 0,
              right: 0,
              bottom: target.height - rMeta.height,
              background: botColor,
            })
            .webp({ quality: 85 })
            .toFile(outPath);
        } else {
          await sharp(resizedBuf).webp({ quality: 85 }).toFile(outPath);
        }
      } else {
        const STATUS_H = 140;
        const HOME_H = 70;
        const CONTENT_H = target.height - STATUS_H - HOME_H;

        const croppedBuf = item.crop
          ? await sharp(item.file).extract(item.crop).png().toBuffer()
          : await sharp(item.file).png().toBuffer();

        const fitWBuf = await sharp(croppedBuf)
          .resize(target.width, null, { kernel: sharp.kernel.lanczos3 })
          .png()
          .toBuffer();
        const fMeta = await sharp(fitWBuf).metadata();
        const topColor = await sampleRowColor(fitWBuf, true);
        const botColor = await sampleRowColor(fitWBuf, false);

        let midBuf = fitWBuf;
        if (fMeta.height > CONTENT_H) {
          midBuf = await sharp(fitWBuf)
            .extract({ left: 0, top: 0, width: target.width, height: CONTENT_H })
            .png()
            .toBuffer();
        } else if (fMeta.height < CONTENT_H) {
          midBuf = await sharp(fitWBuf)
            .extend({
              top: 0,
              left: 0,
              right: 0,
              bottom: CONTENT_H - fMeta.height,
              background: botColor,
            })
            .png()
            .toBuffer();
        }

        await sharp({
          create: {
            width: target.width,
            height: target.height,
            channels: 4,
            background: topColor,
          },
        })
          .composite([
            { input: createStatusBandSvg(target.width, STATUS_H, topColor), left: 0, top: 0 },
            { input: midBuf, left: 0, top: STATUS_H },
            { input: createHomeBandSvg(target.width, HOME_H, botColor), left: 0, top: STATUS_H + CONTENT_H },
          ])
          .webp({ quality: 85 })
          .toFile(outPath);
      }
    } else {
      const rawBuf = await sharp(item.file).png().toBuffer();
      const edgeColor = await sampleRowColor(rawBuf, true);
      await sharp(rawBuf)
        .resize(target.width, target.height, {
          fit: "contain",
          background: edgeColor,
          kernel: sharp.kernel.lanczos3,
        })
        .webp({ quality: 85 })
        .toFile(outPath);
    }

    const outMeta = await sharp(outPath).metadata();
    if (outMeta.width !== target.width || outMeta.height !== target.height) {
      throw new Error(
        `SIZE MISMATCH ${sel.slug}/${num}: expected ${target.width}x${target.height}, got ${outMeta.width}x${outMeta.height}`
      );
    }
    outW = outMeta.width;
    outH = outMeta.height;

    const srcInfo = findSourceUrl(sel.slug, item.file);
    resolvedSource = srcInfo.source;
    sourceUrls.push(srcInfo.url);
    originFiles.push(path.basename(item.file));
    publicPaths.push(`/screens/${sel.slug}/${num}.webp`);

    contactEntries.push({
      title: `${sel.title} #${num}`,
      deviceType: targetKey,
      width: outW,
      height: outH,
      file: outPath,
    });
    console.log(`[OK] ${sel.slug}/${num}.webp (${targetKey} ${outW}x${outH}) <- ${path.basename(item.file)}`);
  }

  screensJson[sel.slug] = {
    screens: publicPaths,
    deviceType: resolvedDeviceKey,
    width: outW,
    height: outH,
    source: resolvedSource,
    sourceUrls,
    originFiles,
  };
}

fs.writeFileSync(
  path.resolve("src/data/screens.json"),
  JSON.stringify(screensJson, null, 2) + "\n"
);

// Build tmp/contact-sheet.png showing ALL final composed screens
const cols = 6;
const rows = Math.ceil(contactEntries.length / cols);
const cellW = 280;
const cellH = 490;
const pad = 16;
const composites = [];

for (let i = 0; i < contactEntries.length; i += 1) {
  const e = contactEntries[i];
  const col = i % cols;
  const row = Math.floor(i / cols);
  const thumb = await sharp(e.file)
    .resize(cellW - 16, cellH - 64, {
      fit: "contain",
      background: { r: 22, g: 26, b: 48, alpha: 1 },
    })
    .toBuffer();
  const x = pad + col * (cellW + pad);
  const y = pad + row * (cellH + pad);
  const cardBg = Buffer.from(
    `<svg width="${cellW}" height="${cellH}"><rect width="${cellW}" height="${cellH}" rx="12" fill="#161a30" stroke="#303868" stroke-width="2"/><text x="12" y="${cellH - 32}" fill="#FFFFFF" font-family="sans-serif" font-size="14" font-weight="bold">${e.title}</text><text x="12" y="${cellH - 12}" fill="#9AA4D6" font-family="sans-serif" font-size="12">${e.deviceType} · ${e.width}×${e.height}</text></svg>`
  );
  composites.push({ input: cardBg, left: x, top: y });
  composites.push({ input: thumb, left: x + 8, top: y + 8 });
}

await sharp({
  create: {
    width: pad + cols * (cellW + pad),
    height: pad + rows * (cellH + pad),
    channels: 4,
    background: { r: 10, g: 13, b: 32, alpha: 1 },
  },
})
  .composite(composites)
  .png()
  .toFile("tmp/contact-sheet.png");

console.log(`\nWrote src/data/screens.json (${contactEntries.length} screens across ${SELECTIONS.length} apps) and tmp/contact-sheet.png`);
