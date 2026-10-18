import { sql, type Promotion } from "./db";
import { creditStamps } from "./loyalty";
import { promoBenefit, promoOpenNow } from "./program";
import { ensurePromoSchema } from "./schema";

export type LivePromo = Promotion & { used: boolean; open_now: boolean };

/** Promos d'offres en cours (dates OK), avec « déjà utilisée » pour ce client et « valable à cette heure-ci ». */
export async function getLiveOffers(customerId: number | null, channel?: "onsite" | "delivery"): Promise<LivePromo[]> {
  await ensurePromoSchema();
  const rows = await sql<Promotion & { used: boolean }>`
    select p.*,
      (p.once_per_customer and ${customerId}::int is not null and exists (
        select 1 from promotion_redemptions r where r.promotion_id = p.id and r.customer_id = ${customerId}::int)) as used
    from promotions p
    where p.active and p.kind <> 'stamps' and p.starts_at <= now() and p.ends_at > now()
      and (p.max_uses is null or p.uses < p.max_uses)
      and (${channel ?? null}::text is null or p.channel in ('all', ${channel ?? "all"}))
    order by p.ends_at asc`;
  return rows.map((p) => ({ ...p, open_now: promoOpenNow(p) }));
}

/** Applique une promo en caisse (trace l'utilisation ; « 1 fois par client » et maximum garantis même en cas de double clic). */
export async function applyPromotion(promoId: number, customerId: number | null, staffId: number) {
  await ensurePromoSchema();
  const [p] = await sql<Promotion>`
    select * from promotions where id = ${promoId} and active and kind <> 'stamps' and starts_at <= now() and ends_at > now()`;
  if (!p) throw new Error("Promotion terminée ou introuvable");
  if (!promoOpenNow(p)) throw new Error("Promotion pas valable à ce jour / cette heure");
  if ((p.once_per_customer || p.kind === "bonus") && !customerId) throw new Error("Scannez d'abord la carte du client");
  // Les tampons bonus ne sont crédités qu'une fois par client, même sans la case « 1 fois par client ».
  const once = p.once_per_customer || p.kind === "bonus";
  try {
    const [row] = await sql<{ id: number }>`
      with upd as (
        update promotions set uses = uses + 1
        where id = ${p.id} and (max_uses is null or uses < max_uses)
        returning id
      )
      insert into promotion_redemptions (promotion_id, customer_id, staff_id, once_key)
      select id, ${customerId}, ${staffId}, ${once ? `${p.id}:${customerId}` : null} from upd
      returning id`;
    if (!row) throw new Error("Nombre maximum d'utilisations atteint");
  } catch (err) {
    if (String(err).includes("once_key")) throw new Error("Déjà utilisée par ce client");
    throw err;
  }
  let stampsBalance: number | null = null;
  if (p.kind === "bonus" && customerId && Number(p.value) > 0) {
    stampsBalance = await creditStamps(customerId, "bonus", Math.round(Number(p.value)), `Promo : ${p.title}`);
  }
  return { title: p.title, benefit: promoBenefit(p), stampsBalance };
}
