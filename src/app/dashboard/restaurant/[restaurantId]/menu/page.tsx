import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft, Plus } from "lucide-react";
import { getDashboardContext } from "@/src/lib/dashboard/context";
import { createCategoryAction, deleteProductAction, setProductAvailabilityAction, updateProductAction } from "@/src/app/dashboard/restaurant/actions";
import { ProductCreateForm } from "@/src/components/dashboard/ProductCreateForm";
import { formatPrice } from "@/src/lib/demo-menu";

const input = "mt-2 block min-h-11 w-full rounded-md border border-[#234B39]/15 bg-[#FAFBF8] px-3.5 text-sm outline-none focus:border-[#3D7856] focus-visible:ring-4 focus-visible:ring-[#315F42]/10";

type MenuProduct = {
  id: string;
  name: string;
  description: string | null;
  price_cents: number;
  is_available: boolean;
};

type MenuCategory = {
  id: string;
  name: string;
  is_active: boolean;
  products: MenuProduct[];
};

const noticeMessages: Record<string, { message: string; error?: boolean }> = {
  "invalid-category": { message: "Confira o nome e a descrição da categoria.", error: true },
  "category-error": { message: "Não foi possível salvar a categoria. Tente novamente.", error: true },
  "category-created": { message: "Categoria criada." },
  "category-updated": { message: "Categoria atualizada." },
  "category-deleted": { message: "Categoria excluída." },
  "category-not-empty": { message: "Remova ou mova os pratos antes de excluir esta categoria.", error: true },
  "invalid-product": { message: "Confira os dados do prato e tente novamente.", error: true },
  "product-error": { message: "Não foi possível atualizar o prato. Tente novamente.", error: true },
  "product-updated": { message: "Prato atualizado." },
  "product-deleted": { message: "Prato excluído." },
  "product-used-in-order": { message: "Este prato faz parte de um pedido e não pode ser excluído.", error: true },
  "asset-error": { message: "Não foi possível atualizar os arquivos do prato.", error: true },
};

