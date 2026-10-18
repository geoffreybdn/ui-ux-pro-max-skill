"use client";

import { useCallback, useEffect, useState } from "react";
import { Flame } from "lucide-react";
import { api } from "@/components/useApi";
import type { LivePromo } from "@/lib/promotions";
import { channelLabel, promoBenefit, promoConditions } from "@/lib/program";

/**
 * Promos en cours applicables en caisse (sans code) : l'équipe les applique au client scanné.
 * Les promos « 1 fois par client » et les tampons bonus exigent une carte client.
 */
export function PromoApplyBox({ customerId, customerName, onStamps }: { customerId?: number; customerName?: string; onStamps?: (balance: number) => void }) {
  const [promos, setPromos] = useState<LivePromo[] | null>(null);
  const [msg, setMsg] = useState<{ kind: string; text: string } | null>(null);
  const [busy, setBusy] = useState<number | null>(null);

  const load = useCallback(() => {
    api<{ promotions: LivePromo[] }>(`/api/admin/promotions/live${customerId ? `?customerId=${customerId}` : ""}`)
      .then((r) => setPromos(r.promotions))
      .catch(() => setPromos([]));
  }, [customerId]);
  useEffect(load, [load]);

  async function apply(p: LivePromo) {
    if (!confirm(`Appliquer « ${p.title} »${customerName ? ` pour ${customerName}` : ""} ?`)) return;
    setBusy(p.id);
    setMsg(null);
    try {
      const r = await api<{ benefit: string; stampsBalance: number | null }>(`/api/admin/promotions/${p.id}`, { body: { customerId } });
      if (r.stampsBalance !== null && onStamps) onStamps(r.stampsBalance);
      setMsg({ kind: "success", text: `Promo appliquée ✔ ${r.benefit}` });
      load();
    } catch (err) {
      setMsg({ kind: "error", text: (err as Error).message });
    } finally {
      setBusy(null);
    }
  }

  if (!promos || promos.length === 0) return null;

  return (
    <div className="card stack">
      <h3 style={{ margin: 0 }}><Flame size={18} style={{ verticalAlign: "-3px" }} /> Promos en cours (sans code)</h3>
      {msg && <div className={`alert alert-${msg.kind} small`} role="status">{msg.text}</div>}
      {promos.map((p) => {
        const needsCard = (p.once_per_customer || p.kind === "bonus") && !customerId;
        const disabled = busy !== null || p.used || !p.open_now || needsCard;
        return (
          <div key={p.id} className="promo-apply">
            <div>
              <b>{promoBenefit(p)}</b>
              <div className="small muted">{[channelLabel(p.channel), promoConditions(p)].filter(Boolean).join(" · ")}</div>
              {p.used && <div className="small"><b>Déjà utilisée par ce client</b></div>}
              {!p.open_now && <div className="small">Pas valable à ce jour / cette heure</div>}
              {needsCard && <div className="small">Scannez la carte du client pour l&apos;appliquer</div>}
            </div>
            <button className="btn btn-sm btn-primary" disabled={disabled} onClick={() => apply(p)}>
              {busy === p.id ? "…" : "Appliquer"}
            </button>
          </div>
        );
      })}
    </div>
  );
}
