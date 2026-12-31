"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Banknote, Briefcase, ClipboardList, FileBarChart, Gavel, HandHeart, LayoutGrid, Moon, Plus, Search, ShieldCheck, Sun, UserRound } from "lucide-react";
import { act, useApp } from "@/lib/store";
import { CATS, find, type Role, type State } from "@/lib/domain";
import { BtnLink, Loading, Logo, cx } from "./ui";

const Ctx = createContext<State | null>(null);
/** Saved demo state. Only call below <Gate>. */
export const useS = () => useContext(Ctx)!;
export function Gate({ children }: { children: ReactNode }) {
  const s = useApp();
  return s ? <Ctx.Provider value={s}>{children}</Ctx.Provider> : <Loading />;
}

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg">
      <div className="mx-auto flex h-18 max-w-7xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" aria-label="Helpful Muslims home"><Logo /></Link>
        <nav aria-label="Main" className="ms-auto hidden items-center gap-1 text-[15px] font-medium md:flex">
          {[["/workers", "Find help"], ["/how-it-works", "How it works"], ["/how-it-works#community", "Community Jobs"], ["/work/profile", "Earn"]].map(([h, l]) => <Link key={h} href={h} className="rounded-lg px-3 py-2.5 hover:bg-panel">{l}</Link>)}
        </nav>
        <BtnLink href="/post" small className="ms-auto md:ms-0">Post a job</BtnLink>
      </div>
      <nav aria-label="Categories" className="no-bar mx-auto flex max-w-7xl gap-1 overflow-x-auto px-2 text-sm text-mute sm:px-4">
        {(Object.keys(CATS) as (keyof typeof CATS)[]).map((c) => <Link key={c} href={`/workers?cat=${c}`} className="border-b-2 border-transparent px-3 py-3 whitespace-nowrap hover:border-ink hover:text-ink">{CATS[c].name}</Link>)}
        <Link href="/how-it-works" className="px-3 py-3 whitespace-nowrap hover:text-ink md:hidden">How it works</Link>
        <Link href="/work/profile" className="px-3 py-3 whitespace-nowrap hover:text-ink md:hidden">Earn</Link>
        <span className="ms-auto hidden px-3 py-3 whitespace-nowrap lg:block">Open to everyone in Tacoma</span>
      </nav>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[2fr_1fr_1fr]">
        <div><Logo /><p className="mt-4 max-w-sm text-mute">Trusted local help, rooted in the Muslim community and open to everyone. Tacoma, Washington.</p></div>
        <nav aria-label="Customers" className="grid content-start gap-3 text-sm"><b>Get help</b><Link href="/post">Post a job</Link><Link href="/workers">Browse workers</Link><Link href="/how-it-works">How it works</Link></nav>
        <nav aria-label="Workers and partners" className="grid content-start gap-3 text-sm"><b>Take part</b><Link href="/work/profile">Earn by helping your neighbors</Link><Link href="/partner">Fund Community Jobs</Link><Link href="/rules">The rules we follow</Link></nav>
      </div>
      <p className="mx-auto max-w-7xl px-4 pb-10 text-sm text-mute sm:px-6">Working demo with fictional people, reviews and organizations. No real payments are taken.</p>
    </footer>
  );
}

