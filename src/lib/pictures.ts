/** Unique, offline illustrations stored on each card as `ill:slug` or a URL. */

const MAX_IMAGE = 80_000;

export function slugWord(value: string) {
  return (
    value
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48) || "tu"
  );
}

export function sanitizeImage(value: string | undefined): string | null {
  const raw = (value ?? "").trim();
  if (!raw || raw.length > MAX_IMAGE) return null;
  if (raw.startsWith("ill:") && raw.length < 80) return raw;
  if (raw.startsWith("data:image/svg+xml") || raw.startsWith("data:image/png") || raw.startsWith("data:image/jpeg") || raw.startsWith("data:image/webp")) {
    return raw;
  }
  if (raw.startsWith("/") && !raw.startsWith("//") && !raw.includes("\\")) return raw;
  try {
    const url = new URL(raw);
    if (url.protocol === "https:" || url.protocol === "http:") return raw;
  } catch {
    /* ignore */
  }
  return null;
}

export function persistCardImage(raw: string | undefined, front: string, id: string) {
  return sanitizeImage(raw) ?? `ill:${slugWord(front) || slugWord(id)}`;
}

function toDataUri(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function svg(bg: string, inner: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img">${`<rect width="200" height="200" rx="32" fill="${bg}"/>`}${inner}</svg>`;
}

function person(x: number, y: number, fill: string, hair: string, wave = false) {
  const arm = wave
    ? `<path d="M${x + 10} ${y + 28} q 18 -22 28 -6" fill="none" stroke="${fill}" stroke-width="6" stroke-linecap="round"/>`
    : `<path d="M${x - 16} ${y + 30} L ${x + 16} ${y + 30}" fill="none" stroke="${fill}" stroke-width="6" stroke-linecap="round"/>`;
  return `<circle cx="${x}" cy="${y}" r="14" fill="#f3d0b0"/><path d="M${x - 14} ${y - 4} q 14 -16 28 0" fill="${hair}"/><rect x="${x - 16}" y="${y + 16}" width="32" height="36" rx="12" fill="${fill}"/>${arm}<rect x="${x - 11}" y="${y + 50}" width="8" height="22" rx="4" fill="#3f3a36"/><rect x="${x + 3}" y="${y + 50}" width="8" height="22" rx="4" fill="#3f3a36"/>`;
}

function sun(x = 154, y = 42, r = 16) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#f0c14b"/><g stroke="#f0c14b" stroke-width="3" stroke-linecap="round"><path d="M${x} ${y - r - 10} v 6"/><path d="M${x} ${y + r + 4} v 6"/><path d="M${x - r - 10} ${y} h 6"/><path d="M${x + r + 4} ${y} h 6"/></g>`;
}

function moon(x = 150, y = 40) {
  return `<circle cx="${x}" cy="${y}" r="16" fill="#f7eed8"/><circle cx="${x + 6}" cy="${y - 4}" r="12" fill="#2a3a58"/>`;
}

function ground(color = "#7d9a62", y = 148) {
  return `<path d="M0 ${y} q 50 18 100 8 t 100 -8 v 52 H0 z" fill="${color}"/>`;
}

function house(x = 70, y = 88) {
  return `<path d="M${x} ${y} l 36 -28 l 36 28 v 48 h -72 z" fill="#c57b57"/><rect x="${x + 28}" y="${y + 28}" width="16" height="20" rx="3" fill="#f4efe6"/><rect x="${x + 50}" y="${y + 8}" width="10" height="22" fill="#8d4a32"/>`;
}

function cup(x: number, y: number, fill: string) {
  return `<rect x="${x}" y="${y}" width="28" height="32" rx="6" fill="${fill}"/><path d="M${x + 28} ${y + 8} h 10 a 10 10 0 0 1 0 20 h -10" fill="none" stroke="${fill}" stroke-width="4"/><ellipse cx="${x + 14}" cy="${y}" rx="14" ry="5" fill="#fff" opacity=".35"/>`;
}

function plate(x: number, y: number) {
  return `<ellipse cx="${x}" cy="${y}" rx="40" ry="12" fill="#f7f1e6"/><ellipse cx="${x}" cy="${y - 2}" rx="28" ry="8" fill="#efe6d6"/>`;
}

