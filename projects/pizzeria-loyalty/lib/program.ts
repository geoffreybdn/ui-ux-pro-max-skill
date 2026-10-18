// Règles pures de la carte à tampons (utilisables côté serveur ET navigateur).
import type { Settings } from "./settings";

export type StampRule = "quantity" | "visit";
type StampConfig = Settings["stamps"];

/** Tampons réellement crédités pour un nombre choisi en caisse : plafond par passage puis promo. */
export function applyPromo(s: StampConfig, count: number, promoMultiplier: number) {
  let base = Math.max(0, Math.trunc(count));
  if (s.maxPerVisit > 0) base = Math.min(base, s.maxPerVisit);
  return base > 0 ? Math.max(base, Math.floor(base * promoMultiplier)) : 0;
}

/** Position sur la carte : récompenses disponibles + tampons de la carte en cours. */
export function cardState(stamps: number, required: number) {
  const available = Math.floor(stamps / required);
  const onCard = stamps - available * required;
  return { available, onCard, remaining: required - onCard };
}

/** Colonnes de la grille : 6 → une ligne, 8 → 2×4, 10 → 2×5, 12 → 2×6… */
export function stampCols(required: number) {
  return required <= 6 ? required : Math.min(6, Math.ceil(required / 2));
}

export function plural(n: number, word: string) {
  return `${n} ${word}${Math.abs(n) > 1 ? "s" : ""}`;
}

export function ruleLabel(s: StampConfig) {
  if (s.rule === "quantity") return `1 tampon par ${s.unitLabel}`;
  return s.minAmount > 0 ? `1 tampon par commande dès ${formatEuros(s.minAmount * 100)}` : "1 tampon par passage";
}

