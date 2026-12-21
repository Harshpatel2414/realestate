// Generates clean architectural-style SVG drawings for the demo projects.

type Room = [x: number, y: number, w: number, h: number, label: string];

const S = 46; // px per metre
const PAD = 60;
const FONT = "Helvetica, Arial, sans-serif";
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ft = (m: number) => {
  const inches = Math.round(m * 39.37);
  return `${Math.floor(inches / 12)}'${inches % 12}"`;
};
const fill = (label: string) =>
  /bath|powder|utility/i.test(label) ? "#e8eef1" : /balcony|deck/i.test(label) ? "#eef2e8" : /kitchen/i.test(label) ? "#f3eee4" : /foyer|passage|wardrobe|walk|stair/i.test(label) ? "#f5f4f1" : "#ffffff";

function titleBlock(width: number, y: number, title: string, subtitle: string) {
  return `
  <line x1="${PAD}" y1="${y}" x2="${width - PAD}" y2="${y}" stroke="#15181b" stroke-width="1"/>
  <text x="${PAD}" y="${y + 34}" font-family="Georgia, serif" font-size="24" fill="#15181b">${esc(title)}</text>
  <text x="${PAD}" y="${y + 58}" font-family="${FONT}" font-size="13" fill="#6b7178" letter-spacing="1.5">${esc(subtitle.toUpperCase())}</text>
  <g transform="translate(${width - PAD - 20}, ${y + 36})">
    <circle r="18" fill="none" stroke="#a37b46" stroke-width="1.5"/>
    <path d="M0,-14 L6,6 L0,2 L-6,6 Z" fill="#a37b46"/>
    <text y="-22" text-anchor="middle" font-family="${FONT}" font-size="11" fill="#a37b46">N</text>
  </g>
  <text x="${width - PAD - 52}" y="${y + 58}" text-anchor="end" font-family="${FONT}" font-size="11" fill="#9aa0a6">NOT TO SCALE · FOR REPRESENTATION ONLY</text>`;
}

export function floorPlanSvg(title: string, subtitle: string, rooms: Room[]) {
  const maxX = Math.max(...rooms.map((r) => r[0] + r[2]));
  const maxY = Math.max(...rooms.map((r) => r[1] + r[3]));
  const width = maxX * S + PAD * 2;
  const height = maxY * S + PAD * 2 + 90;
  const inside = rooms.filter((r) => !/balcony|deck/i.test(r[4]));
  const minY = Math.min(...inside.map((r) => r[1]));

  const body = rooms
    .map(([x, y, w, h, label]) => {
      const px = PAD + x * S, py = PAD + y * S, pw = w * S, ph = h * S;
      const outdoor = /balcony|deck/i.test(label);
      const small = pw < 110 || ph < 80;
      return `
  <rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="${fill(label)}" stroke="#15181b" stroke-width="${outdoor ? 1.5 : 3}" ${outdoor ? 'stroke-dasharray="6 5"' : ""}/>
  <text x="${px + pw / 2}" y="${py + ph / 2 - (small ? 0 : 4)}" text-anchor="middle" font-family="${FONT}" font-size="${small ? 10 : 13}" font-weight="700" fill="#15181b" letter-spacing="1">${esc(label.toUpperCase())}</text>
  ${small ? "" : `<text x="${px + pw / 2}" y="${py + ph / 2 + 15}" text-anchor="middle" font-family="${FONT}" font-size="11.5" fill="#6b7178">${esc(`${ft(w)} × ${ft(h)}`)}</text>`}`;
    })
    .join("");

  // Thick outer wall around the enclosed rooms.
  const outer = `<rect x="${PAD}" y="${PAD + minY * S}" width="${maxX * S}" height="${(maxY - minY) * S}" fill="none" stroke="#15181b" stroke-width="9"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <rect width="100%" height="100%" fill="#ffffff"/>${body}
  ${outer}
  ${titleBlock(width, maxY * S + PAD + 30, title, subtitle)}
</svg>`;
}

