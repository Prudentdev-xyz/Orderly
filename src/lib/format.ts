// Small formatting helpers shared by the seller app and the store.

// Nigerian numbers: "0803 123 4567", "2348031234567" or "+234 803..." all
// become "+2348031234567". Returns null when it is not a phone number.
export function normalizePhone(input: string): string | null {
  const digits = input.replace(/[^\d+]/g, "");
  let n = digits;
  if (/^0\d{10}$/.test(n)) n = `+234${n.slice(1)}`;
  else if (/^234\d{10}$/.test(n)) n = `+${n}`;
  else if (/^\d{10}$/.test(n) && /^[789]/.test(n)) n = `+234${n}`;
  return /^\+[0-9]{7,15}$/.test(n) ? n : null;
}

// "+2348031234567" -> "0803 123 4567" for display.
export function displayPhone(e164: string | null | undefined): string {
  if (!e164) return "";
  const m = /^\+234(\d{3})(\d{3})(\d{4})$/.exec(e164);
  return m ? `0${m[1]} ${m[2]} ${m[3]}` : e164;
}

const RESERVED = new Set([
  "app", "api", "login", "logout", "admin", "o", "s", "store", "stores",
  "orderly", "www", "help", "support",
]);

// Store name -> store link slug. Matches the stores.slug check in the schema.
export function slugify(name: string): string {
  let s = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "");
  if (s.length < 3 || RESERVED.has(s)) s = `${s || "my"}-shop`.replace(/^-/, "");
  return s;
}

// Prices are whole kobo in the database; sellers type naira.
export function formatNaira(kobo: number): string {
  const naira = kobo / 100;
  return `₦${naira.toLocaleString("en-NG", {
    minimumFractionDigits: Number.isInteger(naira) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

// "15,000" or "15000.50" -> 1500050 kobo. Null when it is not a price.
export function nairaToKobo(input: string): number | null {
  const clean = input.replace(/[₦,\s]/g, "");
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(clean)) return null;
  const [whole, frac = ""] = clean.split(".");
  return Number(whole) * 100 + Number(frac.padEnd(2, "0"));
}
