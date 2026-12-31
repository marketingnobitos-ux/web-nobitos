// Bagian kecil yang dipakai bersama halaman template KARI.
import { Fragment, type CSSProperties } from "react";
import type { KariPhoto } from "@/data/brands/ayam-goreng-kari";
import { imageSrcSet } from "@/lib/image";

export const KARI_NAV = [
  { href: "/menu", label: "Menu" },
  { href: "/cerita", label: "Cerita" },
  { href: "/cabang", label: "Lokasi" },
] as const;

type PhotoProps = { photo: KariPhoto; sizes: string; className?: string; priority?: boolean; early?: boolean; decorative?: boolean };

/**
 * Foto dengan srcSet. `priority` untuk foto LCP, `early` untuk foto yang harus siap sebelum dianimasikan masuk,
 * `decorative` kalau isinya sudah disebut teks di dekatnya.
 */
export function Photo({ photo, sizes, className = "", priority = false, early = false, decorative = false }: PhotoProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photo.src}
      srcSet={imageSrcSet(photo.src)}
      sizes={sizes}
      alt={decorative ? "" : photo.alt}
      width={photo.width}
      height={photo.height}
      loading={priority || early ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : early ? "low" : undefined}
      decoding={priority ? undefined : "async"}
      className={className}
    />
  );
}

/** Tanda hubung yang tidak memutus baris ("At-Taqwa" tetap satu kata). */
export const rapat = (text: string) => text.replaceAll("-", "\u2011");

/**
 * Judul gaya feed: frasa yang diapit *bintang* jadi tebal dan tidak terpotong baris. Dipecah per kata supaya bisa
 * dianimasikan (kr-kata), spasi tetap teks biasa. Tanda hubung dibuat tidak putus baris ("at-taqwa").
 */
export function Judul({ text }: { text: string }) {
  let n = 0;
  const words = (part: string) =>
    part.split(" ").map((word, i) => (
      <Fragment key={i}>
        {i > 0 && " "}
        {word && (
          <span className="kr-kata">
            <span style={{ "--n": n++ } as CSSProperties}>{word}</span>
          </span>
        )}
      </Fragment>
    ));
  return rapat(text)
    .split("*")
    .map((part, i) =>
      i % 2 ? (
        <b key={i} className="whitespace-nowrap">
          {words(part)}
        </b>
      ) : (
        <Fragment key={i}>{words(part)}</Fragment>
      ),
    );
}

/** Nomor urut dua digit seperti di feed: 01, 02, 03. */
export const nomor = (i: number) => String(i + 1).padStart(2, "0");
