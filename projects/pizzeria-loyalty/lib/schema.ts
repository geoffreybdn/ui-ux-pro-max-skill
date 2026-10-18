import { sql } from "./db";

let promoReady: Promise<void> | null = null;

/**
 * Ajoute à la volée les colonnes v6 de « promotions » si la base n'a pas encore été migrée
 * (même contenu que db/schema.sql). Une seule vérification par instance serveur.
 */
export function ensurePromoSchema() {
  promoReady ??= (async () => {
    const [r] = await sql<{ n: number }>`
      select count(*)::int as n from information_schema.columns
      where table_name = 'promotions' and column_name in ('kind', 'channel', 'value', 'buy_qty', 'get_qty', 'item', 'conditions',
        'min_amount', 'valid_days', 'daily_start', 'daily_end', 'once_per_customer', 'max_uses', 'uses', 'details')`;
    const [t] = await sql<{ n: number }>`select count(*)::int as n from information_schema.tables where table_name = 'promotion_redemptions'`;
    if (r.n === 15 && t.n === 1) return;
    await sql`alter table promotions add column if not exists kind text not null default 'stamps'`;
    await sql`alter table promotions add column if not exists channel text not null default 'all'`;
    await sql`alter table promotions add column if not exists value numeric(8, 2) not null default 0`;
    await sql`alter table promotions add column if not exists buy_qty integer not null default 1`;
    await sql`alter table promotions add column if not exists get_qty integer not null default 1`;
    await sql`alter table promotions add column if not exists item text not null default 'pizza'`;
    await sql`alter table promotions add column if not exists conditions text`;
    await sql`alter table promotions add column if not exists min_amount numeric(8, 2) not null default 0`;
    await sql`alter table promotions add column if not exists valid_days integer[]`;
    await sql`alter table promotions add column if not exists daily_start time`;
    await sql`alter table promotions add column if not exists daily_end time`;
    await sql`alter table promotions add column if not exists once_per_customer boolean not null default false`;
    await sql`alter table promotions add column if not exists max_uses integer`;
    await sql`alter table promotions add column if not exists uses integer not null default 0`;
    await sql`alter table promotions add column if not exists details text`;
    await sql`create table if not exists promotion_redemptions (
        id           serial primary key,
        promotion_id integer not null references promotions(id) on delete cascade,
        customer_id  integer references customers(id) on delete set null,
        staff_id     integer references customers(id) on delete set null,
        once_key     text unique,
        created_at   timestamptz not null default now()
      )`;
    await sql`create index if not exists promotion_redemptions_customer_idx on promotion_redemptions (customer_id)`;
  })().catch((err) => {
    promoReady = null;
    throw err;
  });
  return promoReady;
}
