import * as THREE from "three";

const DISPLAY_FONT =
  '"Bricolage Grotesque Variable", "Bricolage Grotesque", system-ui, sans-serif';
const BODY_FONT =
  '"Instrument Sans Variable", "Instrument Sans", system-ui, sans-serif';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function makeCanvas(w = 512, h = 1080) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

function toTexture(canvas) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function drawBackground(ctx, w, h) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#1826B8";
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural studio grid on the Scaffold base layer.
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 2;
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

  // Soft floor highlight pool.
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.46, 20, w * 0.5, h * 0.46, 360);
  grad.addColorStop(0, "rgba(120, 140, 255, 0.25)");
  grad.addColorStop(1, "rgba(24, 38, 184, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Minimal status bar clock + home indicator.
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.font = `600 22px ${BODY_FONT}`;
  ctx.fillText("9:41", 40, 62);

  roundRect(ctx, w / 2 - 80, h - 42, 160, 10, 5);
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.fill();
}

function drawAppBar(ctx, w, h) {
  ctx.clearRect(0, 0, w, h);
  roundRect(ctx, 28, 110, w - 56, 98, 26);
  ctx.fillStyle = "#0C1030";
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = `700 32px ${DISPLAY_FONT}`;
  ctx.fillText("Jay Shapariya", 60, 170);

  // Android green active indicator dot.
  ctx.beginPath();
  ctx.arc(w - 68, 159, 10, 0, Math.PI * 2);
  ctx.fillStyle = "#3DDC84";
  ctx.fill();
}

