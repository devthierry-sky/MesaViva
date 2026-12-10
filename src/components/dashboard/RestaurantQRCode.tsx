"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { ArrowUpRight, Eye } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[character]!);
}

export function RestaurantQRCode({ slug, restaurantName = "Seu restaurante" }: { slug: string; restaurantName?: string }) {
  const origin = useSyncExternalStore(() => () => {}, () => window.location.origin, () => "");
  const url = origin ? `${origin}/menu/${slug}?origem=qr` : "";
  const canvas = useRef<HTMLCanvasElement>(null);
  const [message, setMessage] = useState("");

  function download() {
    const source = canvas.current;
    if (!source) {
      setMessage("O QR Code ainda não está pronto para baixar.");
      return;
    }
    try {
      const link = document.createElement("a");
      link.download = `${slug}-qrcode.png`;
      link.href = source.toDataURL("image/png");
      link.click();
      setMessage("");
    } catch (error) {
      console.error("Could not export the restaurant QR code as PNG.", error);
      setMessage("Não foi possível gerar o PNG. Tente novamente.");
    }
  }

  function print() {
    const source = canvas.current;
    if (!source) {
      setMessage("O QR Code ainda não está pronto para imprimir.");
      return;
    }
    const printWindow = window.open("", "_blank", "width=720,height=720");
    if (!printWindow) {
      setMessage("Permita pop-ups para imprimir ou salvar o QR Code em PDF.");
      return;
    }
    try {
      const image = source.toDataURL("image/png");
      printWindow.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>QR Code · ${escapeHtml(restaurantName)}</title><style>body{font:16px Arial,sans-serif;color:#193b2b;display:grid;place-items:center;min-height:95vh;margin:0}.sheet{text-align:center;border:2px solid #315f42;border-radius:20px;padding:38px;width:420px}.brand{font-weight:700;color:#315f42;letter-spacing:.08em}img{width:280px;height:280px;margin:30px auto;display:block}.url{font-size:13px;color:#687168;overflow-wrap:anywhere}@media print{.sheet{border:2px solid #315f42}}</style></head><body><main class="sheet"><p class="brand">MESAVIVA 3D</p><h1>${escapeHtml(restaurantName)}</h1><p>Aponte a câmera para abrir o cardápio</p><img src="${escapeHtml(image)}" alt="QR Code do cardápio"><p class="url">${escapeHtml(url)}</p></main></body></html>`);
      printWindow.document.close();
      window.setTimeout(() => {
        printWindow.focus();
        printWindow.print();
      }, 300);
      setMessage("");
    } catch (error) {
      printWindow.close();
      console.error("Could not prepare the restaurant QR code for printing.", error);
      setMessage("Não foi possível preparar a impressão. Tente novamente.");
    }
  }

  return (

    <div className="grid grid-cols-1 min-[520px]:grid-cols-[160px_minmax(0,1fr)] items-center gap-5 rounded-md bg-[#F4F6F2] p-4">


      <div className="flex justify-center">
        <div
          role="img"
          aria-label={`QR Code público do cardápio de ${restaurantName}`}
          className="w-fit rounded-md bg-white p-2"
        >
          {url ? (
            <QRCodeCanvas
              ref={canvas}
              value={url}
              size={160}
              level="H"
              includeMargin
            />
          ) : (
            <div className="size-40 animate-pulse rounded bg-[#E8ECE6]" />
          )}
        </div>
      </div>

      <div className="min-w-0 space-y-3">
        <div>
          <h3 className="font-semibold">
            QR Code do cardápio
          </h3>
          <p className="mt-1 text-sm leading-6 text-[#667168]">
            Baixe e coloque nas mesas. O código abre o cardápio publicado e registra o acesso como origem QR, sem identificar a pessoa.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            disabled={!url}
            onClick={download}
            className="min-h-10 w-full rounded-md bg-[#234B39] px-4 text-sm font-bold text-white transition hover:bg-[#193B2B] active:scale-[.99] disabled:opacity-50"
          >
            Baixar PNG
          </button>
          <button
            type="button"
            disabled={!url}
            onClick={print}
            className="min-h-10 w-full rounded-md border border-[#234B39]/15 bg-white px-4 text-sm font-bold text-[#315F42] transition hover:bg-[#F8FAF7] active:scale-[.99] disabled:opacity-50"
          >
            Imprimir / salvar em PDF
          </button>
          <Link
            href={`/menu/${slug}`}
            target="_blank"
            rel="noreferrer"
            className="col-span-1 sm:col-span-2 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-md border border-[#234B39]/15 bg-white px-4 text-sm font-bold text-[#315F42] transition hover:bg-[#F8FAF7]"
          >
            <Eye size={15} />
            Visualizar como cliente
            <ArrowUpRight size={14} />
          </Link>
        </div>
        {message && (
          <p role="alert" className="text-sm text-red-700">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
