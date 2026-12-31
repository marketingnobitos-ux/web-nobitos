"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Chevron } from "@/components/admin/DateFilter";

const SECTION_RE = /^\/admin\/brands\/([^/]+)(?:\/(pages|menu|gallery|promos|branches))?/;

type BrandOption = { id: string; name: string };

/**
 * Pil "Brand aktif": membuka brand terpilih, tetap di bagian (menu/galeri/...) yang sama.
 * Tidak tampil di Ringkasan (/admin); di sana brand dipilih lewat `BrandFilter`, sebaris dengan filter tanggal.
 */
export default function BrandSwitcher({ brands }: { brands: BrandOption[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const match = pathname.match(SECTION_RE);
  const currentId = match && match[1] !== "new" ? match[1] : "";
  if (pathname === "/admin") return null;

  function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const id = e.target.value;
    if (!id) return;
    const section = match?.[2] ?? (currentId ? "" : "menu");
    router.push(`/admin/brands/${id}${section ? `/${section}` : ""}`);
  }

  return (
    <label className="flex w-full items-center gap-2 self-start rounded-full border border-[rgba(244,243,234,0.45)] py-1.5 pl-4 pr-1.5 text-sm sm:w-auto sm:gap-2.5 sm:py-2 sm:pl-[18px] sm:pr-2">
      <span className="shrink-0 text-[#d4dcc8]">
        <span className="sm:hidden">Brand</span>
        <span className="hidden sm:inline">Brand aktif</span>
      </span>
      <select
        value={currentId}
        onChange={onChange}
        className="min-w-0 flex-1 cursor-pointer rounded-full border-0 bg-[#f4f3ea] px-3.5 py-2 text-sm font-semibold text-[#141414] sm:flex-none"
        aria-label="Pilih brand aktif"
      >
        <option value="">— Pilih brand —</option>
        {brands.map((b) => (
          <option key={b.id} value={b.id}>
            {b.name}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Filter brand di Ringkasan: "Semua brand" atau satu brand, rentang tanggal tetap. */
export function BrandFilter({ brands, value }: { brands: BrandOption[]; value: string }) {
  const search = useSearchParams();
  const router = useRouter();

  function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const qs = new URLSearchParams(search.toString());
    if (e.target.value) qs.set("brand", e.target.value);
    else qs.delete("brand");
    router.push(`/admin${qs.size ? `?${qs}` : ""}`);
  }

  return (
    <span className="relative min-w-0 flex-1 sm:flex-none">
      <select value={value} onChange={onChange} aria-label="Filter brand" className="adm-chip !h-11 w-full cursor-pointer appearance-none text-ellipsis bg-transparent !pl-3.5 !pr-8 !text-sm sm:!pl-4">
        <option value="" className="bg-white">
          Semua brand
        </option>
        {brands.map((b) => (
          <option key={b.id} value={b.id} className="bg-white">
            {b.name}
          </option>
        ))}
      </select>
      <Chevron className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
    </span>
  );
}