function clock(x: number, y: number, hour = -90, minute = 12) {
  return `<circle cx="${x}" cy="${y}" r="32" fill="#fff"/><circle cx="${x}" cy="${y}" r="28" fill="none" stroke="#1f5c4d" stroke-width="4"/><path d="M${x} ${y} l ${Math.cos((hour * Math.PI) / 180) * 14} ${Math.sin((hour * Math.PI) / 180) * 14}" stroke="#1a1614" stroke-width="4" stroke-linecap="round"/><path d="M${x} ${y} l ${Math.cos((minute * Math.PI) / 180) * 18} ${Math.sin((minute * Math.PI) / 180) * 18}" stroke="#c2410c" stroke-width="3" stroke-linecap="round"/>`;
}

function bus() {
  return `<rect x="36" y="88" width="128" height="48" rx="12" fill="#e24b3b"/><rect x="48" y="98" width="28" height="18" rx="4" fill="#dbe7ff"/><rect x="84" y="98" width="28" height="18" rx="4" fill="#dbe7ff"/><rect x="120" y="98" width="28" height="18" rx="4" fill="#dbe7ff"/><circle cx="64" cy="140" r="10" fill="#2b2724"/><circle cx="136" cy="140" r="10" fill="#2b2724"/>`;
}

function arrow(x: number, y: number, dir: "left" | "right" | "up") {
  if (dir === "left") return `<path d="M${x + 28} ${y} h -36 l 12 -12 m -12 12 l 12 12" fill="none" stroke="#1f5c4d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (dir === "right") return `<path d="M${x - 28} ${y} h 36 l -12 -12 m 12 12 l -12 12" fill="none" stroke="#1f5c4d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<path d="M${x} ${y + 24} v -36 l -12 12 m 12 -12 l 12 12" fill="none" stroke="#1f5c4d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
}