export const LAYOUTS: Record<string, Room[]> = {
  "2bhk": [
    [0, 0, 6, 1.5, "Balcony"],
    [0, 1.5, 6, 5, "Living & Dining"], [6, 1.5, 3, 3, "Kitchen"], [9, 1.5, 2, 3, "Utility"],
    [6, 4.5, 2.5, 2, "Bath"], [8.5, 4.5, 2.5, 2, "Foyer"],
    [0, 6.5, 4.5, 4, "Bedroom 2"], [4.5, 6.5, 4, 4, "Master Bedroom"], [8.5, 6.5, 2.5, 2, "M. Bath"], [8.5, 8.5, 2.5, 2, "Wardrobe"],
  ],
  "3bhk": [
    [0, 0, 8, 1.5, "Balcony"],
    [0, 1.5, 5, 5.5, "Living"], [5, 1.5, 3, 5.5, "Dining"], [8, 1.5, 3.5, 3, "Kitchen"], [11.5, 1.5, 2.5, 3, "Utility"],
    [8, 4.5, 2.5, 2.5, "Bath"], [10.5, 4.5, 3.5, 2.5, "Foyer"],
    [0, 7, 4.5, 5, "Bedroom 2"], [4.5, 7, 4, 5, "Bedroom 3"], [8.5, 7, 5.5, 3.2, "Master Bedroom"],
    [8.5, 10.2, 3, 1.8, "M. Bath"], [11.5, 10.2, 2.5, 1.8, "Wardrobe"],
  ],
  "4bhk": [
    [0, 0, 9, 1.5, "Deck"],
    [0, 1.5, 6, 6, "Living"], [6, 1.5, 4, 4, "Dining"], [10, 1.5, 3.5, 4, "Kitchen"], [13.5, 1.5, 2.5, 4, "Utility"],
    [6, 5.5, 2, 2, "Powder"], [8, 5.5, 4, 2, "Foyer"], [12, 5.5, 4, 2, "Staircase"],
    [0, 7.5, 4.5, 6, "Bedroom 2"], [4.5, 7.5, 4, 4, "Bedroom 3"], [4.5, 11.5, 4, 2, "Bath"],
    [8.5, 7.5, 7.5, 4, "Master Suite"], [8.5, 11.5, 3.5, 2, "M. Bath"], [12, 11.5, 4, 2, "Walk-in"],
  ],
  office: [
    [0, 0, 12, 5, "Office Suite A"], [12, 0, 12, 5, "Office Suite B"],
    [0, 5, 9, 4, "Co-working"], [9, 5, 6, 4, "Lifts & Services"], [15, 5, 9, 4, "Meeting Suites"],
    [0, 9, 12, 5, "Office Suite C"], [12, 9, 12, 5, "Office Suite D"],
  ],
};

/** Site master plan: towers (or villa plots), greens, a pool, clubhouse and roads. */
export function masterPlanSvg(title: string, subtitle: string, kind: "towers" | "villas", count: number) {
  const W = 1000, H = 720, top = 50;
  const parts: string[] = [];
  const text = (x: number, y: number, t: string, size = 12, color = "#15181b", weight = 700) =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-family="${FONT}" font-size="${size}" font-weight="${weight}" fill="${color}" letter-spacing="1">${esc(t)}</text>`;

  parts.push(`<rect x="40" y="${top}" width="${W - 80}" height="560" rx="28" fill="#eef2e8" stroke="#15181b" stroke-width="2.5" stroke-dasharray="10 6"/>`);
  // ring road
  parts.push(`<rect x="90" y="${top + 50}" width="${W - 180}" height="460" rx="20" fill="none" stroke="#d9d4ca" stroke-width="26"/>`);
  // entry
  parts.push(`<rect x="${W / 2 - 40}" y="${top + 510}" width="80" height="50" fill="#d9d4ca"/>`);
  parts.push(text(W / 2, top + 600, "MAIN ENTRY", 12, "#a37b46"));

  if (kind === "towers") {
    const gap = (W - 260) / count;
    for (let i = 0; i < count; i++) {
      const x = 130 + i * gap + gap / 2 - 55;
      parts.push(`<rect x="${x}" y="${top + 85}" width="110" height="150" rx="6" fill="#15181b"/>`);
      parts.push(text(x + 55, top + 166, `T${i + 1}`, 18, "#ffffff"));
    }
    parts.push(`<rect x="140" y="${top + 275}" width="${W - 520}" height="200" rx="90" fill="#cddcbf"/>`);
    parts.push(text(140 + (W - 520) / 2, top + 380, "CENTRAL GREENS", 13, "#4b6340"));
    parts.push(`<rect x="${W - 350}" y="${top + 275}" width="210" height="90" rx="8" fill="#a37b46"/>`);
    parts.push(text(W - 245, top + 325, "CLUBHOUSE", 13, "#ffffff"));
    parts.push(`<rect x="${W - 350}" y="${top + 385}" width="210" height="90" rx="45" fill="#bcd9e6" stroke="#7fb0c7" stroke-width="2"/>`);
    parts.push(text(W - 245, top + 435, "POOL DECK", 13, "#2f6176"));
  } else {
    const cols = Math.min(8, Math.ceil(count / 3));
    const pw = (W - 300) / cols;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < cols; c++) {
        const x = 150 + c * pw, y = top + 90 + r * 135;
        parts.push(`<rect x="${x + 6}" y="${y}" width="${pw - 12}" height="100" rx="4" fill="#ffffff" stroke="#15181b" stroke-width="2"/>`);
        parts.push(`<rect x="${x + 18}" y="${y + 14}" width="${pw - 36}" height="48" fill="#15181b" opacity=".85"/>`);
        parts.push(text(x + pw / 2, y + 86, `V${r * cols + c + 1}`, 10, "#6b7178", 600));
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H + 40}" width="${W}" height="${H + 40}">
  <rect width="100%" height="100%" fill="#ffffff"/>
  ${parts.join("\n  ")}
  ${titleBlock(W, H - 50, title, subtitle)}
</svg>`;
}