export function formatEuros(cents: number) {
  return (cents / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
}

/** Remplace {variable} dans un modèle de notification. */
export function renderTemplate(tpl: string, vars: Record<string, string | number>) {
  return tpl.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

/**
 * Valide et formate un numéro de téléphone. France : 06 12 34 56 78 (accepte +33 / 0033 / espaces, points, tirets).
 * Autres pays : format international +XXXXXXXX (8 à 15 chiffres). Renvoie null si invalide.
 */
export function normalizePhone(input: string): string | null {
  const raw = input.replace(/[\s.\-()]/g, "");
  const fr = raw.match(/^(?:\+33|0033|0)([1-9]\d{8})$/);
  if (fr) return ("0" + fr[1]).replace(/(\d{2})(?=\d)/g, "$1 ");
  if (/^(\+|00)[1-9]\d{7,14}$/.test(raw)) return raw.replace(/^00/, "+");
  return null;
}

export function firstName(name: string) {
  return name.trim().split(/\s+/)[0] || name;
}

// ─── Codes promo ───

export type CouponKind = "bogo" | "percent" | "amount" | "free_item" | "stamps" | "custom";

export type Coupon = {
  id: number;
  code: string;
  title: string;
  kind: CouponKind;
  value: number;
  buy_qty: number;
  get_qty: number;
  item: string;
  min_amount: number;
  conditions: string | null;
  once_per_customer: boolean;
  max_uses: number | null;
  uses: number;
  valid_days: number[] | null;
  starts_at: string;
  ends_at: string | null;
  active: boolean;
  show_in_app: boolean;
};

export const COUPON_KINDS: { value: CouponKind; label: string }[] = [
  { value: "bogo", label: "X achetée(s) = Y offerte(s)" },
  { value: "percent", label: "Réduction en %" },
  { value: "amount", label: "Réduction en €" },
  { value: "free_item", label: "Produit offert" },
  { value: "stamps", label: "Tampons bonus" },
  { value: "custom", label: "Offre libre" },
];

export const WEEKDAYS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];

const pluralWord = (n: number, w: string) => (n > 1 ? `${w}s` : w);

/** Description courte de l'avantage (ex. « 1 pizza achetée = 1 pizza offerte »). */
export function couponBenefit(c: Pick<Coupon, "kind" | "value" | "buy_qty" | "get_qty" | "item" | "title">) {
  const item = c.item || "pizza";
  switch (c.kind) {
    case "bogo":
      return `${c.buy_qty} ${pluralWord(c.buy_qty, item)} achetée${c.buy_qty > 1 ? "s" : ""} = ${c.get_qty} ${pluralWord(c.get_qty, item)} offerte${c.get_qty > 1 ? "s" : ""}`;
    case "percent":
      return `-${Number(c.value)} % ${c.item ? `sur ${c.item}` : "sur la commande"}`;
    case "amount":
      return `-${formatEuros(Number(c.value) * 100)} ${c.item ? `sur ${c.item}` : "sur la commande"}`;
    case "free_item":
      return `${c.item || "Produit"} offert(e)`;
    case "stamps":
      return `+${plural(Number(c.value), "tampon")} sur la carte`;
    default:
      return c.title;
  }
}

/** Conditions lisibles : jours, minimum de commande, dates, limite par client. */
export function couponConditions(c: Pick<Coupon, "min_amount" | "valid_days" | "ends_at" | "once_per_customer" | "conditions">) {
  const parts: string[] = [];
  if (c.valid_days?.length && c.valid_days.length < 7) parts.push(`le ${c.valid_days.map((d) => WEEKDAYS[d - 1]).join(", ")}`);
  if (Number(c.min_amount) > 0) parts.push(`dès ${formatEuros(Number(c.min_amount) * 100)} de commande`);
  if (c.ends_at) parts.push(`jusqu'au ${new Date(c.ends_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}`);
  parts.push(c.once_per_customer ? "1 fois par client" : "utilisable plusieurs fois");
  if (c.conditions) parts.push(c.conditions);
  return parts.join(" · ");
}

const hm = (t: string) => t.slice(0, 5).replace(":", "h");

// ─── Promotions (tampons multipliés ou offre, sur place et/ou en livraison) ───

export type PromoKind = "stamps" | "bonus" | Exclude<CouponKind, "stamps">;
export type PromoChannel = "all" | "onsite" | "delivery";

export const PROMO_KINDS: { value: PromoKind; label: string }[] = [
  { value: "bogo", label: "X achetée(s) = Y offerte(s)" },
  { value: "percent", label: "Réduction en %" },
  { value: "amount", label: "Réduction en €" },
  { value: "free_item", label: "Produit offert" },
  { value: "bonus", label: "Tampons bonus offerts" },
  { value: "custom", label: "✍️ Promo personnalisée (vous écrivez l'offre)" },
  { value: "stamps", label: "Tampons multipliés (x2, x3)" },
];

export const PROMO_CHANNELS: { value: PromoChannel; label: string; short: string }[] = [
  { value: "all", label: "Sur place et en livraison", short: "Sur place & livraison" },
  { value: "onsite", label: "Sur place uniquement", short: "Sur place uniquement" },
  { value: "delivery", label: "En livraison uniquement (commande en ligne)", short: "Livraison uniquement" },
];

type PromoLike = { kind: PromoKind; value: number | string; buy_qty: number; get_qty: number; item: string; title: string; multiplier: number | string; details?: string | null };

/** Avantage de la promo en clair (ex. « 1 pizza achetée = 1 pizza offerte », « Tampons x2 »). */
export function promoBenefit(p: PromoLike) {
  if (p.kind === "stamps") return `Tampons x${Number(p.multiplier)} sur vos achats`;
  if (p.kind === "custom") return p.details?.trim() || p.title;
  if (p.kind === "bonus") return `+${plural(Number(p.value), "tampon")} offert${Number(p.value) > 1 ? "s" : ""} sur votre carte`;
  return couponBenefit({ ...p, kind: p.kind as CouponKind, value: Number(p.value) });
}

export function channelLabel(c: PromoChannel) {
  return PROMO_CHANNELS.find((x) => x.value === c)?.short ?? "";
}

/** Texte par défaut de la notification de lancement. */
export function promoNotificationBody(
  p: PromoLike & { channel: PromoChannel; ends_at: string | Date; valid_days?: number[] | null; daily_start?: string | null; daily_end?: string | null }
) {
  const until = new Date(p.ends_at).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Paris" });
  const where = p.kind === "stamps" ? "" : p.channel === "onsite" ? " sur place uniquement" : p.channel === "delivery" ? " en livraison uniquement" : " sur place et en livraison";
  const when = [
    p.valid_days?.length && p.valid_days.length < 7 ? `le ${p.valid_days.map((d) => WEEKDAYS[d - 1]).join(", ")}` : "",
    p.daily_start && p.daily_end ? `de ${hm(p.daily_start)} à ${hm(p.daily_end)}` : "",
  ].filter(Boolean).join(" ");
  return `${promoBenefit(p)}${where}${when ? ` ${when}` : ""}, jusqu'au ${until} !`;
}


type PromoRules = { min_amount: number | string; valid_days: number[] | null; daily_start: string | null; daily_end: string | null; once_per_customer: boolean; max_uses: number | null; conditions: string | null };

/** Conditions lisibles d'une promo (jours, horaires, minimum, limite par client…). */
export function promoConditions(p: PromoRules) {
  const parts: string[] = [];
  if (p.valid_days?.length && p.valid_days.length < 7) parts.push(`le ${p.valid_days.map((d) => WEEKDAYS[d - 1]).join(", ")}`);
  if (p.daily_start && p.daily_end) parts.push(`de ${hm(p.daily_start)} à ${hm(p.daily_end)}`);
  if (Number(p.min_amount) > 0) parts.push(`dès ${formatEuros(Number(p.min_amount) * 100)} de commande`);
  if (p.once_per_customer) parts.push("1 fois par client");
  if (p.max_uses) parts.push(`dans la limite de ${p.max_uses} utilisations`);
  if (p.conditions) parts.push(p.conditions);
  return parts.join(" · ");
}

/** La promo s'applique-t-elle à cet instant (jour de la semaine + plage horaire, heure de Paris) ? */
export function promoOpenNow(p: Pick<PromoRules, "valid_days" | "daily_start" | "daily_end">, now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false })
      .formatToParts(now).map((x) => [x.type, x.value])
  );
  const day = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(parts.weekday) + 1;
  if (p.valid_days?.length && !p.valid_days.includes(day)) return false;
  if (p.daily_start && p.daily_end) {
    const cur = `${parts.hour === "24" ? "00" : parts.hour}:${parts.minute}`;
    const a = p.daily_start.slice(0, 5), b = p.daily_end.slice(0, 5);
    return a <= b ? cur >= a && cur < b : cur >= a || cur < b; // plage qui passe minuit (ex. 22h → 2h)
  }
  return true;
}