const SCENES: Record<string, () => string> = {
  hello: () => svg("#e7f3ee", `${sun()}${ground()}${person(96, 78, "#1f5c4d", "#3f2a1d", true)}`),
  hi: () => svg("#f4efe6", `${person(70, 86, "#0f766e", "#2b2118", true)}${person(128, 90, "#c2410c", "#5a3420")}`),
  "good-morning": () => svg("#f8e7dc", `${sun(100, 58, 22)}${ground("#e8c27a", 130)}<path d="M0 130 q 60 -40 120 -10 t 80 10" fill="#f0c14b" opacity=".45"/>`),
  "good-afternoon": () => svg("#dbe7ff", `${sun(150, 46, 18)}${ground("#8fbe7a")}${house()}`),
  "good-evening": () => svg("#3d4c7d", `${moon()}${ground("#2a3348")}<circle cx="40" cy="44" r="2" fill="#fff"/><circle cx="70" cy="30" r="1.5" fill="#fff"/><circle cx="100" cy="50" r="2" fill="#fff"/>${person(96, 86, "#6b7bb3", "#1a1614")}`),
  goodbye: () => svg("#f4efe6", `${person(64, 86, "#1f5c4d", "#3f2a1d", true)}<path d="M110 120 h 60" stroke="#c57b57" stroke-width="10" stroke-linecap="round"/><circle cx="172" cy="120" r="10" fill="#3f3a36"/>`),
  "see-you": () => svg("#e7f3ee", `${person(60, 90, "#16463b", "#2b2118")}${person(140, 90, "#c2410c", "#5a3420")}<path d="M86 100 q 14 -20 28 0" fill="none" stroke="#1f5c4d" stroke-width="4"/>`),
  "thank-you": () => svg("#f4d7b0", `${person(100, 80, "#9a3412", "#3f2a1d")}<path d="M84 70 l 8 8 16 -16" fill="none" stroke="#1f5c4d" stroke-width="6" stroke-linecap="round"/>`),
  "youre-welcome": () => svg("#d7efe4", `${person(78, 86, "#1f5c4d", "#3f2a1d")}${person(122, 86, "#0f766e", "#5a3420")}`),
  please: () => svg("#f8e7dc", `${person(100, 82, "#7c2d12", "#3f2a1d")}<circle cx="132" cy="96" r="10" fill="#f0c14b"/>`),
  "excuse-me": () => svg("#dbe7ff", `${person(86, 86, "#1d4ed8", "#2b2118")}<rect x="118" y="72" width="36" height="48" rx="8" fill="#fff"/><path d="M128 96 h 16" stroke="#1a1614" stroke-width="3"/>`),
  "nice-to-meet": () => svg("#e7f3ee", `${person(70, 88, "#1f5c4d", "#3f2a1d")}${person(130, 88, "#c2410c", "#5a3420")}<path d="M88 108 h 24" stroke="#1a1614" stroke-width="5" stroke-linecap="round"/>`),
  "how-are-you": () => svg("#f4efe6", `${person(100, 80, "#0f766e", "#3f2a1d")}<text x="100" y="42" text-anchor="middle" font-size="28" font-family="Georgia,serif" fill="#1f5c4d">?</text>`),
  "im-fine": () => svg("#d7efe4", `${person(100, 82, "#1f5c4d", "#3f2a1d")}<path d="M86 40 q 14 16 28 0" fill="none" stroke="#c2410c" stroke-width="5" stroke-linecap="round"/>`),
  "whats-your-name": () => svg("#dbe7ff", `<rect x="40" y="70" width="120" height="64" rx="12" fill="#fff"/><text x="100" y="110" text-anchor="middle" font-size="22" font-family="Georgia,serif" fill="#1f5c4d">Name</text>`),
  "my-name-is": () => svg("#f4d7b0", `${person(64, 86, "#7c2d12", "#3f2a1d")}<rect x="100" y="78" width="72" height="40" rx="10" fill="#fff"/><text x="136" y="104" text-anchor="middle" font-size="16" font-family="Georgia,serif" fill="#1a1614">Lan</text>`),
  yes: () => svg("#d7efe4", `<circle cx="100" cy="100" r="46" fill="#1f5c4d"/><path d="M76 102 l 16 16 32 -36" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`),
  no: () => svg("#f8e7dc", `<circle cx="100" cy="100" r="46" fill="#9a3412"/><path d="M80 80 l 40 40 m 0 -40 l -40 40" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>`),
  sorry: () => svg("#f4efe6", `${person(100, 86, "#6b6158", "#3f2a1d")}<path d="M88 78 q 12 10 24 0" fill="none" stroke="#9a3412" stroke-width="4"/>`),
  "how-old": () => svg("#e7f3ee", `${person(78, 90, "#1f5c4d", "#3f2a1d")}<text x="140" y="120" text-anchor="middle" font-size="36" font-family="Georgia,serif" fill="#c2410c">7</text>`),
  family: () => svg("#f4efe6", `${person(58, 92, "#1f5c4d", "#3f2a1d")}${person(100, 88, "#c2410c", "#5a3420")}${person(142, 96, "#0f766e", "#2b2118")}`),
  mother: () => svg("#f8e7dc", `${person(100, 78, "#c2410c", "#5a3420")}${person(138, 108, "#f4d7b0", "#3f2a1d").replace("r=\"14\"", "r=\"10\"")}`),
  father: () => svg("#dbe7ff", `${person(100, 76, "#1d4ed8", "#2b2118")}<rect x="86" y="40" width="28" height="10" rx="3" fill="#1a1614"/>`),
  parents: () => svg("#e7f3ee", `${person(74, 86, "#c2410c", "#5a3420")}${person(126, 86, "#1d4ed8", "#2b2118")}`),
  brother: () => svg("#d7efe4", `${person(100, 80, "#0f766e", "#3f2a1d")}<circle cx="148" cy="64" r="16" fill="#f0c14b"/>`),
  sister: () => svg("#f4d7b0", `${person(100, 80, "#be185d", "#5a3420")}<path d="M86 40 q 14 18 28 0" fill="#be185d"/>`),
  son: () => svg("#dbe7ff", `${person(100, 96, "#1d4ed8", "#3f2a1d").replace("r=\"14\"", "r=\"12\"")}<rect x="70" y="40" width="60" height="12" rx="6" fill="#f0c14b"/>`),
  daughter: () => svg("#f8e7dc", `${person(100, 96, "#be185d", "#5a3420").replace("r=\"14\"", "r=\"12\"")}<path d="M70 48 h 60" stroke="#f0c14b" stroke-width="8" stroke-linecap="round"/>`),
  husband: () => svg("#e7f3ee", `${person(78, 86, "#1d4ed8", "#2b2118")}<circle cx="132" cy="100" r="22" fill="#f4d7b0"/><path d="M122 100 h 20" stroke="#c2410c" stroke-width="4"/>`),
  wife: () => svg("#f4efe6", `${person(122, 86, "#be185d", "#5a3420")}<circle cx="68" cy="100" r="22" fill="#dbe7ff"/>`),
  grandmother: () => svg("#f4d7b0", `${person(100, 82, "#c57b57", "#d7c4a8")}<rect x="70" y="148" width="60" height="10" rx="4" fill="#8d4a32"/>`),
  grandfather: () => svg("#dbe7ff", `${person(100, 82, "#4b5563", "#d7c4a8")}<rect x="124" y="110" width="6" height="40" fill="#8d4a32"/><circle cx="127" cy="108" r="8" fill="#f4efe6"/>`),
  baby: () => svg("#f8e7dc", `<ellipse cx="100" cy="128" rx="50" ry="18" fill="#f4d7b0"/><circle cx="100" cy="96" r="28" fill="#f3d0b0"/><circle cx="90" cy="94" r="3" fill="#1a1614"/><circle cx="110" cy="94" r="3" fill="#1a1614"/>`),
  uncle: () => svg("#e7f3ee", `${person(100, 80, "#16463b", "#2b2118")}<rect x="40" y="40" width="40" height="24" rx="8" fill="#f0c14b"/>`),
  aunt: () => svg("#f4d7b0", `${person(100, 80, "#9a3412", "#5a3420")}<circle cx="148" cy="72" r="14" fill="#d7efe4"/>`),
  cousin: () => svg("#d7efe4", `${person(70, 90, "#0f766e", "#3f2a1d")}${person(130, 94, "#c2410c", "#5a3420")}`),
  child: () => svg("#dbe7ff", `${person(100, 100, "#1d4ed8", "#3f2a1d").replace("height=\"36\"", "height=\"28\"").replace("r=\"14\"", "r=\"12\"")}`),
  children: () => svg("#f4efe6", `${person(64, 100, "#1d4ed8", "#3f2a1d").replace("r=\"14\"", "r=\"11\"")}${person(136, 100, "#be185d", "#5a3420").replace("r=\"14\"", "r=\"11\"")}`),
  friend: () => svg("#e7f3ee", `${person(72, 86, "#1f5c4d", "#3f2a1d")}${person(128, 86, "#0f766e", "#2b2118")}<path d="M90 108 h 20" stroke="#c2410c" stroke-width="6" stroke-linecap="round"/>`),
  people: () => svg("#f4efe6", `${person(50, 96, "#1f5c4d", "#3f2a1d")}${person(100, 86, "#c2410c", "#5a3420")}${person(150, 96, "#1d4ed8", "#2b2118")}`),
  breakfast: () => svg("#f8e7dc", `${sun(40, 40, 12)}${plate(100, 132)}${cup(86, 78, "#c57b57")}<ellipse cx="118" cy="118" rx="16" ry="10" fill="#f0c14b"/>`),
  lunch: () => svg("#e7f3ee", `${plate(100, 120)}<ellipse cx="100" cy="108" rx="22" ry="14" fill="#c2410c"/><rect x="70" y="60" width="60" height="8" rx="4" fill="#1f5c4d"/>`),
  dinner: () => svg("#3d4c7d", `${moon(40, 40)}${plate(100, 124)}<rect x="70" y="70" width="60" height="36" rx="8" fill="#c57b57"/>`),
  water: () => svg("#dbe7ff", `<path d="M100 40 c 40 40 48 88 0 128 c -48 -40 -40 -88 0 -128z" fill="#3b82f6"/><path d="M100 64 c 20 24 24 52 0 80" fill="none" stroke="#fff" stroke-width="6" opacity=".5"/>`),
  coffee: () => svg("#f4efe6", `${cup(86, 80, "#6b3f2a")}<ellipse cx="100" cy="78" rx="14" ry="5" fill="#3f2a1d"/><path d="M124 70 q 16 -20 4 -36" fill="none" stroke="#9a8b7a" stroke-width="4"/>`),
  tea: () => svg("#d7efe4", `${cup(86, 84, "#1f5c4d")}<path d="M70 70 q 20 -24 40 0" fill="none" stroke="#7d9a62" stroke-width="4"/><circle cx="90" cy="58" r="6" fill="#7d9a62"/>`),
  rice: () => svg("#f4efe6", `<ellipse cx="100" cy="120" rx="48" ry="18" fill="#e8d9b8"/><ellipse cx="100" cy="108" rx="36" ry="16" fill="#f7f1e6"/><circle cx="88" cy="106" r="4" fill="#f0c14b"/><circle cx="108" cy="102" r="4" fill="#f0c14b"/><circle cx="98" cy="112" r="4" fill="#f0c14b"/>`),
  bread: () => svg("#f8e7dc", `<ellipse cx="100" cy="110" rx="54" ry="28" fill="#d9a066"/><ellipse cx="100" cy="104" rx="40" ry="18" fill="#f0c14b"/><path d="M70 100 q 10 -8 20 0 m 16 0 q 10 -8 20 0" fill="none" stroke="#c57b57" stroke-width="4"/>`),
  chicken: () => svg("#f4d7b0", `<ellipse cx="110" cy="110" rx="40" ry="24" fill="#f3d0b0"/><circle cx="148" cy="96" r="16" fill="#f3d0b0"/><path d="M160 96 l 16 -6 l -16 12z" fill="#c2410c"/><circle cx="152" cy="92" r="2" fill="#1a1614"/>`),
  fruit: () => svg("#e7f3ee", `<circle cx="78" cy="110" r="22" fill="#e24b3b"/><circle cx="118" cy="104" r="24" fill="#f0c14b"/><circle cx="104" cy="132" r="18" fill="#7d9a62"/><path d="M118 80 q 8 -16 18 -8" fill="none" stroke="#1f5c4d" stroke-width="4"/>`),
  delicious: () => svg("#f8e7dc", `${plate(100, 128)}<ellipse cx="100" cy="112" rx="20" ry="12" fill="#c2410c"/><path d="M86 70 q 14 16 28 0" fill="none" stroke="#c2410c" stroke-width="5"/>`),
  hungry: () => svg("#f4efe6", `${person(70, 86, "#6b6158", "#3f2a1d")}${plate(140, 120)}<path d="M54 96 q 8 10 0 16" fill="none" stroke="#9a3412" stroke-width="4"/>`),
  milk: () => svg("#dbe7ff", `<rect x="74" y="56" width="52" height="88" rx="10" fill="#fff"/><rect x="80" y="64" width="40" height="28" fill="#dbe7ff"/><rect x="86" y="44" width="28" height="16" rx="4" fill="#c57b57"/>`),
  noodles: () => svg("#f4d7b0", `<ellipse cx="100" cy="122" rx="48" ry="16" fill="#c57b57"/><path d="M70 110 q 20 16 40 0 t 40 0" fill="none" stroke="#f0c14b" stroke-width="6"/><path d="M76 100 q 18 14 36 0 t 36 0" fill="none" stroke="#e8c27a" stroke-width="6"/>`),
  fish: () => svg("#dbe7ff", `<ellipse cx="100" cy="100" rx="40" ry="18" fill="#3b82f6"/><path d="M140 100 l 24 -16 v 32z" fill="#1d4ed8"/><circle cx="80" cy="96" r="3" fill="#fff"/>`),
  vegetable: () => svg("#e7f3ee", `<ellipse cx="90" cy="120" rx="18" ry="28" fill="#f97316"/><ellipse cx="120" cy="118" rx="16" ry="26" fill="#7d9a62"/><ellipse cx="108" cy="88" rx="20" ry="16" fill="#22c55e"/>`),
  thirsty: () => svg("#dbe7ff", `${person(70, 86, "#1d4ed8", "#3f2a1d")}<path d="M130 60 c 20 20 24 44 0 70 c -24 -26 -20 -50 0 -70z" fill="#3b82f6"/>`),
  menu: () => svg("#f4efe6", `<rect x="60" y="40" width="80" height="120" rx="8" fill="#fff"/><path d="M76 64 h 48 m -48 20 h 48 m -48 20 h 32" stroke="#1f5c4d" stroke-width="6" stroke-linecap="round"/>`),
  bill: () => svg("#f8e7dc", `<rect x="54" y="50" width="92" height="100" rx="8" fill="#fff"/><text x="100" y="110" text-anchor="middle" font-size="28" font-family="Georgia,serif" fill="#c2410c">$</text>`),
  eat: () => svg("#f4d7b0", `${plate(108, 124)}<path d="M48 60 v 80" stroke="#9a8b7a" stroke-width="6" stroke-linecap="round"/><path d="M64 60 q 16 40 0 80" fill="none" stroke="#9a8b7a" stroke-width="6"/>`),
  today: () => svg("#e7f3ee", `${sun(100, 56, 20)}${ground()}`),
  tomorrow: () => svg("#dbe7ff", `<rect x="50" y="48" width="100" height="104" rx="12" fill="#fff"/><rect x="50" y="48" width="100" height="24" fill="#1f5c4d"/><text x="100" y="128" text-anchor="middle" font-size="22" font-family="Georgia,serif" fill="#1f5c4d">+1</text>`),
  yesterday: () => svg("#f4efe6", `<rect x="50" y="48" width="100" height="104" rx="12" fill="#fff"/><rect x="50" y="48" width="100" height="24" fill="#6b6158"/><text x="100" y="128" text-anchor="middle" font-size="22" font-family="Georgia,serif" fill="#6b6158">-1</text>`),
  morning: () => svg("#f8e7dc", `${sun(60, 50, 18)}${ground("#e8c27a", 140)}<path d="M0 140 q 80 -50 200 -10" fill="#f0c14b" opacity=".35"/>`),
  evening: () => svg("#c4a574", `${sun(160, 70, 14)}${ground("#7d9a62")}${house(40, 96)}`),
  "what-time": () => svg("#f4efe6", `${clock(100, 100, -90, 30)}`),
  oclock: () => svg("#e7f3ee", `${clock(100, 100, -90, -90)}<text x="100" y="178" text-anchor="middle" font-size="16" fill="#1f5c4d" font-family="Georgia,serif">7:00</text>`),
  week: () => svg("#dbe7ff", `<g>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${28 + i * 22}" y="80" width="18" height="40" rx="4" fill="${i < 5 ? "#1f5c4d" : "#f0c14b"}"/>`).join("")}</g>`),
  weekend: () => svg("#f4d7b0", `${person(70, 90, "#c2410c", "#5a3420")}${person(130, 90, "#1f5c4d", "#3f2a1d")}${sun(100, 40, 12)}`),
  work: () => svg("#e7f3ee", `<rect x="46" y="70" width="108" height="72" rx="8" fill="#fff"/><rect x="46" y="70" width="108" height="18" fill="#1f5c4d"/><rect x="70" y="100" width="60" height="8" fill="#d7efe4"/>`),
  sleep: () => svg("#2a3a58", `${moon()}${person(100, 96, "#6b7bb3", "#1a1614")}<text x="48" y="64" font-size="18" fill="#f7eed8">z</text>`),
  "wake-up": () => svg("#f8e7dc", `${sun(150, 44, 16)}${person(96, 86, "#c2410c", "#3f2a1d", true)}`),
  hour: () => svg("#f4efe6", `${clock(100, 100, 0, -90)}`),
  minute: () => svg("#e7f3ee", `${clock(100, 100, -90, 0)}<circle cx="100" cy="100" r="6" fill="#c2410c"/>`),
  night: () => svg("#1b2437", `${moon(100, 70)}${ground("#121826", 150)}<circle cx="40" cy="40" r="2" fill="#fff"/><circle cx="160" cy="50" r="2" fill="#fff"/>`),
  monday: () => svg("#dbe7ff", `<rect x="40" y="50" width="120" height="100" rx="12" fill="#fff"/><text x="100" y="116" text-anchor="middle" font-size="28" font-family="Georgia,serif" fill="#1d4ed8">Mon</text>`),
  friday: () => svg("#f4d7b0", `<rect x="40" y="50" width="120" height="100" rx="12" fill="#fff"/><text x="100" y="116" text-anchor="middle" font-size="28" font-family="Georgia,serif" fill="#c2410c">Fri</text>`),
  month: () => svg("#e7f3ee", `<rect x="36" y="44" width="128" height="116" rx="12" fill="#fff"/><rect x="36" y="44" width="128" height="28" fill="#1f5c4d"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<rect x="${52 + (i % 3) * 36}" y="${88 + Math.floor(i / 3) * 22}" width="22" height="14" rx="3" fill="#d7efe4"/>`).join("")}`),
  year: () => svg("#dbe7ff", `<text x="100" y="118" text-anchor="middle" font-size="36" font-family="Georgia,serif" fill="#1f5c4d">2026</text>`),
  now: () => svg("#f8e7dc", `${clock(100, 100)}<circle cx="100" cy="100" r="8" fill="#c2410c"/>`),
  where: () => svg("#e7f3ee", `<path d="M100 36 c 28 0 44 22 44 48 0 36 -44 80 -44 80 s -44 -44 -44 -80 c 0 -26 16 -48 44 -48z" fill="#e24b3b"/><circle cx="100" cy="84" r="14" fill="#fff"/>`),
  home: () => svg("#f4efe6", `${sun()}${ground()}${house(64, 80)}`),
  school: () => svg("#dbe7ff", `<rect x="40" y="80" width="120" height="70" fill="#1d4ed8"/><path d="M40 80 l 60 -36 l 60 36" fill="#c2410c"/><rect x="90" y="110" width="20" height="40" fill="#f4d7b0"/>`),
  market: () => svg("#f8e7dc", `<path d="M36 90 h 128 l -10 56 h -108z" fill="#c57b57"/><path d="M36 90 q 32 -28 64 0 t 64 0" fill="#e24b3b"/><circle cx="80" cy="130" r="8" fill="#f0c14b"/><circle cx="120" cy="130" r="8" fill="#7d9a62"/>`),
  bus: () => svg("#f4efe6", `${ground("#c5c0b4")}${bus()}`),
  taxi: () => svg("#f4d7b0", `<rect x="40" y="96" width="120" height="40" rx="10" fill="#f0c14b"/><rect x="70" y="80" width="60" height="20" fill="#f0c14b"/><circle cx="70" cy="140" r="12" fill="#1a1614"/><circle cx="130" cy="140" r="12" fill="#1a1614"/><rect x="88" y="86" width="24" height="10" fill="#1a1614"/>`),
  walk: () => svg("#e7f3ee", `${ground()}${person(100, 70, "#1f5c4d", "#3f2a1d")}<path d="M40 150 h 120" stroke="#c5c0b4" stroke-width="8"/>`),
  "turn-left": () => svg("#dbe7ff", `<rect x="90" y="40" width="16" height="90" rx="8" fill="#1f5c4d"/>${arrow(70, 60, "left")}`),
  "turn-right": () => svg("#dbe7ff", `<rect x="94" y="40" width="16" height="90" rx="8" fill="#1f5c4d"/>${arrow(130, 60, "right")}`),
  straight: () => svg("#e7f3ee", `<rect x="92" y="70" width="16" height="90" rx="8" fill="#1f5c4d"/>${arrow(100, 50, "up")}`),
  near: () => svg("#f4efe6", `${house(30, 100)}${person(150, 96, "#1f5c4d", "#3f2a1d")}<path d="M96 128 h 28" stroke="#c2410c" stroke-width="4"/>`),
  far: () => svg("#dbe7ff", `${house(20, 110)}${person(160, 70, "#1f5c4d", "#3f2a1d")}<path d="M70 140 q 50 -40 90 -50" fill="none" stroke="#6b6158" stroke-width="4" stroke-dasharray="6 6"/>`),
  map: () => svg("#d7efe4", `<rect x="40" y="40" width="120" height="120" rx="10" fill="#f4efe6"/><path d="M60 80 q 40 30 80 -10 t 20 40" fill="none" stroke="#1f5c4d" stroke-width="5"/><circle cx="84" cy="96" r="8" fill="#e24b3b"/>`),
  street: () => svg("#c5c0b4", `<rect x="70" y="0" width="60" height="200" fill="#6b6158"/><path d="M100 10 v 20 m 0 16 v 20 m 0 16 v 20 m 0 16 v 20 m 0 16 v 20" stroke="#f0c14b" stroke-width="6"/>`),
  station: () => svg("#e7f3ee", `<rect x="36" y="70" width="128" height="70" fill="#4b5563"/><rect x="50" y="86" width="40" height="28" fill="#dbe7ff"/><rect x="110" y="86" width="40" height="28" fill="#dbe7ff"/><rect x="20" y="140" width="160" height="10" fill="#1a1614"/>`),
  airport: () => svg("#dbe7ff", `<path d="M40 110 h 80 l 40 -24 v 16 l -40 18 h -24 l 10 28 h -16 l -18 -28 h -32z" fill="#4b5563"/><circle cx="48" cy="48" r="10" fill="#f0c14b"/>`),
  left: () => svg("#f4efe6", `${arrow(90, 100, "left")}<rect x="120" y="70" width="40" height="60" rx="8" fill="#d7efe4"/>`),
  right: () => svg("#f4efe6", `${arrow(110, 100, "right")}<rect x="40" y="70" width="40" height="60" rx="8" fill="#d7efe4"/>`),
  stop: () => svg("#f8e7dc", `<polygon points="100,30 156,62 156,126 100,158 44,126 44,62" fill="#e24b3b"/><text x="100" y="110" text-anchor="middle" font-size="22" fill="#fff" font-family="Georgia,serif">STOP</text>`),
  here: () => svg("#e7f3ee", `${ground()}${person(100, 78, "#1f5c4d", "#3f2a1d")}<circle cx="100" cy="168" r="8" fill="#e24b3b"/>`),
  welcome: () => svg("#e7f3ee", `${sun()}${person(100, 80, "#1f5c4d", "#3f2a1d", true)}${ground()}`),
  open: () => svg("#f4efe6", `<rect x="48" y="48" width="104" height="104" rx="12" fill="#fff"/><path d="M48 48 h 40 l 12 16 h 52 v 88 h -104z" fill="#dbe7ff"/>`),
  save: () => svg("#d7efe4", `<rect x="56" y="44" width="88" height="112" rx="8" fill="#1f5c4d"/><rect x="72" y="44" width="56" height="28" fill="#f4efe6"/><rect x="68" y="88" width="64" height="52" fill="#d7efe4"/>`),
};

