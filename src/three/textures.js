import * as THREE from "three";
import { getExperience } from "../utils/experience.js";

const DISPLAY_FONT =
  '"Bricolage Grotesque Variable", "Bricolage Grotesque", system-ui, sans-serif';
const BODY_FONT =
  '"Instrument Sans Variable", "Instrument Sans", system-ui, sans-serif';
const MONO_FONT =
  '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace';

const W = 640;
const H = 1344;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function makeCanvas(w = W, h = H) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

function toTexture(canvas) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function drawBackground(ctx, w, h) {
  ctx.clearRect(0, 0, w, h);

  // Rich cobalt-obsidian studio backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#101C7E");
  bg.addColorStop(0.55, "#192AD4");
  bg.addColorStop(1, "#0B1142");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Precision blueprint grid
  ctx.strokeStyle = "rgba(255, 255, 255, 0.075)";
  ctx.lineWidth = 1.5;
  const step = 64;
  for (let x = step; x < w; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = step; y < h; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Luminous radial studio halo
  const halo = ctx.createRadialGradient(w * 0.5, h * 0.42, 30, w * 0.5, h * 0.42, 460);
  halo.addColorStop(0, "rgba(0, 229, 255, 0.24)");
  halo.addColorStop(0.5, "rgba(74, 91, 255, 0.16)");
  halo.addColorStop(1, "rgba(11, 17, 66, 0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  // Crisp status bar
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.font = `600 26px ${BODY_FONT}`;
  ctx.fillText("9:41", 52, 74);

  // Signal bars + battery pill on top right
  ctx.fillStyle = "rgba(255,255,255,0.88)";
  for (let i = 0; i < 4; i += 1) {
    const bh = 8 + i * 5;
    roundRect(ctx, w - 146 + i * 11, 74 - bh, 7, bh, 2);
    ctx.fill();
  }
  roundRect(ctx, w - 92, 54, 42, 22, 6);
  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  roundRect(ctx, w - 87, 59, 28, 12, 3);
  ctx.fillStyle = "#3DDC84";
  ctx.fill();

  // Bottom home gesture bar
  roundRect(ctx, w / 2 - 102, h - 46, 204, 11, 6);
  ctx.fillStyle = "rgba(255,255,255,0.62)";
  ctx.fill();
}

function drawAppBar(ctx, w, h) {
  ctx.clearRect(0, 0, w, h);
  roundRect(ctx, 34, 134, w - 68, 116, 30);
  ctx.fillStyle = "rgba(8, 12, 36, 0.94)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = `700 38px ${DISPLAY_FONT}`;
  ctx.fillText("Jay Shapariya", 72, 204);

  // Live green availability pill
  roundRect(ctx, w - 178, 168, 108, 48, 24);
  ctx.fillStyle = "rgba(61, 220, 132, 0.16)";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(w - 150, 192, 8, 0, Math.PI * 2);
  ctx.fillStyle = "#3DDC84";
  ctx.fill();
  ctx.fillStyle = "#3DDC84";
  ctx.font = `600 22px ${MONO_FONT}`;
  ctx.fillText("LIVE", w - 134, 200);
}

function drawProfile(ctx, w, h, portraitImg) {
  ctx.clearRect(0, 0, w, h);

  // Soft depth drop shadow
  ctx.save();
  ctx.shadowColor = "rgba(5, 8, 22, 0.45)";
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 12;
  roundRect(ctx, 34, 286, w - 68, 266, 38);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.restore();

  // Thin cobalt border ring on card
  roundRect(ctx, 34, 286, w - 68, 266, 38);
  ctx.strokeStyle = "rgba(36, 54, 232, 0.14)";
  ctx.lineWidth = 3;
  ctx.stroke();

  const cx = 152;
  const cy = 418;
  const r = 82;

  // Cobalt ring halo
  ctx.beginPath();
  ctx.arc(cx, cy, r + 7, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(36, 54, 232, 0.15)";
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  if (portraitImg && portraitImg.complete && portraitImg.naturalWidth > 0) {
    ctx.drawImage(portraitImg, cx - r, cy - r, r * 2, r * 2);
  } else {
    ctx.fillStyle = "#2436E8";
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 56px ${DISPLAY_FONT}`;
    ctx.textAlign = "center";
    ctx.fillText("JS", cx, cy + 20);
    ctx.textAlign = "start";
  }
  ctx.restore();

  ctx.fillStyle = "#080D24";
  ctx.font = `700 40px ${DISPLAY_FONT}`;
  ctx.fillText("Jay Shapariya", 260, 388);

  ctx.fillStyle = "#3B436E";
  ctx.font = `500 25px ${BODY_FONT}`;
  ctx.fillText("Mobile App Developer", 260, 428);

  // Two crisp metadata chips
  roundRect(ctx, 260, 456, 134, 48, 16);
  ctx.fillStyle = "#EEF1FF";
  ctx.fill();
  ctx.fillStyle = "#2436E8";
  ctx.font = `700 22px ${MONO_FONT}`;
  ctx.fillText(`${getExperience().label} YRS`, 282, 488);

  roundRect(ctx, 408, 456, 164, 48, 16);
  ctx.fillStyle = "#080D24";
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `600 21px ${BODY_FONT}`;
  ctx.fillText("Ahmedabad", 430, 488);
}

function drawList(ctx, w, h) {
  ctx.clearRect(0, 0, w, h);
  const items = [
    { name: "Flutter", sub: "Phone · Tablet · Android TV", color: "#3B82F6", badge: "DART" },
    { name: "React Native", sub: "Cross-platform iOS & Android", color: "#00E5FF", badge: "JS" },
    { name: "Native Android", sub: "Kotlin · Java · Telecom APIs", color: "#3DDC84", badge: "SDK" },
  ];

  items.forEach((item, i) => {
    const y = 598 + i * 156;
    ctx.save();
    ctx.shadowColor = "rgba(5, 8, 22, 0.32)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    roundRect(ctx, 34, y, w - 68, 130, 30);
    ctx.fillStyle = "#F2F4FC";
    ctx.fill();
    ctx.restore();

    // Accent bar on left edge
    roundRect(ctx, 56, y + 32, 12, 66, 6);
    ctx.fillStyle = item.color;
    ctx.fill();

    ctx.fillStyle = "#080D24";
    ctx.font = `700 34px ${DISPLAY_FONT}`;
    ctx.fillText(item.name, 90, y + 58);

    ctx.fillStyle = "#4A527A";
    ctx.font = `500 23px ${BODY_FONT}`;
    ctx.fillText(item.sub, 90, y + 96);

    roundRect(ctx, w - 148, y + 40, 88, 48, 16);
    ctx.fillStyle = "rgba(12, 16, 48, 0.08)";
    ctx.fill();
    ctx.fillStyle = "#0C1030";
    ctx.font = `700 19px ${MONO_FONT}`;
    ctx.textAlign = "center";
    ctx.fillText(item.badge, w - 104, y + 71);
    ctx.textAlign = "start";
  });
}

function drawButton(ctx, w, h) {
  ctx.clearRect(0, 0, w, h);
  const bw = 276;
  const bh = 98;
  const bx = w - bw - 38;
  const by = h - bh - 92;

  ctx.save();
  ctx.shadowColor = "rgba(255, 61, 127, 0.55)";
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 10;
  const grad = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
  grad.addColorStop(0, "#FF3D7F");
  grad.addColorStop(1, "#7C3AED");
  roundRect(ctx, bx, by, bw, bh, 30);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();

  roundRect(ctx, bx, by, bw, bh, 30);
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = `700 34px ${DISPLAY_FONT}`;
  ctx.textAlign = "center";
  ctx.fillText("Hire me  →", bx + bw / 2, by + 61);
  ctx.textAlign = "start";
}

export function createHeroLayerTextures(portraitImg = null) {
  const entries = [
    ["background", drawBackground],
    ["appbar", drawAppBar],
    ["profile", drawProfile],
    ["list", drawList],
    ["button", drawButton],
  ];

  const canvases = {};
  const textures = {};

  for (const [id, drawFn] of entries) {
    const canvas = makeCanvas(W, H);
    const ctx = canvas.getContext("2d");
    drawFn(ctx, W, H, portraitImg);
    canvases[id] = { canvas, ctx, drawFn };
    textures[id] = toTexture(canvas);
  }

  return {
    textures,
    redraw(nextPortrait = portraitImg) {
      for (const [id, entry] of Object.entries(canvases)) {
        entry.drawFn(entry.ctx, W, H, nextPortrait);
        textures[id].needsUpdate = true;
      }
    },
    dispose() {
      Object.values(textures).forEach((tex) => tex.dispose());
    },
  };
}

export function createContactScreenTexture(draft = {}, avatarImg = null) {
  const canvas = makeCanvas(W, H);
  const ctx = canvas.getContext("2d");

  const draw = (state = {}) => {
    const w = W;
    const h = H;
    ctx.clearRect(0, 0, w, h);

    // Light porcelain chat backdrop
    ctx.fillStyle = "#F2F4FA";
    ctx.fillRect(0, 0, w, h);

    // Top chat appbar
    const barGrad = ctx.createLinearGradient(0, 0, w, 210);
    barGrad.addColorStop(0, "#080D24");
    barGrad.addColorStop(1, "#14205B");
    ctx.fillStyle = barGrad;
    ctx.fillRect(0, 0, w, 210);

    // Avatar inside chat header
    const ax = 76;
    const ay = 132;
    const ar = 38;
    ctx.save();
    ctx.beginPath();
    ctx.arc(ax, ay, ar, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    if (avatarImg && avatarImg.complete && avatarImg.naturalWidth > 0) {
      ctx.drawImage(avatarImg, ax - ar, ay - ar, ar * 2, ar * 2);
    } else {
      ctx.fillStyle = "#2436E8";
      ctx.fillRect(ax - ar, ay - ar, ar * 2, ar * 2);
    }
    ctx.restore();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 34px ${DISPLAY_FONT}`;
    ctx.fillText("Jay Shapariya", 132, 128);

    ctx.fillStyle = "#3DDC84";
    ctx.font = `500 22px ${BODY_FONT}`;
    ctx.fillText("● Replies directly by email", 132, 162);

    // Incoming welcome bubble
    ctx.save();
    ctx.shadowColor = "rgba(8, 13, 36, 0.08)";
    ctx.shadowBlur = 16;
    roundRect(ctx, 34, 258, 492, 156, 30);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "#080D24";
    ctx.font = `500 26px ${BODY_FONT}`;
    ctx.fillText("Hey! Tell me about your mobile", 64, 322);
    ctx.fillText("app, product idea, or open role.", 64, 362);

    // User message bubble
    const msg = (state.message || "").trim();
    const subject = (state.subject || "").trim();
    if (msg || subject) {
      const text = msg || "...";
      const lines = [];
      const words = text.split(/\s+/);
      let current = "";
      for (const word of words) {
        const test = current ? `${current} ${word}` : word;
        if (test.length > 26 && current) {
          lines.push(current);
          current = word;
          if (lines.length === 9) break;
        } else {
          current = test;
        }
      }
      if (current && lines.length < 10) lines.push(current);

      const bubbleH = 66 + (subject ? 44 : 0) + lines.length * 38;
      const by = 454;
      const msgGrad = ctx.createLinearGradient(86, by, w - 34, by + bubbleH);
      msgGrad.addColorStop(0, "#2436E8");
      msgGrad.addColorStop(1, "#4F46E5");
      roundRect(ctx, 86, by, w - 120, bubbleH, 30);
      ctx.fillStyle = msgGrad;
      ctx.fill();

      let ty = by + 50;
      if (subject) {
        ctx.fillStyle = "rgba(255,255,255,0.82)";
        ctx.font = `700 23px ${BODY_FONT}`;
        ctx.fillText(subject.slice(0, 28), 118, ty);
        ty += 42;
      }

      ctx.fillStyle = "#FFFFFF";
      ctx.font = `500 26px ${BODY_FONT}`;
      lines.forEach((line) => {
        ctx.fillText(line, 118, ty);
        ty += 38;
      });
    } else {
      // Subtle animated-look placeholder bubble prompt
      roundRect(ctx, 290, 456, 316, 86, 26);
      ctx.fillStyle = "rgba(36, 54, 232, 0.1)";
      ctx.fill();
      ctx.fillStyle = "#2436E8";
      ctx.font = `600 23px ${BODY_FONT}`;
      ctx.fillText("Your draft appears here…", 322, 507);
    }

    // Success notification banner drops down from top bezel on submit success
    if (state.status === "success") {
      const drop = Math.max(0, Math.min(1, state.dropProgress ?? 1));
      const eased = 1 - Math.pow(1 - drop, 3);
      const ny = -160 + eased * 396;
      ctx.save();
      ctx.shadowColor = "rgba(12, 16, 48, 0.35)";
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 10;
      roundRect(ctx, 30, ny, w - 60, 134, 28);
      ctx.fillStyle = "#3DDC84";
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = "#080D24";
      ctx.font = `700 28px ${DISPLAY_FONT}`;
      ctx.fillText("✓ Message delivered", 64, ny + 60);
      ctx.font = `500 24px ${BODY_FONT}`;
      ctx.fillText("Jay will get back to you soon.", 64, ny + 100);
    }

    // Bottom composer preview bar
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, h - 134, w, 134);
    ctx.strokeStyle = "rgba(12,16,48,0.08)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, h - 134);
    ctx.lineTo(w, h - 134);
    ctx.stroke();

    roundRect(ctx, 32, h - 102, w - 64, 68, 34);
    ctx.fillStyle = "#EEF1F8";
    ctx.fill();
    ctx.fillStyle = "rgba(12,16,48,0.65)";
    ctx.font = `500 23px ${BODY_FONT}`;
    ctx.fillText(
      state.name
        ? `Drafting as ${state.name.slice(0, 24)}`
        : "Type on the left to preview live",
      60,
      h - 60
    );
  };

  draw(draft);
  const texture = toTexture(canvas);

  return {
    texture,
    update(nextState, nextAvatar) {
      if (nextAvatar) avatarImg = nextAvatar;
      draw(nextState);
      texture.needsUpdate = true;
    },
    dispose() {
      texture.dispose();
    },
  };
}
