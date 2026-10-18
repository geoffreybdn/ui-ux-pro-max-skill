import { NextResponse } from "next/server";
import { assertRole } from "@/lib/auth";
import { handle } from "@/lib/api";
import { getLiveOffers } from "@/lib/promotions";

/** Promos applicables en caisse (sur place ou partout) pour le client scanné. */
export const GET = handle(async (req: Request) => {
  await assertRole(["admin", "staff"]);
  const id = Number(new URL(req.url).searchParams.get("customerId")) || null;
  return NextResponse.json({ promotions: await getLiveOffers(id, "onsite") });
});