function fallback(word: string) {
  let h = 2166136261;
  for (let i = 0; i < word.length; i += 1) h = Math.imul(h ^ word.charCodeAt(i), 16777619);
  const hue = (h >>> 0) % 360;
  const letter = (word.trim()[0] || "?").toUpperCase();
  const bg = `hsl(${hue} 32% 90%)`;
  const ink = `hsl(${hue} 40% 28%)`;
  const x = 40 + (h % 80);
  const y = 46 + ((h >>> 8) % 60);
  return svg(
    bg,
    `<circle cx="${x}" cy="${y}" r="28" fill="${ink}" opacity=".18"/><circle cx="${200 - x}" cy="${160 - y / 2}" r="36" fill="${ink}" opacity=".12"/><text x="100" y="120" text-anchor="middle" font-size="64" font-family="Georgia,serif" fill="${ink}">${letter}</text>`,
  );
}

function sceneFor(key: string, word: string) {
  const direct = SCENES[key];
  if (direct) return direct();
  const fromWord = SCENES[slugWord(word)];
  if (fromWord) return fromWord();
  return fallback(word || key);
}

export function cardImageSrc(card: { image?: string; front: string; id: string }) {
  const stored = (card.image ?? "").trim();
  if (stored.startsWith("ill:")) return toDataUri(sceneFor(stored.slice(4), card.front));
  const safe = sanitizeImage(stored);
  if (safe && !safe.startsWith("ill:")) return safe;
  return toDataUri(sceneFor(slugWord(card.front) || slugWord(card.id), card.front));
}
