"use client";
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import Link from "next/link";
import { Check, ShieldCheck, Star, X } from "lucide-react";
import type { JobStatus, Quote, Worker } from "@/lib/domain";
import { isVetted } from "@/lib/domain";

import { cx, usd } from "@/lib/format";
export { cx, day, usd } from "@/lib/format";

const KIND = {
  primary: "bg-brand text-on-brand hover:bg-brand-hover",
  dark: "bg-ink text-bg hover:opacity-85",
  line: "border border-line bg-raise text-ink hover:border-ink/40",
  ghost: "text-ink hover:bg-panel",
  bad: "border border-line bg-raise text-bad hover:bg-bad-soft",
};
type Look = { kind?: keyof typeof KIND; small?: boolean };
const btn = ({ kind = "primary", small }: Look) =>
  cx("inline-flex items-center justify-center gap-2 rounded-xl font-semibold whitespace-nowrap transition disabled:opacity-45 active:scale-[.98]", small ? "min-h-10 px-3.5 text-sm" : "min-h-12 px-5", KIND[kind]);
export const Btn = ({ kind, small, className, ...p }: ComponentProps<"button"> & Look) => <button type="button" className={cx(btn({ kind, small }), className)} {...p} />;
export const BtnLink = ({ kind, small, className, ...p }: ComponentProps<typeof Link> & Look) => <Link className={cx(btn({ kind, small }), className as string)} {...p} />;

export const Chip = ({ on, className, ...p }: ComponentProps<"button"> & { on?: boolean }) => (
  <button type="button" aria-pressed={!!on} className={cx("min-h-11 rounded-xl border px-3 text-sm font-medium transition", on ? "border-brand bg-soft text-on-soft" : "border-line bg-raise hover:border-ink/40", className)} {...p} />
);

export const Logo = () => (
  <span className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight">
    <svg viewBox="0 0 32 32" className="size-8" aria-hidden><rect width="32" height="32" rx="9" fill="#1c3fc4" /><path fill="#fff" d="M16 16V7a9 9 0 0 0-9 9zM16 16h9a9 9 0 0 0-9-9zM16 16v9a9 9 0 0 0 9-9z" /><path fill="#ffc24b" d="M16 16H7a9 9 0 0 0 9 9z" /></svg>
    Helpful Muslims
  </span>
);

