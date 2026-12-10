"use client";

import { useEffect, useState, useRef, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Armchair, ClipboardList, LayoutDashboard, LogOut, Menu, Store, UtensilsCrossed, X, Box, QrCode } from "lucide-react";
import { Brand } from "@/src/components/brand/Brand";
import { signOutAction } from "@/src/app/auth/actions";
import { DashboardOrderNotificationBell } from "@/src/components/dashboard/DashboardOrderNotificationBell";

type DashboardRestaurant = { id: string; name: string; slug: string; isPublished: boolean; logoUrl: string | null };

export function DashboardShell({
  children,
  email,
  restaurant,
  role,
  tableCount,
  restaurantIds,
}: {
  children: ReactNode;
  email: string;
  restaurant: DashboardRestaurant | null;
  role: string | null;
  tableCount: number | null;
  restaurantIds: string[];
}) {
  const sidebarRef = useRef<HTMLElement>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileViewport, setMobileViewport] = useState(false);
  const [activeView, setActiveView] = useState("Visão geral");
  const pathname = usePathname();
  const wide = mobileOpen;
  const mobileDrawerClosed = mobileViewport && !mobileOpen;
  const restaurantHref = restaurant ? `/dashboard/restaurant/${restaurant.id}` : "/dashboard#visao-geral";
  const menuHref = restaurant ? `/dashboard/restaurant/${restaurant.id}/menu` : "/dashboard#visao-geral";
  const ordersHref = restaurant ? `/dashboard/restaurant/${restaurant.id}/orders` : "/dashboard#visao-geral";

  useEffect(() => {
    const syncActive = () => {
      if (pathname === "/dashboard") setActiveView("Visão geral");
      else if (pathname.endsWith("/orders")) setActiveView("Pedidos");
      else if (pathname.endsWith("/qr")) setActiveView("QR Code");
      else if (pathname.endsWith("/menu")) setActiveView(window.location.hash === "#produtos3d" ? "Pratos 3D" : "Cardápio");
      else setActiveView("Meu restaurante");
    };
    syncActive();
    window.addEventListener("hashchange", syncActive);
    return () => window.removeEventListener("hashchange", syncActive);
  }, [pathname]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 1023px)");
    const syncViewport = () => {
      setMobileViewport(mediaQuery.matches);
      if (!mediaQuery.matches) setMobileOpen(false);
    };
    syncViewport();
    mediaQuery.addEventListener("change", syncViewport);
    return () => mediaQuery.removeEventListener("change", syncViewport);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (sidebarRef.current?.contains(document.activeElement)) {
          mobileTriggerRef.current?.focus();
        }

        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileOpen]);

    const closeMobile = () => {
       if (sidebarRef.current?.contains(document.activeElement)) {
         mobileTriggerRef.current?.focus();
      }

      setMobileOpen(false);
    };

  return (
    <div className="dashboard-shell min-h-screen lg:grid lg:grid-cols-[76px_minmax(0,1fr)]">
      <button
        type="button"
        aria-label="Fechar navegação"
        aria-hidden={!mobileOpen}
        tabIndex={mobileOpen ? 0 : -1}
        disabled={!mobileOpen}
        onClick={closeMobile}
        className={`fixed inset-0 z-30 bg-black/45 transition-opacity duration-250 ease-[cubic-bezier(.22,1,.36,1)] lg:hidden ${mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />

      <aside
        ref={sidebarRef}
        aria-label="Painel do restaurante"
        aria-hidden={mobileDrawerClosed || undefined}
        inert={mobileDrawerClosed}
        className={`fixed inset-y-0 left-0 z-40 flex h-screen w-[248px] flex-col overflow-hidden bg-[#193B2B] px-5 py-5 text-white transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] lg:sticky lg:top-0 lg:z-10 lg:h-screen lg:w-full lg:translate-x-0 lg:px-4 lg:py-7 lg:transition-none ${mobileOpen ? "pointer-events-auto translate-x-0" : "pointer-events-none -translate-x-full lg:pointer-events-auto"}`}
      >
        <div className="min-w-0 overflow-hidden">
          <div className="flex items-center justify-between">
            <Brand href="/dashboard" onClick={closeMobile} compact inverse collapsible expanded={wide} className="min-w-0 flex-1" />
            {mobileOpen && <button type="button" onClick={closeMobile} aria-label="Fechar menu" className="flex size-9 items-center justify-center rounded-md text-white/75 hover:bg-white/10 hover:text-white"><X size={19} /></button>}
          </div>

          <div title={restaurant?.name ?? "Seu restaurante"} className="mt-8 flex min-h-11 min-w-0 items-center gap-3 overflow-hidden rounded-lg border border-white/10 bg-white/[.06]">
            <span className="flex size-10 aspect-square shrink-0 items-center justify-center overflow-hidden rounded-md bg-[#6F9F72] text-white">{restaurant?.logoUrl ? <img src={restaurant.logoUrl} alt={`Logo de ${restaurant.name}`} className="size-full object-cover object-center" /> : <Store size={18} />}</span>
            <div data-sidebar-label aria-hidden={mobileDrawerClosed || undefined} className={`dashboard-sidebar-label min-w-0 flex-1 overflow-hidden whitespace-nowrap transition-[opacity,translate] duration-150 ease-[cubic-bezier(.22,1,.36,1)] ${wide ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0"}`}>
              <p className="overflow-hidden text-ellipsis text-sm font-semibold">{restaurant?.name ?? "Seu restaurante"}</p>
              <p className="mt-1 overflow-hidden text-ellipsis text-xs text-white/65">{role === "owner" ? "Proprietário" : role ? "Equipe do restaurante" : "Área do restaurante"}</p>
            </div>
          </div>

          <nav aria-label="Navegação do painel" className="mt-7 grid gap-2">
            {[
              { href: "/dashboard#visao-geral", label: "Visão geral", icon: LayoutDashboard },
              { href: ordersHref, label: "Pedidos", icon: ClipboardList },

              { href: menuHref, label: "Cardápio", icon: UtensilsCrossed },
              ...(restaurant ? [
                { href: `${menuHref}#produtos3d`, label: "Pratos 3D", icon: Box },
              ] : []),
              { href: restaurantHref, label: "Meu restaurante", icon: Store },
            ].map(({ href, label, icon: Icon }) => (
              <Link
                key={label}
                href={href}
                onClick={() => { setActiveView(label); closeMobile(); }}
                title={wide ? undefined : label}
                aria-label={label}
                aria-current={activeView === label ? "page" : undefined}
                className={`grid min-h-10 grid-cols-[44px_minmax(0,1fr)] items-center overflow-hidden rounded-md text-sm font-medium transition-colors duration-200 ${activeView === label ? "bg-[#6F9F72] text-white" : "text-white/80 hover:bg-white/10 hover:text-white"}`}
              >
                <Icon size={17} className="shrink-0 justify-self-center" />
                <span data-sidebar-label aria-hidden={mobileDrawerClosed || undefined} className={`dashboard-sidebar-label min-w-0 overflow-hidden text-ellipsis whitespace-nowrap transition-[opacity,translate] duration-150 ease-[cubic-bezier(.22,1,.36,1)] ${wide ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0"}`}>{label}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-auto grid grid-cols-[44px_minmax(0,1fr)] items-center border-t border-white/10 pt-5">
          <div data-sidebar-label aria-hidden={mobileDrawerClosed || undefined} className={`dashboard-sidebar-label col-start-2 row-start-1 min-w-0 overflow-hidden whitespace-nowrap transition-[opacity,translate] duration-150 ease-[cubic-bezier(.22,1,.36,1)] ${wide ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0"}`}>
            <p className="overflow-hidden text-ellipsis text-xs font-semibold">{email}</p>
            <p className="mt-1 text-[11px] text-white/65">Conta do restaurante</p>
          </div>
          <form action={signOutAction} className="col-start-1 row-start-1">
            <button aria-label="Sair da conta" title="Sair da conta" className="flex size-9 shrink-0 items-center justify-center rounded-md text-white/75 transition hover:bg-white/10 hover:text-white"><LogOut size={17} /></button>
          </form>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-col">
        <header className="flex min-h-[68px] items-center justify-between gap-3 border-b border-[#234B39]/10 bg-white/85 px-5 backdrop-blur sm:px-8">
          <button ref={mobileTriggerRef} type="button" aria-label={mobileOpen ? "Fechar navegação" : "Abrir navegação"} aria-expanded={mobileOpen} onClick={() => setMobileOpen((open) => !open)} className="flex size-10 shrink-0 items-center justify-center rounded-md text-[#234B39] transition hover:bg-[#EAF1E8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315F42] lg:hidden">{mobileOpen ? <X size={20} /> : <Menu size={20} />}</button>
          <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-5">
            {restaurant && <span className={`hidden items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold sm:inline-flex ${restaurant.isPublished ? "bg-[#EAF3E9] text-[#315A3C]" : "bg-[#F1F3EF] text-[#667168]"}`}><span className={`size-2 rounded-full ${restaurant.isPublished ? "bg-[#6F9F72]" : "bg-[#A8AEA8]"}`} />{restaurant.isPublished ? "Cardápio online" : "Em rascunho"}</span>}
            {restaurant && tableCount !== null && <span className="hidden items-center gap-2 text-xs text-[#667168] md:inline-flex"><Armchair size={15} className="text-[#758078]"/>{tableCount} {tableCount === 1 ? "mesa sincronizada" : "mesas sincronizadas"}</span>}
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-3">
            {restaurant && <Link href={`/dashboard/restaurant/${restaurant.id}/qr`} aria-label="Abrir QR Code do cardápio" title="QR Code do cardápio" className="hidden size-9 items-center justify-center rounded-md text-[#667168] transition hover:bg-[#F1F3EF] hover:text-[#234B39] sm:inline-flex"><QrCode size={17}/></Link>}
            {restaurant && <DashboardOrderNotificationBell restaurantIds={restaurantIds} href={ordersHref} />}
            <Link href={restaurantHref} aria-label={`Conta: ${email}`} title={email} className="flex size-9 aspect-square shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#315F42] text-xs font-bold uppercase text-white ring-2 ring-[#EAF3E9]">{restaurant?.logoUrl ? <img src={restaurant.logoUrl} alt={`Logo de ${restaurant.name}`} className="block size-full object-cover object-center" /> : email.trim().charAt(0) || "R"}</Link>
          </div>
        </header>
        <div className="flex-1">{children}</div>
        <footer className="mt-auto border-t border-[#234B39]/10 bg-[#EDF1EA] px-5 py-3 text-xs text-[#788078] sm:px-8"><div className="flex flex-wrap items-center justify-between gap-2"><span>© 2026 MesaViva 3D</span><span>Desenvolvido por <strong className="font-semibold text-[#234B39]">NxS Systems</strong></span></div></footer>
      </div>
    </div>
  );
}
