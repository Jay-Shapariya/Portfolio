import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const IMAGE_DIR = path.join(ROOT, "public", "image");
const OG_OUTPUT = path.join(ROOT, "public", "og-image.jpg");

const BANNER_MAP = [
  { src: "EatBinary Go.png", out: "eatbinary-go.webp" },
  { src: "EatBinary Hub.png", out: "eatbinary-hub.webp" },
  { src: "EatBinary Signage.png", out: "eatbinary-signage.webp" },
  { src: "Suraksha Setu.png", out: "suraksha-setu.webp" },
  { src: "smartcard.png", out: "smart-card.webp" },
  { src: "unapp.png", out: "unapp.webp" },
  { src: "OpsBinary.png", out: "opsbinary.webp" },
  { src: "eatathome.png", out: "eat-at-home.webp" },
  { src: "eathost.png", out: "eat-at-home-host.webp" },
  { src: "hudlr.png", out: "hudlr.webp" },
  { src: "wetrain.png", out: "wetrain-ae.webp" },
  { src: "HRMS.png", out: "hrms.webp" },
  { src: "Sampark Setu.png", out: "sampark-setu.webp" },
  { src: "infix.png", out: "infix.webp" },
  { src: "healthapp.png", out: "healthoholic-app.webp" },
  { src: "healthfigma.png", out: "healthoholic-figma.webp" },
];

const DELETE_FILES = [
  ...BANNER_MAP.map((item) => item.src),
  "profile.heic",
  "1.png",
  "2.png",
  "3.png",
  "4.png",
  "5.png",
  "6.png",
  "7.png",
  "8.png",
  "ecommerce.png",
  "inga.png",
  "laptop.jpg",
  "manT.png",
  "seller.jpeg",
  "suno-ai-logo.png",
  "to do.jpeg",
  "yoga.jpeg",
];

const formatMB = (bytes) => `${(bytes / 1024 / 1024).toFixed(2)} MB`;
const formatKB = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;

async function exists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function optimizeBanners() {
  let totalIn = 0;
  let totalOut = 0;

  for (const { src, out } of BANNER_MAP) {
    const srcPath = path.join(IMAGE_DIR, src);
    const outPath = path.join(IMAGE_DIR, out);

    if (!(await exists(srcPath))) {
      if (await exists(outPath)) {
        const stat = await fs.stat(outPath);
        totalOut += stat.size;
        console.log(`skip  ${out} (source already removed, ${formatKB(stat.size)})`);
      } else {
        console.warn(`miss  ${src}`);
      }
      continue;
    }

    const inStat = await fs.stat(srcPath);
    totalIn += inStat.size;

    const info = await sharp(srcPath)
      .resize({ width: 1280, withoutEnlargement: true })
      .webp({ quality: 80, effort: 5 })
      .toFile(outPath);

    totalOut += info.size;
    console.log(
      `webp  ${src} (${formatMB(inStat.size)}) -> ${out} (${info.width}x${info.height}, ${formatKB(info.size)})`
    );
  }

  console.log(`Total banners: ${formatMB(totalIn)} -> ${formatMB(totalOut)}`);
}

async function buildOgImage() {
  const portraitPath = path.join(IMAGE_DIR, "jay.jpeg");
  if (!(await exists(portraitPath))) {
    console.warn("miss  jay.jpeg — skipping OG image generation");
    return;
  }

  const portraitSize = 360;
  const roundedMask = Buffer.from(
    `<svg width="${portraitSize}" height="${portraitSize}" viewBox="0 0 ${portraitSize} ${portraitSize}">
      <rect width="${portraitSize}" height="${portraitSize}" rx="36" ry="36" fill="#fff"/>
    </svg>`
  );

  const portraitMeta = await sharp(portraitPath).metadata();
  const cropSide = Math.round(portraitMeta.width * 0.56);
  const cropLeft = Math.round((portraitMeta.width - cropSide) * 0.5);
  const cropTop = Math.round(portraitMeta.height * 0.2);

  const portraitBuf = await sharp(portraitPath)
    .extract({
      left: Math.max(0, cropLeft),
      top: Math.max(0, cropTop),
      width: Math.min(cropSide, portraitMeta.width - Math.max(0, cropLeft)),
      height: Math.min(cropSide, portraitMeta.height - Math.max(0, cropTop)),
    })
    .resize(portraitSize, portraitSize, { fit: "cover" })
    .composite([{ input: roundedMask, blend: "dest-in" }])
    .png()
    .toBuffer();

  const overlaySvg = Buffer.from(`
    <svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="studioGlow" cx="76%" cy="55%" r="48%">
          <stop offset="0%" stop-color="#4A5BFF" stop-opacity="0.55" />
          <stop offset="100%" stop-color="#2436E8" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width="1200" height="630" fill="#2436E8"/>
      <rect width="1200" height="630" fill="url(#studioGlow)"/>

      <!-- Layered frame motif representing the exploded app -->
      <rect x="744" y="102" width="388" height="388" rx="44" fill="none" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="2"/>
      <rect x="760" y="118" width="388" height="388" rx="44" fill="none" stroke="#FF3D7F" stroke-opacity="0.65" stroke-width="2"/>

      <g font-family="Segoe UI, Helvetica Neue, Arial, sans-serif">
        <text x="84" y="236" fill="#FFFFFF" font-size="94" font-weight="700" letter-spacing="-2">Jay</text>
        <text x="84" y="330" fill="#FFFFFF" font-size="94" font-weight="700" letter-spacing="-2">Shapariya</text>
        <text x="84" y="408" fill="#EEF1F8" font-size="30" font-weight="400">Mobile app developer in Ahmedabad</text>
        <text x="84" y="458" fill="#C9D2FF" font-size="22" font-weight="400">Flutter · React Native · Kotlin · Java</text>
        <rect x="84" y="514" width="212" height="44" rx="22" fill="#0C1030" fill-opacity="0.34"/>
        <text x="190" y="543" fill="#FFFFFF" font-size="18" font-weight="600" text-anchor="middle">Take it apart</text>
      </g>
    </svg>
  `);

  const info = await sharp(overlaySvg)
    .composite([{ input: portraitBuf, left: 774, top: 132 }])
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(OG_OUTPUT);

  console.log(`og    public/og-image.jpg (${info.width}x${info.height}, ${formatKB(info.size)})`);
}

async function cleanup() {
  let removed = 0;
  for (const name of DELETE_FILES) {
    const filePath = path.join(IMAGE_DIR, name);
    if (await exists(filePath)) {
      await fs.unlink(filePath);
      removed += 1;
    }
  }
  console.log(`clean removed ${removed} unused source files from public/image/`);
}

await optimizeBanners();
await buildOgImage();

if (process.argv.includes("--clean")) {
  await cleanup();
}