type Nav = { href: string; label: string; icon: typeof Plus; count?: number };
function navFor(role: Role, s: State): Nav[] {
  const n = (x: number) => x || undefined;
  if (role === "customer") return [{ href: "/app", label: "My jobs", icon: LayoutGrid }, { href: "/post", label: "Post a job", icon: Plus }, { href: "/workers", label: "Find workers", icon: Search }];
  if (role === "worker") return [{ href: "/work", label: "Find jobs", icon: Search }, { href: "/work/jobs", label: "My work", icon: Briefcase }, { href: "/work/earnings", label: "Earnings", icon: Banknote }, { href: "/work/profile", label: "Profile and checks", icon: UserRound }];
  if (role === "partner") return [{ href: "/partner", label: "Requests", icon: HandHeart, count: n(s.requests.filter((r) => r.status === "pending").length) }, { href: "/partner/report", label: "Impact report", icon: FileBarChart }];
  return [
    { href: "/admin", label: "Live jobs", icon: ClipboardList },
    { href: "/admin/vetting", label: "Vetting", icon: ShieldCheck, count: n(s.workers.filter((w) => !w.approved).length) },
    { href: "/admin/disputes", label: "Disputes", icon: Gavel, count: n(s.disputes.filter((d) => !d.decision).length) },
    { href: "/admin/payouts", label: "Payouts", icon: Banknote, count: n(s.jobs.filter((j) => j.status === "completed").length) },
  ];
}
export function AppShell({ role, title, action, children }: { role?: Role; title?: string; action?: ReactNode; children: ReactNode }) {
  return <Gate><Shell role={role} title={title} action={action}>{children}</Shell></Gate>;
}
function Shell({ role, title, action, children }: { role?: Role; title?: string; action?: ReactNode; children: ReactNode }) {
  const s = useS(), path = usePathname();
  const [dark, setDark] = useState(false);
  useEffect(() => { try { setDark(localStorage.getItem("helpful-theme") === "dark"); } catch { /* default to light */ } }, []);
  useEffect(() => { if (role && s.role !== role) act((x) => ({ ...x, role })); }, [role]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    return () => { document.documentElement.dataset.theme = "light"; };
  }, [dark]);
  const r = role ?? s.role, nav = navFor(r, s);
  const who = r === "customer" ? ["Dana W.", "Customer"] : r === "worker" ? [find(s.workers, s.workerId).name, "Worker"] : r === "partner" ? [s.orgs[0].name, s.orgs[0].coordinator + ", coordinator"] : ["Operations", "Admin"];
  const flip = () => { setDark(!dark); try { localStorage.setItem("helpful-theme", dark ? "light" : "dark"); } catch { /* not saved */ } };
  const link = (n: Nav, mobile = false) => {
    const on = path === n.href;
    return (
      <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined} className={cx("flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium whitespace-nowrap transition", on ? "bg-raise shadow-[0_0_0_1px_var(--line)]" : "text-mute hover:text-ink", mobile && "px-3.5")}>
        {!mobile && <n.icon className="size-[18px]" aria-hidden />}{n.label}{n.count && <span className="ms-auto rounded-full bg-brand px-2 text-xs leading-5 font-bold text-on-brand">{n.count}</span>}
      </Link>
    );
  };
  const theme = <button onClick={flip} aria-label={dark ? "Use light theme" : "Use dark theme"} className="grid size-11 shrink-0 place-items-center rounded-xl text-mute hover:bg-raise hover:text-ink">{dark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}</button>;
  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[248px_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col gap-1 border-e border-line bg-panel p-3 lg:flex">
        <Link href="/" className="px-2 py-3"><Logo /></Link>
        <nav aria-label={`${who[1]} menu`} className="mt-3 grid gap-1">{nav.map((n) => link(n))}</nav>
        <div className="mt-auto flex items-center gap-2 border-t border-line pt-3"><div className="min-w-0 flex-1 px-2"><p className="truncate text-sm font-semibold">{who[0]}</p><p className="truncate text-xs text-mute">{who[1]}</p></div>{theme}</div>
      </aside>
      <header className="border-b border-line bg-panel px-3 pt-2 pb-2 lg:hidden">
        <div className="flex items-center justify-between"><Link href="/" className="px-1"><Logo /></Link>{theme}</div>
        <nav aria-label={`${who[1]} menu`} className="no-bar -mx-1 mt-1 flex gap-1 overflow-x-auto px-1 py-0.5">{nav.map((n) => link(n, true))}</nav>
      </header>
      <main className="min-w-0 px-4 py-6 sm:px-8 lg:py-8">
        <div className="mx-auto max-w-6xl">
          {title && <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>{action}</div>}
          {children}
        </div>
      </main>
    </div>
  );
}
