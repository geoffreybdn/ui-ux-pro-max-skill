"use client";

import { useEffect, useMemo, useState } from "react";
import { Bell, Copy, Flame, MapPin, Play, Truck } from "lucide-react";
import { api } from "@/components/useApi";
import type { Promotion } from "@/lib/db";
import { PROMO_CHANNELS, PROMO_KINDS, WEEKDAYS, channelLabel, promoBenefit, promoConditions, promoNotificationBody, type PromoChannel, type PromoKind } from "@/lib/program";

function toLocalInput(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function status(p: Promotion) {
  const now = Date.now();
  if (!p.active) return <span className="badge">Arrêtée</span>;
  if (new Date(p.starts_at).getTime() > now) return <span className="badge">Programmée</span>;
  if (new Date(p.ends_at).getTime() < now) return <span className="badge">Terminée</span>;
  return <span className="badge badge-hot">En cours</span>;
}

const fmt = (d: string) => new Date(d).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });

/** Préréglages en un clic. */
const PRESETS: { label: string; values: Partial<Form> }[] = [
  { label: "✍️ Promo personnalisée", values: { kind: "custom", channel: "all", details: "", title: "" } },
  { label: "1 achetée = 1 offerte (livraison)", values: { kind: "bogo", channel: "delivery", buyQty: "1", getQty: "1", item: "pizza", title: "1 pizza achetée = 1 offerte en livraison 🛵" } },
  { label: "1 achetée = 1 offerte (sur place)", values: { kind: "bogo", channel: "onsite", buyQty: "1", getQty: "1", item: "pizza", title: "1 pizza achetée = 1 offerte sur place 🍕" } },
  { label: "2 achetées = 1 offerte", values: { kind: "bogo", channel: "all", buyQty: "2", getQty: "1", item: "pizza", title: "2 pizzas achetées = la 3e offerte 🍕" } },
  { label: "-20 % en livraison", values: { kind: "percent", channel: "delivery", value: "20", item: "", title: "-20 % sur votre commande en livraison 🛵" } },
  { label: "Happy hour -10 € (18h-20h)", values: { kind: "amount", channel: "all", value: "10", item: "", minAmount: "30", dailyStart: "18:00", dailyEnd: "20:00", title: "Happy hour : -10 € dès 30 € 🍕" } },
  { label: "+2 tampons offerts", values: { kind: "bonus", channel: "onsite", value: "2", oncePerCustomer: true, title: "2 tampons offerts sur votre carte 🎁" } },
  { label: "Tampons doublés", values: { kind: "stamps", multiplier: "2", title: "Tampons doublés ce week-end 🔥" } },
];

type Form = {
  kind: PromoKind; channel: PromoChannel; title: string; message: string; multiplier: string;
  value: string; buyQty: string; getQty: string; item: string; conditions: string; startsAt: string; endsAt: string;
  details: string; validDays: number[]; dailyStart: string; dailyEnd: string; minAmount: string; oncePerCustomer: boolean; maxUses: string;
};

const RULES_DEFAULT = { validDays: [] as number[], dailyStart: "", dailyEnd: "", minAmount: "", oncePerCustomer: false, maxUses: "", conditions: "" };