/** Quarter-circle craft tile, the brand's one pattern. */
export function Tiles({ className, id = "tiles" }: { className?: string; id?: string }) {
  return (
    <svg aria-hidden className={className} width="100%" height="100%">
      <defs><pattern id={id} width="96" height="96" patternUnits="userSpaceOnUse">
        <g fill="currentColor"><path d="M48 48V0a48 48 0 0 0-48 48z" opacity=".9" /><path d="M48 48h48A48 48 0 0 0 48 0z" opacity=".35" /><path d="M48 48v48a48 48 0 0 0 48-48z" opacity=".7" /><path d="M48 48H0a48 48 0 0 0 48 48z" opacity=".18" /></g>
      </pattern></defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

export function Avatar({ w, size = 44 }: { w: Pick<Worker, "name" | "hue">; size?: number }) {
  const init = w.name.split(" ").map((p) => p[0]).slice(0, 2).join("");
  return (
    <span aria-hidden className="grid shrink-0 place-items-center font-bold" style={{ width: size, height: size, fontSize: size * 0.36, borderRadius: size * 0.3, background: `hsl(${w.hue} 60% 88%)`, color: `hsl(${w.hue} 60% 24%)` }}>{init}</span>
  );
}
export const Rating = ({ w }: { w: Pick<Worker, "rating" | "reviews"> }) =>
  w.reviews ? <span className="inline-flex items-center gap-1 text-sm"><Star className="size-4 fill-sun text-sun" aria-hidden /><b>{w.rating.toFixed(1)}</b><span className="text-mute">({w.reviews})</span></span>
    : <span className="text-sm text-mute">New here</span>;

const TONE = { brand: "bg-soft text-on-soft", ok: "bg-ok-soft text-ok", warn: "bg-warn-soft text-warn", bad: "bg-bad-soft text-bad", mute: "bg-panel text-mute" };
export const Badge = ({ tone = "mute", children }: { tone?: keyof typeof TONE; children: ReactNode }) => (
  <span className={cx("inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap", TONE[tone])}>{children}</span>
);
export const Vetted = ({ w }: { w: Worker }) => (isVetted(w) ? <Badge tone="ok"><ShieldCheck className="size-3.5" aria-hidden />Vetted</Badge> : <Badge tone="warn">In review</Badge>);

export const STATUS: Record<JobStatus, { label: string; tone: keyof typeof TONE }> = {
  open: { label: "Open", tone: "brand" }, hired: { label: "Hired", tone: "brand" }, in_progress: { label: "In progress", tone: "warn" },
  completed: { label: "Completed", tone: "ok" }, paid: { label: "Paid", tone: "ok" }, canceled: { label: "Canceled", tone: "mute" },
  disputed: { label: "Problem reported", tone: "bad" }, refunded: { label: "Refunded", tone: "mute" }, redo: { label: "Redo agreed", tone: "warn" },
};
export const StatusBadge = ({ s }: { s: JobStatus }) => <Badge tone={STATUS[s].tone}>{STATUS[s].label}</Badge>;

export const Photo = ({ name, className, eager }: { name: string; className?: string; eager?: boolean }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={`/img/${name}.jpg`} alt="" loading={eager ? "eager" : "lazy"} className={cx("size-full object-cover", name === "moving" && "object-[50%_64%]", className)} />
);

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (open && d && !d.open) d.showModal();
    if (!open && d?.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className="sheet" aria-label={title} onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      {open && (
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3.5">
            <h2 className="text-lg font-bold">{title}</h2>
            <button type="button" onClick={onClose} aria-label="Close" className="grid size-11 place-items-center rounded-xl hover:bg-panel"><X className="size-5" /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-5">{children}</div>
        </div>
      )}
    </dialog>
  );
}

const Line = ({ l, v, strong, note }: { l: string; v: string; strong?: boolean; note?: string }) => (
  <div className={cx("flex items-baseline justify-between gap-4 py-2", strong && "border-t border-line pt-3 text-lg font-bold")}>
    <span>{l}{note && <span className="block text-xs font-normal text-mute">{note}</span>}</span><span>{v}</span>
  </div>
);
export function Bill({ q, view, community }: { q: Quote; view: "customer" | "worker" | "admin"; community?: boolean }) {
  if (view === "worker")
    return <div><Line l="Job price" v={usd(q.price)} /><Line l={community ? "Worker fee, waived" : "Service fee, 10%"} v={q.workerFee ? `−${usd(q.workerFee)}` : "$0"} /><Line strong l="You take home" v={usd(q.takeHome)} /></div>;
  return (
    <div>
      <Line l="Job price" v={usd(q.price)} /><Line l="Service fee, 5%" v={usd(q.customerFee)} />
      {q.tax > 0 && <Line l="Estimated sales tax" note="Sample rate, 10.3%" v={usd(q.tax)} />}
      <Line strong l="Total" v={usd(q.total)} />
      {q.tax > 0 && <p className="text-sm text-mute">{usd(q.price + q.customerFee)} before tax</p>}
      {view === "admin" && <div className="mt-3 rounded-xl bg-panel px-4 py-2 text-sm"><Line l="Worker receives" v={usd(q.takeHome)} /><Line l="Platform collects" v={usd(q.platform)} /></div>}
    </div>
  );
}

const STEPS = ["Posted", "Hired", "In progress", "Completed", "Paid"];
export function Stepper({ s }: { s: JobStatus }) {
  const at = { open: 0, hired: 1, in_progress: 2, redo: 2, completed: 3, disputed: 3, paid: 4, refunded: 4, canceled: 0 }[s];
  const end = s === "refunded" ? "Refunded" : "Paid";
  if (s === "canceled") return <p className="rounded-xl bg-panel p-4 text-sm text-mute">This job was canceled. Any payment was returned in full.</p>;
  return (
    <ol className="grid grid-cols-5 gap-1.5">
      {STEPS.map((x, i) => (
        <li key={x} aria-current={i === at ? "step" : undefined}>
          <span className={cx("block h-1.5 rounded-full transition-colors duration-500", i <= at ? (s === "disputed" && i === at ? "bg-bad" : "bg-brand") : "bg-line")} />
          <span className={cx("mt-2 flex items-center gap-1 text-xs sm:text-sm", i <= at ? "font-semibold" : "text-mute")}>{i < at && <Check className="hidden size-3.5 sm:block" aria-hidden />}{i === 4 ? end : x}</span>
        </li>
      ))}
    </ol>
  );
}

export const field = "w-full min-h-12 rounded-xl border border-line bg-raise px-4 text-ink placeholder:text-mute focus:border-brand focus:outline-none";
export const Field = ({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) => (
  <label className="block"><span className="mb-1.5 block text-sm font-semibold">{label}</span>{children}{hint && <span className="mt-1.5 block text-sm text-mute">{hint}</span>}</label>
);
export function PriceInput({ value, onChange, label = "Price" }: { value: number | null; onChange: (c: number | null) => void; label?: string }) {
  const [raw, setRaw] = useState(value === null ? "" : String(value / 100));
  const shown = raw !== "" && Math.round(Number(raw) * 100) === value ? raw : value === null ? "" : String(value / 100);
  return (
    <span className="relative block"><span className="absolute start-4 top-1/2 -translate-y-1/2 text-mute">$</span>
      <input aria-label={label} inputMode="decimal" className={cx(field, "ps-8 text-lg font-semibold")} value={shown} onChange={(e) => { const v = e.target.value.replace(/[^\d.]/g, ""); setRaw(v); onChange(v === "" || Number.isNaN(Number(v)) ? null : Math.round(Number(v) * 100)); }} />
    </span>
  );
}
export const Empty = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="rounded-2xl border border-dashed border-line p-8 text-center"><p className="font-semibold">{title}</p>{children && <div className="mt-3 text-mute">{children}</div>}</div>
);
export const Card = ({ className, ...p }: ComponentProps<"div">) => <div className={cx("rounded-2xl border border-line bg-raise p-5", className)} {...p} />;
export const Loading = () => <div className="grid gap-4 p-6" aria-label="Loading">{[1, 2, 3].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-panel" />)}</div>;
