"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { LoaderCircle, Plus } from "lucide-react";
import Image from "next/image";
import { createProductAction } from "@/src/app/dashboard/restaurant/actions";
import { PRODUCT_IMAGE_ACCEPT } from "@/src/lib/supabase/product-image-validation";

const inputClass = "mt-2 block min-h-11 w-full rounded-md border border-[#234B39]/15 bg-[#FAFBF8] px-3.5 text-sm outline-none transition focus:border-[#3D7856] focus:ring-4 focus:ring-[#315F42]/10";

type CategoryOption = { id: string; name: string };
type ProductCreateFormState = Awaited<ReturnType<typeof createProductAction>>;

export function ProductCreateForm({ restaurantId, categories }: { restaurantId: string; categories: CategoryOption[] }) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const submissionInProgress = useRef(false);
  const [state, formAction, pending] = useActionState(async (previousState: ProductCreateFormState, formData: FormData) => {
    const result = await createProductAction(previousState, formData);
    if (result.success) {
      formRef.current?.reset();
      setPreviewUrl(null);
    }
    return result;
  }, {});

  useEffect(() => {
    if (!pending) submissionInProgress.current = false;
  }, [pending]);

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    setPreviewUrl(file ? URL.createObjectURL(file) : null);
  }

  function fieldError(field: "categoryId" | "name" | "description" | "price" | "isAvailable" | "image") {
    return state.fieldErrors?.[field];
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submissionInProgress.current) return;
    submissionInProgress.current = true;
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return (
    <form ref={formRef} action={formAction} onSubmit={handleSubmit} className="mt-4 grid gap-3">
      <input type="hidden" name="restaurantId" value={restaurantId} />

      <label className="text-sm font-medium">
        Categoria
        <select className={inputClass} name="categoryId" required aria-invalid={Boolean(fieldError("categoryId"))}>
          {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select>
        {fieldError("categoryId") && <span className="mt-1 block text-xs text-red-700">{fieldError("categoryId")}</span>}
      </label>

      <label className="text-sm font-medium">
        Nome do prato
        <input className={inputClass} name="name" required maxLength={120} aria-invalid={Boolean(fieldError("name"))} />
        {fieldError("name") && <span className="mt-1 block text-xs text-red-700">{fieldError("name")}</span>}
      </label>

      <label className="text-sm font-medium">
        Descrição
        <textarea className={`${inputClass} min-h-24 resize-y py-3`} name="description" maxLength={2000} aria-invalid={Boolean(fieldError("description"))} />
        {fieldError("description") && <span className="mt-1 block text-xs text-red-700">{fieldError("description")}</span>}
      </label>

      <label className="text-sm font-medium">
        Preço (R$)
        <input className={inputClass} type="number" step="0.01" min="0" max="100000" name="price" required aria-invalid={Boolean(fieldError("price"))} />
        {fieldError("price") && <span className="mt-1 block text-xs text-red-700">{fieldError("price")}</span>}
      </label>

      <label className="text-sm font-medium">
        Disponibilidade
        <select className={inputClass} name="isAvailable" defaultValue="true" required aria-invalid={Boolean(fieldError("isAvailable"))}>
          <option value="true">Disponível no cardápio</option>
          <option value="false">Indisponível (pausado)</option>
        </select>
        {fieldError("isAvailable") && <span className="mt-1 block text-xs text-red-700">{fieldError("isAvailable")}</span>}
      </label>

      <label className="text-sm font-medium">
        Foto do prato
        <input className={`${inputClass} file:mr-3 file:rounded file:border-0 file:bg-[#EAF3E9] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#315A3C]`} name="image" type="file" accept={PRODUCT_IMAGE_ACCEPT} onChange={handleImageChange} required aria-invalid={Boolean(fieldError("image"))} />
        <span className="mt-1 block text-xs font-normal text-[#758078]">JPG, PNG ou WebP · até 900 KB. A foto também gera o modelo visual 3D.</span>
        {previewUrl && <span className="mt-3 flex items-center gap-3 text-xs font-normal text-[#667168]"><Image src={previewUrl} alt="Prévia da foto selecionada para o prato" width={64} height={64} unoptimized className="size-16 rounded-md border border-[#234B39]/10 bg-white object-contain" />Prévia da imagem selecionada</span>}
        {fieldError("image") && <span className="mt-1 block text-xs text-red-700">{fieldError("image")}</span>}
      </label>

      {state.error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">{state.error}</p>}
      {state.success && <p role="status" className="rounded-md border border-[#BFD6C2] bg-[#EAF3E9] p-3 text-sm text-[#294C35]">Prato cadastrado. A lista foi atualizada.</p>}

      <button type="submit" disabled={pending} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-[#315F42] px-4 text-sm font-semibold text-white transition hover:bg-[#234B39] active:scale-[.99] disabled:cursor-wait disabled:opacity-65">
        {pending ? <><LoaderCircle size={16} className="animate-spin" />Salvando prato…</> : <><Plus size={16} />Cadastrar prato</>}
      </button>
    </form>
  );
}