function drawProfile(ctx, w, h, portraitImg) {
  ctx.clearRect(0, 0, w, h);
  roundRect(ctx, 28, 240, w - 56, 210, 32);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();

  const cx = 122;
  const cy = 345;
  const r = 64;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  if (portraitImg && portraitImg.complete && portraitImg.naturalWidth > 0) {
    const iw = portraitImg.naturalWidth;
    const ih = portraitImg.naturalHeight;
    const side = iw * 0.54;
    const sx = (iw - side) * 0.5;
    const sy = ih * 0.19;
    ctx.drawImage(portraitImg, sx, sy, side, side, cx - r, cy - r, r * 2, r * 2);
  } else {
    ctx.fillStyle = "#2436E8";
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 44px ${DISPLAY_FONT}`;
    ctx.textAlign = "center";
    ctx.fillText("JS", cx, cy + 16);
    ctx.textAlign = "start";
  }
  ctx.restore();

  ctx.fillStyle = "#0C1030";
  ctx.font = `700 32px ${DISPLAY_FONT}`;
  ctx.fillText("Jay Shapariya", 206, 336);

  ctx.fillStyle = "#4A5178";
  ctx.font = `500 22px ${BODY_FONT}`;
  ctx.fillText("Mobile app developer", 206, 372);
  ctx.fillText("Ahmedabad", 206, 402);
}

function drawList(ctx, w, h) {
  ctx.clearRect(0, 0, w, h);
  const items = [
    { name: "Flutter", sub: "Cross-platform UI", color: "#2436E8" },
    { name: "React Native", sub: "Android & iOS", color: "#0C1030" },
    { name: "Android", sub: "Kotlin & Java", color: "#3DDC84" },
  ];

  items.forEach((item, i) => {
    const y = 486 + i * 124;
    roundRect(ctx, 28, y, w - 56, 102, 26);
    ctx.fillStyle = "#EEF1F8";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(72, y + 51, 14, 0, Math.PI * 2);
    ctx.fillStyle = item.color;
    ctx.fill();

    ctx.fillStyle = "#0C1030";
    ctx.font = `700 28px ${DISPLAY_FONT}`;
    ctx.fillText(item.name, 106, y + 48);

    ctx.fillStyle = "#4A5178";
    ctx.font = `500 20px ${BODY_FONT}`;
    ctx.fillText(item.sub, 106, y + 78);
  });
}

function drawButton(ctx, w, h) {
  ctx.clearRect(0, 0, w, h);
  const bw = 200;
  const bh = 78;
  const bx = w - bw - 34;
  const by = h - bh - 76;

  roundRect(ctx, bx, by, bw, bh, 24);
  ctx.fillStyle = "#FF3D7F";
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = `700 28px ${DISPLAY_FONT}`;
  ctx.textAlign = "center";
  ctx.fillText("Hire me", bx + bw / 2, by + 49);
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
    const canvas = makeCanvas(512, 1080);
    const ctx = canvas.getContext("2d");
    drawFn(ctx, 512, 1080, portraitImg);
    canvases[id] = { canvas, ctx, drawFn };
    textures[id] = toTexture(canvas);
  }

  return {
    textures,
    redraw(nextPortrait = portraitImg) {
      for (const [id, entry] of Object.entries(canvases)) {
        entry.drawFn(entry.ctx, 512, 1080, nextPortrait);
        textures[id].needsUpdate = true;
      }
    },
    dispose() {
      Object.values(textures).forEach((tex) => tex.dispose());
    },
  };
}

export function createContactScreenTexture(draft = {}) {
  const canvas = makeCanvas(512, 1080);
  const ctx = canvas.getContext("2d");

  const draw = (state = {}) => {
    const w = 512;
    const h = 1080;
    ctx.clearRect(0, 0, w, h);

    // Base chat background.
    ctx.fillStyle = "#EEF1F8";
    ctx.fillRect(0, 0, w, h);

    // App bar.
    ctx.fillStyle = "#0C1030";
    ctx.fillRect(0, 0, w, 170);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 30px ${DISPLAY_FONT}`;
    ctx.fillText("Jay Shapariya", 40, 114);

    ctx.fillStyle = "#3DDC84";
    ctx.font = `500 20px ${BODY_FONT}`;
    ctx.fillText("Replies by email", 40, 146);

    // Incoming intro bubble.
    roundRect(ctx, 28, 214, 390, 130, 26);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.fillStyle = "#0C1030";
    ctx.font = `500 22px ${BODY_FONT}`;
    ctx.fillText("Hi, tell me about your app or", 52, 268);
    ctx.fillText("role and I will reply directly.", 52, 302);

    // Visitor typed message bubble.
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
          if (lines.length === 8) break;
        } else {
          current = test;
        }
      }
      if (current && lines.length < 9) lines.push(current);

      const bubbleH = 52 + (subject ? 36 : 0) + lines.length * 32;
      const by = 382;
      roundRect(ctx, 68, by, w - 96, bubbleH, 26);
      ctx.fillStyle = "#2436E8";
      ctx.fill();

      let ty = by + 40;
      if (subject) {
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.font = `700 20px ${BODY_FONT}`;
        ctx.fillText(subject.slice(0, 28), 94, ty);
        ty += 34;
      }

      ctx.fillStyle = "#FFFFFF";
      ctx.font = `500 22px ${BODY_FONT}`;
      lines.forEach((line) => {
        ctx.fillText(line, 94, ty);
        ty += 32;
      });
    }

    // Success push notification banner.
    if (state.status === "success") {
      roundRect(ctx, 24, 190, w - 48, 108, 24);
      ctx.fillStyle = "#3DDC84";
      ctx.fill();
      ctx.fillStyle = "#0C1030";
      ctx.font = `700 22px ${BODY_FONT}`;
      ctx.fillText("Message sent.", 52, 238);
      ctx.font = `500 20px ${BODY_FONT}`;
      ctx.fillText("Jay will get back to you.", 52, 270);
    }

    // Footer bar.
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, h - 108, w, 108);
    ctx.fillStyle = "rgba(12,16,48,0.58)";
    ctx.font = `500 20px ${BODY_FONT}`;
    ctx.fillText(
      state.name ? `Drafting as ${state.name.slice(0, 24)}` : "Live preview updates as you type",
      36,
      h - 50
    );
  };

  draw(draft);
  const texture = toTexture(canvas);

  return {
    texture,
    update(nextState) {
      draw(nextState);
      texture.needsUpdate = true;
    },
    dispose() {
      texture.dispose();
    },
  };
}
