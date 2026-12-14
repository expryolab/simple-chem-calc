// PWA アイコンを生成する: node scripts/generate-icons.mjs
import fs from "node:fs";
import sharp from "sharp";

/** padding: 0〜1。maskable 用は安全領域に収めるため余白を大きくする */
const svg = (padding) => {
  const s = 512;
  const scale = 1 - padding * 2;
  const o = (s * padding);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">
  <rect width="${s}" height="${s}" fill="#6b7280"/>
  <g transform="translate(${o} ${o}) scale(${scale})">
    <path d="M196 72h120v28h-16v112l124 196c18 28-2 64-36 64H124c-34 0-54-36-36-64l124-196V100h-16z"
      fill="none" stroke="#fb923c" stroke-width="28" stroke-linejoin="round"/>
    <path d="M150 340h212l52 82c8 12 0 26-14 26H112c-14 0-22-14-14-26z" fill="#fb923c"/>
    <circle cx="230" cy="380" r="14" fill="#6b7280"/>
    <circle cx="290" cy="404" r="10" fill="#6b7280"/>
  </g>
</svg>`;
};

fs.mkdirSync("public/icons", { recursive: true });
const targets = [
  ["public/icons/icon-192.png", 192, 0.08],
  ["public/icons/icon-512.png", 512, 0.08],
  ["public/icons/icon-maskable-512.png", 512, 0.18],
  ["src/app/apple-icon.png", 180, 0.12],
];
for (const [file, size, padding] of targets) {
  await sharp(Buffer.from(svg(padding))).resize(size, size).png().toFile(file);
  console.log("wrote", file);
}