export function Promotions() {
  const [promos, setPromos] = useState<Promotion[]>([]);
  const [msg, setMsg] = useState<{ kind: string; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<Form>(() => {
    const now = new Date();
    return {
      kind: "bogo", channel: "delivery", title: "1 pizza achetée = 1 offerte en livraison 🛵", message: "", multiplier: "2",
      value: "10", buyQty: "1", getQty: "1", item: "pizza", details: "", ...RULES_DEFAULT, oncePerCustomer: true,
      startsAt: toLocalInput(now), endsAt: toLocalInput(new Date(now.getTime() + 3 * 86400_000)),
    };
  });

  const load = () => api<{ promotions: Promotion[] }>("/api/admin/promotions").then((r) => setPromos(r.promotions));
  useEffect(() => { load(); }, []);

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const preview = useMemo(() => {
    const p = {
      kind: form.kind, channel: form.channel, value: form.value, buy_qty: Number(form.buyQty) || 1, get_qty: Number(form.getQty) || 1,
      item: form.item, title: form.title, multiplier: form.multiplier, details: form.details, ends_at: form.endsAt ? new Date(form.endsAt) : new Date(),
      valid_days: form.validDays, daily_start: form.dailyStart || null, daily_end: form.dailyEnd || null,
    };
    return { benefit: promoBenefit(p), body: form.message || promoNotificationBody(p) };
  }, [form]);

  const startsNow = new Date(form.startsAt).getTime() <= Date.now() + 60_000;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const r = await api<{ notified: number; started: boolean }>("/api/admin/promotions", {
        body: { ...form, oncePerCustomer: form.kind === "bonus" || form.oncePerCustomer, startsAt: new Date(form.startsAt).toISOString(), endsAt: new Date(form.endsAt).toISOString() },
      });
      setMsg({
        kind: "success",
        text: r.started
          ? `Promotion lancée — notification envoyée à ${r.notified} appareil(s).`
          : `Promotion programmée : les clients seront notifiés automatiquement le ${fmt(new Date(form.startsAt).toISOString())}.`,
      });
      load();
    } catch (err) {
      setMsg({ kind: "error", text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  }

  async function reactivate(id: number) {
    try {
      await api(`/api/admin/promotions/${id}`, { method: "PATCH" });
      load();
    } catch (err) {
      alert((err as Error).message);
    }
  }

  function duplicate(p: Promotion) {
    const now = new Date();
    const length = Math.max(3600_000, new Date(p.ends_at).getTime() - new Date(p.starts_at).getTime());
    setForm({
      kind: p.kind, channel: p.channel, title: p.title, message: p.message ?? "", multiplier: String(Number(p.multiplier)),
      details: p.details ?? "", value: String(Number(p.value)), buyQty: String(p.buy_qty), getQty: String(p.get_qty), item: p.item, conditions: p.conditions ?? "",
      validDays: p.valid_days ?? [], dailyStart: p.daily_start?.slice(0, 5) ?? "", dailyEnd: p.daily_end?.slice(0, 5) ?? "",
      minAmount: Number(p.min_amount) > 0 ? String(Number(p.min_amount)) : "", oncePerCustomer: p.once_per_customer,
      maxUses: p.max_uses ? String(p.max_uses) : "",
      startsAt: toLocalInput(now), endsAt: toLocalInput(new Date(now.getTime() + length)),
    });
    setMsg({ kind: "info", text: "Promo copiée dans le formulaire : ajustez les dates puis lancez-la." });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function stop(id: number) {
    if (!confirm("Arrêter cette promotion ?")) return;
    await api(`/api/admin/promotions/${id}`, { method: "DELETE" });
    load();
  }

  const isOffer = form.kind !== "stamps";

  return (
    <div className="stack">
      <h1>Promotions</h1>
      <form className="card stack" onSubmit={submit}>
        <h2><Flame size={20} style={{ verticalAlign: "-3px" }} /> Nouvelle promotion</h2>
        {msg && <div className={`alert alert-${msg.kind}`} role="status">{msg.text}</div>}

        <div className="promo-presets" aria-label="Modèles rapides">
          {PRESETS.map((p) => (
            <button key={p.label} type="button" className="btn btn-sm" onClick={() => setForm((f) => ({ ...f, ...RULES_DEFAULT, ...p.values }))}>{p.label}</button>
          ))}
        </div>

        <div className="grid">
          <label>Type de promotion
            <select value={form.kind} onChange={set("kind")}>
              {PROMO_KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
            </select>
          </label>
          {form.kind === "stamps" && (
            <label>Multiplicateur
              <select value={form.multiplier} onChange={set("multiplier")}>
                <option value="2">x2 — tampons doublés</option>
                <option value="3">x3 — tampons triplés</option>
              </select>
            </label>
          )}
          {form.kind === "bogo" && (
            <>
              <label>Achetée(s)<input className="input" type="number" min={1} max={20} value={form.buyQty} onChange={set("buyQty")} required /></label>
              <label>Offerte(s)<input className="input" type="number" min={1} max={20} value={form.getQty} onChange={set("getQty")} required /></label>
            </>
          )}
          {form.kind === "percent" && <label>Réduction (%)<input className="input" type="number" min={1} max={100} value={form.value} onChange={set("value")} required /></label>}
          {form.kind === "bonus" && <label>Tampons offerts<input className="input" type="number" min={1} max={20} value={form.value} onChange={set("value")} required /></label>}
          {form.kind === "amount" && <label>Réduction (€)<input className="input" type="number" min={0.5} step={0.5} max={500} value={form.value} onChange={set("value")} required /></label>}
          {isOffer && form.kind !== "custom" && form.kind !== "bonus" && (
            <label>Produit <span className="hint">{form.kind === "percent" || form.kind === "amount" ? "(vide = toute la commande)" : ""}</span>
              <input className="input" value={form.item} onChange={set("item")} placeholder="pizza" required={form.kind === "bogo" || form.kind === "free_item"} />
            </label>
          )}
        </div>

        {form.kind === "custom" && (
          <label>
            Votre promotion <span className="hint">(écrivez l&apos;offre telle que les clients la verront)</span>
            <textarea rows={3} value={form.details} onChange={set("details")} maxLength={300} required
              placeholder="Ex. Pour 2 pizzas achetées, le tiramisu maison est offert · Menu étudiant à 9,90 € le midi · Boisson offerte pour toute commande en livraison…" />
          </label>
        )}

        {isOffer && (
          <fieldset className="promo-channels">
            <legend>Où la promo est valable</legend>
            {PROMO_CHANNELS.filter((c) => form.kind !== "bonus" || c.value !== "delivery").map((c) => (
              <label key={c.value} className={`promo-channel ${form.channel === c.value ? "is-on" : ""}`}>
                <input type="radio" name="channel" value={c.value} checked={form.channel === c.value} onChange={set("channel")} />
                {c.value === "delivery" ? <Truck size={18} /> : c.value === "onsite" ? <MapPin size={18} /> : <Flame size={18} />} {c.label}
              </label>
            ))}
          </fieldset>
        )}

        <div className="grid">
          <label>Date de lancement<input className="input" type="datetime-local" value={form.startsAt} onChange={set("startsAt")} required /></label>
          <label>Date limite<input className="input" type="datetime-local" value={form.endsAt} onChange={set("endsAt")} required /></label>
        </div>

        <label>Titre (affiché aux clients et titre de la notification)<input className="input" value={form.title} onChange={set("title")} maxLength={80} required /></label>
        {isOffer && (
          <details className="promo-rules" open>
            <summary><b>Conditions</b> <span className="hint">(comme les codes promo — tout est facultatif)</span></summary>
            <div className="stack" style={{ marginTop: 10 }}>
              <div>
                <div className="small" style={{ fontWeight: 700, marginBottom: 6 }}>Jours de la semaine <span className="hint">(aucun coché = tous les jours)</span></div>
                <div className="promo-days">
                  {WEEKDAYS.map((d, i) => {
                    const on = form.validDays.includes(i + 1);
                    return (
                      <label key={d} className={`promo-day ${on ? "is-on" : ""}`}>
                        <input type="checkbox" checked={on} onChange={() => setForm((f) => ({ ...f, validDays: on ? f.validDays.filter((x) => x !== i + 1) : [...f.validDays, i + 1] }))} />
                        {d.slice(0, 3)}
                      </label>
                    );
                  })}
                </div>
              </div>
              <div className="grid">
                <label>Tous les jours de <input className="input" type="time" value={form.dailyStart} onChange={set("dailyStart")} /></label>
                <label>à <input className="input" type="time" value={form.dailyEnd} onChange={set("dailyEnd")} /></label>
                <label>Commande minimum (€)<input className="input" type="number" min={0} step={1} value={form.minAmount} onChange={set("minAmount")} placeholder="0" /></label>
                <label>Nombre max d&apos;utilisations <span className="hint">(vide = illimité)</span><input className="input" type="number" min={1} value={form.maxUses} onChange={set("maxUses")} /></label>
              </div>
              <label className="row" style={{ flexDirection: "row", gap: 8, alignItems: "center", fontWeight: 600 }}>
                <input type="checkbox" style={{ width: "auto" }} checked={form.kind === "bonus" || form.oncePerCustomer} disabled={form.kind === "bonus"}
                  onChange={(e) => setForm((f) => ({ ...f, oncePerCustomer: e.target.checked }))} />
                1 utilisation par client <span className="hint">(appliquée en caisse sur la carte du client)</span>
              </label>
              <label>Autres conditions <span className="hint">(texte libre)</span>
                <input className="input" value={form.conditions} onChange={set("conditions")} placeholder="Hors boissons · sur la moins chère" maxLength={200} />
              </label>
            </div>
          </details>
        )}
        <label>
          Message de la notification <span className="hint">(facultatif — sinon le texte ci-dessous)</span>
          <textarea rows={2} value={form.message} onChange={set("message")} maxLength={200} placeholder={preview.body} />
        </label>

        <div className="notif-preview" aria-label="Aperçu de la notification">
          <img src="/app-icons/alabella-192.png" alt="" width={36} height={36} />
          <div><b>{form.title || "Titre"}</b><div className="small">{preview.body}</div></div>
        </div>

        <button className="btn btn-primary" disabled={busy}>
          <Bell size={18} /> {busy ? "Envoi…" : startsNow ? "Lancer maintenant et notifier les clients" : "Programmer la promotion"}
        </button>
        <p className="small muted" style={{ margin: 0 }}>
          {startsNow
            ? "La notification part tout de suite à tous les clients abonnés."
            : "La notification partira automatiquement à la date de lancement. La promo disparaît d'elle-même à la date limite."}
        </p>
      </form>

      <section className="card table-wrap">
        <table>
          <thead><tr><th>Promo</th><th>Où</th><th>Période</th><th>Utilisations</th><th>Statut</th><th /></tr></thead>
          <tbody>
            {promos.map((p) => (
              <tr key={p.id}>
                <td><b>{p.title}</b><div className="small muted">{promoBenefit(p)}</div>
                  {p.kind !== "stamps" && promoConditions(p) && <div className="small muted">{promoConditions(p)}</div>}</td>
                <td className="small">{p.kind === "stamps" ? "En caisse" : channelLabel(p.channel)}</td>
                <td className="small">{fmt(p.starts_at)} →<br />{fmt(p.ends_at)}</td>
                <td className="small">{p.kind === "stamps" ? "—" : `${p.uses ?? 0}${p.max_uses ? ` / ${p.max_uses}` : ""}`}</td>
                <td>{status(p)}{p.notified_at && <div className="small muted">🔔 notifiée</div>}</td>
                <td>
                  <div className="row" style={{ gap: 6, flexWrap: "nowrap" }}>
                    {p.active && new Date(p.ends_at).getTime() > Date.now() && <button className="btn btn-sm" onClick={() => stop(p.id)}>Arrêter</button>}
                    {!p.active && new Date(p.ends_at).getTime() > Date.now() && <button className="btn btn-sm" onClick={() => reactivate(p.id)}><Play size={14} /> Réactiver</button>}
                    <button className="btn btn-sm" onClick={() => duplicate(p)} title="Dupliquer"><Copy size={14} /> Dupliquer</button>
                  </div>
                </td>
              </tr>
            ))}
            {promos.length === 0 && <tr><td colSpan={6} className="muted small">Aucune promotion pour l&apos;instant.</td></tr>}
          </tbody>
        </table>
      </section>
    </div>
  );
}
