import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { assertRole } from "@/lib/auth";
import { handle, bad } from "@/lib/api";
import { applyPromotion } from "@/lib/promotions";
import { ensurePromoSchema } from "@/lib/schema";

type Ctx = { params: Promise<{ id: string }> };

/** Arrête une promotion en cours (ou prévue). */
export const DELETE = handle(async (_req: Request, ctx: Ctx) => {
  await assertRole(["admin"]);
  const id = Number((await ctx.params).id);
  await sql`update promotions set active = false where id = ${id}`;
  return NextResponse.json({ ok: true });
});

/** Réactive une promotion arrêtée (si sa date limite n'est pas passée). */
export const PATCH = handle(async (_req: Request, ctx: Ctx) => {
  await assertRole(["admin"]);
  await ensurePromoSchema();
  const id = Number((await ctx.params).id);
  const [row] = await sql`update promotions set active = true where id = ${id} and ends_at > now() returning id`;
  if (!row) bad("Date limite dépassée : dupliquez la promo avec de nouvelles dates");
  return NextResponse.json({ ok: true });
});

/** Applique la promo en caisse pour un client (ou sans carte si la promo le permet). */
export const POST = handle(async (req: Request, ctx: Ctx) => {
  const staff = await assertRole(["admin", "staff"]);
  const id = Number((await ctx.params).id);
  const { customerId } = await req.json().catch(() => ({}));
  try {
    return NextResponse.json(await applyPromotion(id, customerId ? Number(customerId) : null, staff.id));
  } catch (err) {
    if (err instanceof Error && err.constructor === Error) bad(err.message);
    throw err;
  }
});
