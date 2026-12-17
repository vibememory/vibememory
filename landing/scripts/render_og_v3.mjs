import sharp from "sharp";
import { fileURLToPath } from "node:url";

const width = 1200;
const height = 630;
const source = fileURLToPath(new URL("./assets/og-vibe-memory-bg-v3.png", import.meta.url));
const output = fileURLToPath(new URL("../public/assets/og-vibe-memory-v3.png", import.meta.url));

const overlay = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <filter id="soft-shadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="#050812" flood-opacity=".38"/>
    </filter>
  </defs>

  <rect width="1200" height="5" fill="#315bfb"/>

  <g transform="translate(54 42)">
    <rect width="44" height="44" rx="12" fill="#315bfb"/>
    <g transform="translate(5.5 4.5) scale(.52)" fill="none" stroke="#fff" stroke-width="2.8">
      <path d="M16 20 33 11l17 18-13 25-24-12 3-22Zm0 0 21 34M33 11 13 42l37-13"/>
    </g>
    <g transform="translate(5.5 4.5) scale(.52)" fill="#fff">
      <circle cx="16" cy="20" r="4"/><circle cx="33" cy="11" r="4"/><circle cx="50" cy="29" r="4"/><circle cx="37" cy="54" r="4"/><circle cx="13" cy="42" r="4"/>
    </g>
    <text x="60" y="31" fill="#f5f7fb" font-family="Arial, Helvetica, sans-serif" font-size="27" font-weight="700" letter-spacing="-.8">vibe<tspan font-weight="400">memory</tspan></text>
  </g>

  <text x="56" y="137" fill="#8ea6ff" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="700" letter-spacing="3.2">01  /  SHARED STATE</text>
  <text x="54" y="214" fill="#f5f7fb" font-family="Arial, Helvetica, sans-serif" font-size="52" font-weight="700" letter-spacing="-1.8">
    <tspan x="54" dy="0">Decisions, evidence,</tspan>
    <tspan x="54" dy="62">and next actions.</tspan>
    <tspan x="54" dy="62" fill="#6f8fff">Shared across agents.</tspan>
  </text>
  <text x="56" y="435" fill="#aab4c8" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="400">
    <tspan x="56">The next agent retrieves the record —</tspan>
    <tspan x="56" dy="29">not the entire conversation.</tspan>
  </text>

  <g fill="#dfe6f6" font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="700" letter-spacing=".1">
    <text x="792" y="178">Claude Code</text>
    <text x="1045" y="178">Codex</text>
    <text x="805" y="476">Grok Build</text>
    <text x="1024" y="476">OpenClaw</text>
  </g>
  <g fill="#7d8aa5" font-family="Arial, Helvetica, sans-serif" font-size="10" font-weight="700" letter-spacing="1.6">
    <text x="931" y="304" text-anchor="middle">VIBE MEMORY</text>
    <text x="931" y="324" text-anchor="middle" fill="#edf2ff" font-size="12" letter-spacing="1.1">SHARED STATE</text>
  </g>

  <line x1="56" y1="548" x2="1144" y2="548" stroke="#4a5670" stroke-opacity=".6"/>
  <text x="56" y="584" fill="#bdc7d9" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="600" letter-spacing=".2">MCP · Skills · Rust CLI · Self-hosted</text>
  <text x="1144" y="584" text-anchor="end" fill="#7f8aa0" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="600">vibememory.io</text>
</svg>`);

await sharp(source)
  .resize(width, height, { fit: "cover", position: "centre" })
  .composite([{ input: overlay, top: 0, left: 0 }])
  .png({ compressionLevel: 9, palette: false })
  .toFile(output);

const metadata = await sharp(output).metadata();
if (metadata.width !== width || metadata.height !== height) {
  throw new Error(`Unexpected OG dimensions: ${metadata.width}x${metadata.height}`);
}

console.log(`Rendered ${output} (${metadata.width}x${metadata.height})`);