export default function MenuPage({
  params,
  searchParams,
}: {
  params: Promise<{ restaurantId: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <Content params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({
  params,
  searchParams,
}: {
  params: Promise<{ restaurantId: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const [{ restaurantId }, query, context] = await Promise.all([params, searchParams, getDashboardContext()]);
  if (!context.memberships.some((membership) => (membership.restaurants as unknown as { id: string } | null)?.id === restaurantId)) {
    notFound();
  }

  const { data, error } = await context.supabase
    .from("restaurants")
    .select("id,name,categories(id,name,is_active,products(id,name,description,price_cents,is_available,sort_order))")
    .eq("id", restaurantId)
    .maybeSingle();
  if (error || !data) notFound();

  const categories = (data.categories ?? []) as unknown as MenuCategory[];
  const notice = query.notice ? noticeMessages[query.notice] : undefined;

  return (
    <main className="min-h-full bg-[#F4F6F2] px-5 py-8 text-[#202923] sm:px-8 lg:px-10">
      <Link href={`/dashboard/restaurant/${restaurantId}`} className="inline-flex items-center gap-2 text-sm text-[#667168] transition hover:text-[#315F42]">
        <ArrowLeft size={15} />Meu restaurante
      </Link>

      <header className="mt-6 border-b border-[#234B39]/10 pb-7">
        <p className="text-xs font-bold uppercase tracking-[.16em] text-[#3D7856]">Gerenciamento</p>
        <h1 className="mt-3 font-serif text-4xl">Cardápio</h1>
        <p className="mt-2 text-sm text-[#667168]">{data.name} · {categories.length} categorias</p>
      </header>

      {notice && (
        <p role={notice.error ? "alert" : "status"} className={`mt-5 rounded-md p-3 text-sm ${notice.error ? "border border-red-200 bg-red-50 text-red-800" : "bg-[#EAF3E9] text-[#294C35]"}`}>
          {notice.message}
        </p>
      )}

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[.8fr_1.2fr]">
        <section className="dashboard-card rounded-lg border border-[#234B39]/10 bg-white p-5">
          <h2 className="font-serif text-2xl">Nova categoria</h2>
          <form id="nova-categoria" action={createCategoryAction} className="mt-4 grid gap-3">
            <input type="hidden" name="restaurantId" value={restaurantId} />
            <label className="text-sm font-medium">
              Nome
              <input className={input} name="name" required maxLength={80} />
            </label>
            <label className="text-sm font-medium">
              Descrição
              <input className={input} name="description" maxLength={500} />
            </label>
            <button type="submit" className="min-h-10 rounded-md bg-[#315F42] px-4 text-sm font-semibold text-white transition hover:bg-[#234B39] active:scale-[.99]">
              <Plus className="mr-2 inline" size={15} />Criar categoria
            </button>
          </form>

          <h2 id="novo-prato" className="mt-8 scroll-mt-24 font-serif text-2xl">Novo prato</h2>
          {categories.length ? (
            <ProductCreateForm restaurantId={restaurantId} categories={categories.map(({ id, name }) => ({ id, name }))} />
          ) : (
            <p className="mt-3 text-sm text-[#667168]">Crie uma categoria antes do primeiro prato.</p>
          )}
        </section>

        <section className="dashboard-card rounded-lg border border-[#234B39]/10 bg-white p-5">
          <h2 id="produtos3d" className="scroll-mt-24 font-serif text-2xl">Seus pratos</h2>
          {categories.map((category) => (
            <div key={category.id} className="mt-5 border-t border-[#234B39]/10 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-semibold">{category.name}</h3>
                {!category.is_active && <span className="rounded-full bg-[#F1F3EF] px-2 py-1 text-[10px] font-semibold text-[#667168]">Categoria inativa</span>}
              </div>
              {category.products.map((product) => (
                <article key={product.id} className="mt-3 rounded-md bg-[#F7F8F5] p-4">
                  <div className="flex justify-between gap-3">
                    <strong>{product.name}</strong>
                    <span className="shrink-0 text-sm">{formatPrice(product.price_cents)}</span>
                  </div>
                  <p className="mt-1 text-xs text-[#667168]">{product.is_available ? "Disponível" : "Pausado"}</p>
                  <details className="mt-2">
                    <summary className="cursor-pointer text-xs font-semibold text-[#315F42]">Editar prato</summary>
                    <form action={updateProductAction} className="mt-3 grid gap-2">
                      <input type="hidden" name="restaurantId" value={restaurantId} />
                      <input type="hidden" name="productId" value={product.id} />
                      <select className={input} name="categoryId" defaultValue={category.id} aria-label={`Categoria de ${product.name}`}>
                        {categories.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}
                      </select>
                      <input className={input} name="name" defaultValue={product.name} required aria-label={`Nome de ${product.name}`} />
                      <textarea className={input} name="description" defaultValue={product.description ?? ""} aria-label={`Descrição de ${product.name}`} />
                      <input className={input} name="price" type="number" step="0.01" min="0" defaultValue={(product.price_cents / 100).toFixed(2)} required aria-label={`Preço de ${product.name}`} />
                      <button type="submit" className="min-h-9 rounded-md bg-[#315F42] text-sm text-white transition hover:bg-[#234B39] active:scale-[.99]">Salvar</button>
                    </form>
                  </details>
                  <div className="mt-3 flex flex-wrap gap-4">
                    <form action={setProductAvailabilityAction}>
                      <input type="hidden" name="restaurantId" value={restaurantId} />
                      <input type="hidden" name="productId" value={product.id} />
                      <input type="hidden" name="available" value={String(!product.is_available)} />
                      <button type="submit" className="text-xs font-semibold text-[#315F42] transition hover:text-[#193B2B]">
                        {product.is_available ? "Pausar" : "Reativar"}
                      </button>
                    </form>
                    <form action={deleteProductAction}>
                      <input type="hidden" name="restaurantId" value={restaurantId} />
                      <input type="hidden" name="productId" value={product.id} />
                      <button type="submit" className="text-xs font-semibold text-red-700 transition hover:text-red-900">Excluir</button>
                    </form>
                  </div>
                </article>
              ))}
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
