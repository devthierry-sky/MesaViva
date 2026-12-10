import Link from "next/link";
import { Suspense } from "react";
import { ArrowUpRight, CircleHelp, Eye, Plus, QrCode, ShoppingBag, Store, Utensils, ScanLine } from "lucide-react";
import { isSupabaseConfigured } from "@/src/lib/supabase/env";
import { getDashboardContext } from "@/src/lib/dashboard/context";
import { Brand } from "@/src/components/brand/Brand";
import { RestaurantQRCode } from "@/src/components/dashboard/RestaurantQRCode";
import { DashboardOrdersRealtime } from "@/src/components/dashboard/DashboardOrdersRealtime";
import { formatPrice } from "@/src/lib/demo-menu";
import { updateOrderStatusAction } from "@/src/app/dashboard/restaurant/actions";
import { DashboardPeriodFilter } from "@/src/components/dashboard/DashboardPeriodFilter";

export const metadata = { title: "Painel | MesaViva 3D" };

function getPeriodStart(period: number) {
  return new Date(Date.now() - period * 24 * 60 * 60 * 1000).toISOString();
}


export default function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  if (!isSupabaseConfigured()) {
    return (
      <main className="flex min-h-screen flex-col bg-[#F4F6F2] text-[#202923]">
        <header className="border-b border-[#234B39]/10 bg-white">
          <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
            <Brand compact />
            <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#EAF1E8] px-3 py-1.5 text-xs font-semibold text-[#315F42]">
              <CircleHelp size={14} /> Configuração necessária
            </span>
          </div>
        </header>

        <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-5 py-20 text-center">
          <h1 className="font-serif text-4xl">Conecte o banco do projeto</h1>
          <p className="mt-4 text-[#667168]">
            Configure as credenciais do Supabase no arquivo{" "}
            <code>.env.local</code> e reinicie o servidor.
          </p>
          <Link
            href="/"
            className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-md border border-[#234B39]/15 px-4 text-sm font-semibold"
          >
            Voltar à apresentação <ArrowUpRight size={15} />
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-full bg-[#F4F6F2] text-[#202923]">
      <Suspense
        fallback={
          <div
            className="min-h-[60vh] animate-pulse"
            aria-label="Carregando painel"
          />
        }
      >
        <DashboardContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}


async function DashboardContent({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const rawPeriod = Number((await searchParams).period);

  const period: 7 | 30 | 90 =
    rawPeriod === 7 || rawPeriod === 90 ? rawPeriod : 30;

  return <AuthenticatedDashboard period={period} />;
}

async function AuthenticatedDashboard({ period }: { period: 7 | 30 | 90 }) {
  const { supabase, memberships, membershipError } = await getDashboardContext();
  const restaurants = memberships as unknown as Array<{
    role: string;
    restaurants: { id: string; name: string; slug: string; is_published: boolean; phone: string | null; categories: Array<{ id: string; products: Array<{ id: string; is_available: boolean }> }> } | null;
  }>;

  const restaurantIds = restaurants.flatMap(({ restaurants: restaurant }) => restaurant ? [restaurant.id] : []);
  let qrAccesses: number | null = 0; let ordersReceived: number | null = 0; let completedOrders: number | null = 0; let modelCount: number | null = 0; let interactionRate = 0; let dataError = membershipError;
  let topDishes: Array<{ restaurant_id: string; product_id: string; restaurant_name: string; product_name: string; category_name: string; price_cents: number; access_count: number }> | null = [];
  let recentOrders: Array<{ id: string; restaurant_id: string; status: string; customer_name: string | null; table_label_snapshot: string | null; total_cents: number; created_at: string; order_items: Array<{ product_name_snapshot: string; quantity: number }> }> | null = [];
  let topDishesError = false; let recentOrdersError = false;
  const allCategories = restaurants.flatMap(({ restaurants: restaurant }) => restaurant?.categories ?? []);
  const activeProductIds = allCategories.flatMap((category) => category.products.filter((product) => product.is_available).map((product) => product.id));
  const activeProducts = activeProductIds.length;
  const categoriesWithActiveProducts = allCategories.filter((category) => category.products.some((product) => product.is_available)).length;
  const periodStart = getPeriodStart(period);
  if (!membershipError && restaurantIds.length) {
    const [qrResult, orderResult, completedResult, topResult, recentResult, engagementResult, modelResult] = await Promise.all([
      supabase.from("menu_access_events").select("id", { count: "exact", head: true }).in("restaurant_id", restaurantIds).eq("event_type", "qr_open").gte("created_at", periodStart),
      supabase.from("orders").select("id", { count: "exact", head: true }).in("restaurant_id", restaurantIds).gte("created_at", periodStart),
      supabase.from("orders").select("id", { count: "exact", head: true }).in("restaurant_id", restaurantIds).eq("status", "completed").gte("created_at", periodStart),
      supabase.from("qr_product_access_totals").select("restaurant_id,product_id,restaurant_name,product_name,category_name,price_cents,access_count").in("restaurant_id", restaurantIds).order("access_count", { ascending: false }).limit(3),
      supabase.from("orders").select("id,restaurant_id,status,customer_name,table_label_snapshot,total_cents,created_at,order_items(product_name_snapshot,quantity)").in("restaurant_id", restaurantIds).gte("created_at", periodStart).order("created_at", { ascending: false }).limit(3),
      supabase.from("qr_engagement_totals").select("qr_sessions,interaction_sessions").in("restaurant_id", restaurantIds),
      activeProductIds.length ? supabase.from("product_assets").select("product_id").in("product_id", activeProductIds).eq("asset_type", "glb") : Promise.resolve({ data: [], error: null }),
    ]);
    dataError = Boolean(qrResult.error || orderResult.error || completedResult.error || engagementResult.error || modelResult.error);
    qrAccesses = qrResult.error ? null : (qrResult.count ?? 0);
    ordersReceived = orderResult.error ? null : (orderResult.count ?? 0);
    completedOrders = completedResult.error ? null : (completedResult.count ?? 0);
    topDishesError = Boolean(topResult.error);
    recentOrdersError = Boolean(recentResult.error);
    topDishes = topResult.error ? null : topResult.data as typeof topDishes;
    recentOrders = recentResult.error ? null : recentResult.data as typeof recentOrders;
    const sessions = (engagementResult.data ?? []).reduce((totals, row) => ({ qr: totals.qr + Number(row.qr_sessions), interactions: totals.interactions + Number(row.interaction_sessions) }), { qr: 0, interactions: 0 });
    interactionRate = sessions.qr ? Math.round((sessions.interactions / sessions.qr) * 100) : 0;
    modelCount = modelResult.error ? null : new Set((modelResult.data ?? []).map((row) => row.product_id)).size;
  }
  const modelCoverage = activeProducts ? Math.round(((modelCount ?? 0) / activeProducts) * 100) : 0;
  const categoryCoverage = allCategories.length ? Math.round((categoriesWithActiveProducts / allCategories.length) * 100) : 0;
  const completionRate = ordersReceived ? Math.round(((completedOrders ?? 0) / ordersReceived) * 100) : 0;

  return (
    <section id="visao-geral" className="w-full px-5 py-9 sm:px-8 sm:py-10 lg:px-10 xl:px-12">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#3D7856]">Painel do restaurante</p><h1 className="mt-3 font-serif text-4xl font-medium tracking-[-.04em] sm:text-5xl">Visão geral</h1><p className="mt-3 text-sm text-[#667168]">Acompanhe a apresentação e o cardápio da sua casa.</p></div>
        <div className="flex flex-wrap items-center gap-2.5">
          <DashboardPeriodFilter value={period} />
          {restaurants[0]?.restaurants && (restaurants[0].restaurants.is_published ? (
            <Link href={`/menu/${restaurants[0].restaurants.slug}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[#315F42] px-4 text-xs font-bold text-white shadow-sm transition hover:bg-[#234B39] active:scale-[.99]">
              <Eye size={15} />Visualizar como cliente<ArrowUpRight size={14} />
            </Link>
          ) : (
            <Link href={`/dashboard/restaurant/${restaurants[0].restaurants.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-md border border-[#234B39]/15 bg-white px-4 text-xs font-bold text-[#315F42] transition hover:bg-[#F4F6F2]">
              <Eye size={15} />Publique para visualizar
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{[
        { label: "Acessos pelo QR Code", value: qrAccesses, icon: QrCode, detail: `Últimos ${period} dias`, progress: interactionRate, progressLabel: `${interactionRate}% também interagiram com 3D` },
        { label: "Pedidos recebidos", value: ordersReceived, icon: ShoppingBag, detail: "Concluídos no período", progress: completionRate, progressLabel: `${completionRate}% concluídos` },
        { label: "Pratos ativos", value: activeProducts, icon: Utensils, detail: "Com modelo 3D disponível", progress: modelCoverage, progressLabel: `${modelCoverage}% com modelo 3D` },
        { label: "Categorias", value: allCategories.length, icon: Store, detail: "Com pratos disponíveis", progress: categoryCoverage, progressLabel: `${categoryCoverage}% com pratos ativos` },
        { label: "Interação 3D", value: `${interactionRate}%`, icon: ScanLine, detail: "Sessões QR com movimento no modelo ou abertura em AR", progress: interactionRate, progressLabel: "Engajamento medido" },
      ].map(({ label, value, icon: Icon, detail, progress, progressLabel }) => <article key={label} className="rounded-lg border border-[#234B39]/10 bg-white p-4 shadow-[0_16px_45px_-38px_rgba(28,54,39,.35)] sm:p-5"><div className="flex items-center justify-between gap-3"><p className="text-sm font-medium text-[#667168]">{label}</p><Icon size={17} className="text-[#54845A]"/></div><p className="mt-3 text-3xl font-semibold tracking-tight">{value === null || dataError ? "—" : value}</p><p className="mt-1 min-h-8 text-xs text-[#7A847B]">{detail}</p><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#E9ECE8]"><div className="h-full rounded-full bg-[#6F9F72] transition-[width]" style={{ width: `${Math.min(100, Math.max(0, dataError ? 0 : progress))}%` }}/></div><p className="mt-1.5 text-[10px] text-[#7A847B]">{dataError ? "Dados indisponíveis" : progressLabel}</p></article>)}</div>

      {dataError ? <div className="mt-8 rounded-lg border border-amber-200 bg-amber-50 p-6"><h2 className="font-semibold text-amber-950">Não foi possível carregar todos os dados</h2><p className="mt-2 text-sm text-amber-900">Confira se as migrações locais foram aplicadas ao projeto Supabase conectado.</p></div> : restaurants.length ? <div className="mt-8 grid gap-5">{restaurants.map(({ role, restaurants: restaurant }) => {
        if (!restaurant) return null;
        return <article key={restaurant.id} className="rounded-lg border border-[#234B39]/10 bg-white p-5 shadow-[0_16px_45px_-38px_rgba(28,54,39,.35)] sm:p-7"><div className="flex flex-wrap items-start justify-between gap-4"><div><div className="flex flex-wrap items-center gap-2.5"><h2 className="font-serif text-2xl font-medium">{restaurant.name}</h2><span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${restaurant.is_published ? "bg-[#EAF3E9] text-[#315A3C]" : "bg-[#F2F0E8] text-[#746C55]"}`}><span className={`size-1.5 rounded-full ${restaurant.is_published ? "bg-[#6F9F72]" : "bg-[#BBA767]"}`} />{restaurant.is_published ? "Publicado" : "Rascunho"}</span></div><p className="mt-2 text-xs text-[#7A847B]">Página própria <code className="ml-1 rounded bg-[#F2F4EF] px-1.5 py-0.5 text-[#415247]">/menu/{restaurant.slug}</code><span className="ml-2">· {role === "owner" ? "Proprietário" : "Equipe"}</span></p></div><Link href={`/dashboard/restaurant/${restaurant.id}`} className="inline-flex min-h-9 items-center gap-2 rounded-md border border-[#234B39]/15 px-3 text-xs font-semibold text-[#315F42] transition hover:bg-[#F4F6F2]">Editar <ArrowUpRight size={14} /></Link></div><div className="mt-5 flex flex-wrap gap-2.5 border-t border-[#234B39]/10 pt-4"><Link href={`/dashboard/restaurant/${restaurant.id}/menu#nova-categoria`} className="inline-flex min-h-9 items-center gap-2 rounded-md bg-[#EAF3E9] px-3 text-xs font-semibold text-[#315A3C] transition hover:bg-[#DDEBDD]"><Plus size={14} /> Nova categoria</Link><Link href={`/dashboard/restaurant/${restaurant.id}/menu#novo-prato`} className="inline-flex min-h-9 items-center gap-2 rounded-md bg-[#EAF3E9] px-3 text-xs font-semibold text-[#315A3C] transition hover:bg-[#DDEBDD]"><Plus size={14} /> Novo prato</Link></div></article>;
      })}</div> : <div className="mt-8 rounded-lg border border-dashed border-[#234B39]/20 bg-white p-7 sm:p-9"><span className="flex size-11 items-center justify-center rounded-md bg-[#EAF3E9] text-[#315F42]"><Store size={19} /></span><h2 className="mt-5 font-serif text-2xl font-medium">Nenhum restaurante associado</h2><p className="mt-2 max-w-xl text-sm leading-6 text-[#667168]">A conta entrou, mas não encontramos um restaurante vinculado. Confira a migração de onboarding do Supabase ou fale com o responsável pelo projeto.</p></div>}
      {restaurants[0]?.restaurants?.is_published && <section className="mt-6 grid items-start gap-5 xl:grid-cols-[1.1fr_.9fr]"><div className="rounded-lg border border-[#234B39]/10 bg-white p-5 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold">Pedidos recentes pelo cardápio</h2><p className="mt-1 text-xs text-[#758078]">Atualizados conforme novos pedidos chegam</p></div><div className="flex items-center gap-2"><DashboardOrdersRealtime restaurantIds={restaurantIds}/><Link href={`/dashboard/restaurant/${restaurants[0].restaurants.id}/orders`} className="text-xs font-semibold text-[#315F42]">Gerenciar pedidos →</Link></div></div>{recentOrdersError ? <p className="mt-5 rounded-md bg-[#F4F6F2] p-4 text-sm text-[#667168]">Não foi possível carregar os pedidos recentes.</p> : recentOrders?.length ? <div className="mt-4 grid gap-3 md:grid-cols-3">{recentOrders.map((order) => <article key={order.id} className="rounded-md border border-[#234B39]/10 bg-[#FAFBF8] p-4"><div className="flex items-start justify-between gap-2"><div><p className="text-sm font-bold">Pedido #{order.id.slice(0, 6)}</p><p className="mt-1 text-xs text-[#667168]">{order.table_label_snapshot ? `${order.table_label_snapshot} · ` : ""}{order.customer_name || "Cliente"} · {new Date(order.created_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</p></div><span className="rounded-full bg-[#EAF3E9] px-2 py-1 text-[10px] font-semibold text-[#315A3C]">{({ pending: "Novo", confirmed: "Aceito", preparing: "Em preparo", ready: "Pronto", completed: "Concluído", canceled: "Cancelado" } as Record<string, string>)[order.status] ?? order.status}</span></div><ul className="mt-3 grid gap-1 text-xs text-[#667168]">{order.order_items.map((item, i) => <li key={i}>{item.quantity} × {item.product_name_snapshot}</li>)}</ul><div className="mt-4 flex items-center justify-between gap-2 border-t border-[#234B39]/10 pt-3"><strong className="text-sm">{formatPrice(order.total_cents)}</strong><Link href={`/dashboard/restaurant/${order.restaurant_id}/orders`} className="text-xs font-semibold text-[#315F42]">Detalhes</Link></div>{({pending:["confirmed","Aceitar pedido"],confirmed:["preparing","Iniciar preparo"],preparing:["ready","Marcar como pronto"],ready:["completed","Finalizar pedido"]} as Record<string,[string,string]>)[order.status] && <form action={updateOrderStatusAction} className="mt-2"><input type="hidden" name="restaurantId" value={order.restaurant_id}/><input type="hidden" name="orderId" value={order.id}/><input type="hidden" name="status" value={({pending:"confirmed",confirmed:"preparing",preparing:"ready",ready:"completed"} as Record<string,string>)[order.status]}/><button className="min-h-9 w-full rounded-md bg-[#315F42] px-3 text-xs font-bold text-white transition hover:bg-[#234B39]">{({pending:"Aceitar pedido",confirmed:"Iniciar preparo",preparing:"Marcar como pronto",ready:"Finalizar pedido"} as Record<string,string>)[order.status]}</button></form>}</article>)}</div> : <p className="mt-5 rounded-md border border-dashed border-[#234B39]/15 p-5 text-sm text-[#667168]">Ainda não há pedidos para mostrar.</p>}</div><div id="qr-code" className="rounded-lg border border-[#234B39]/10 bg-white p-5 sm:p-6"><h2 className="mb-4 font-semibold">QR Code do cardápio</h2><RestaurantQRCode slug={restaurants[0].restaurants.slug} restaurantName={restaurants[0].restaurants.name}/><Link href={`/dashboard/restaurant/${restaurants[0].restaurants.id}/qr`} className="mt-3 inline-flex text-xs font-semibold text-[#315F42]">Opções do QR Code →</Link></div></section>}
      <section className="mt-6 rounded-lg border border-[#234B39]/10 bg-white p-5 sm:p-6"><div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="font-serif text-2xl">Top 3 pratos acessados pelo QR Code</h2><p className="mt-1 text-sm text-[#667168]">Visualizações dos pratos iniciadas pelo QR do restaurante</p></div>{topDishes?.length ? <span className="text-xs text-[#758078]">Ranking histórico</span> : null}</div>{topDishesError ? <p className="mt-5 rounded-md bg-[#F4F6F2] p-4 text-sm text-[#667168]">Não foi possível carregar o ranking. Confira se a migração de métricas por prato foi aplicada.</p> : topDishes?.length ? <ol className="mt-5 grid gap-3 md:grid-cols-3">{topDishes.map((dish, index) => <li key={dish.product_id} className="rounded-md border border-[#234B39]/10 bg-[#FAFBF8] p-4"><div className="flex items-center justify-between"><span className="flex size-8 items-center justify-center rounded-full bg-[#EAF3E9] text-sm font-bold text-[#315F42]">{index + 1}</span><span className="text-xs font-semibold text-[#315F42]">{Number(dish.access_count)} {Number(dish.access_count) === 1 ? "acesso" : "acessos"}</span></div><h3 className="mt-4 font-semibold">{dish.product_name}</h3><p className="mt-1 text-xs text-[#758078]">{dish.restaurant_name} · {dish.category_name} · {formatPrice(dish.price_cents)}</p></li>)}</ol> : <p className="mt-5 rounded-md border border-dashed border-[#234B39]/15 p-5 text-sm text-[#667168]">As visualizações dos pratos pelo QR aparecerão aqui depois que os clientes abrirem os itens do cardápio.</p>}</section>
      {restaurants[0]?.restaurants && (() => { const r=restaurants[0].restaurants!; const total=allCategories.reduce((n,c)=>n+c.products.length,0); const steps=[{done:Boolean(r.phone),label:"Adicionar WhatsApp para receber pedidos",href:`/dashboard/restaurant/${r.id}`},{done:total>0,label:"Cadastrar o primeiro prato",href:`/dashboard/restaurant/${r.id}/menu#novo-prato`},{done:r.is_published,label:"Publicar e compartilhar o cardápio",href:`/dashboard/restaurant/${r.id}`}]; const next=steps.find(s=>!s.done); return <section className="mt-6 rounded-lg border border-[#234B39]/10 bg-white p-5 sm:p-7"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[.14em] text-[#3D7856]">Próximos passos</p><h2 className="mt-2 font-serif text-2xl">Prepare sua página para receber clientes</h2><p className="mt-1 text-sm text-[#667168]">Acompanhe o que falta para colocar seu cardápio no ar.</p></div>{next&&<Link href={next.href} className="rounded-md bg-[#315F42] px-4 py-2.5 text-sm font-semibold text-white">{next.label} →</Link>}</div><div className="mt-5 grid gap-2 sm:grid-cols-3">{steps.map(step=><div key={step.label} className="rounded-md bg-[#F4F6F2] p-3 text-sm"><span className={step.done?"text-[#315F42]":"text-[#89918A]"}>{step.done?"✓":"○"}</span><span className="ml-2">{step.label}</span></div>)}</div></section>})()}
    </section>
  );
}
