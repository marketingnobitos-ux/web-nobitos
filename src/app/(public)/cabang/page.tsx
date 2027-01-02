import AngloBranches from "@/components/templates/anglo/AngloBranches";
import BranchCard from "@/components/public/BranchCard";
import DadakBranches from "@/components/templates/dadak/DadakBranches";
import GerabahBranches from "@/components/templates/gerabah/GerabahBranches";
import KariBranch from "@/components/templates/kari/KariBranch";
import TungkuBranches from "@/components/templates/tungku/TungkuBranches";
import RestaurantJsonLd from "@/components/public/RestaurantJsonLd";
import PageJsonLd from "@/components/public/PageJsonLd";
import { requireActiveBrand } from "@/lib/active-brand";
import { getAngloBranches } from "@/lib/anglo-branches";
import { prisma } from "@/lib/prisma";
import { branchNames, brandPageMetadata, joinNames } from "@/lib/seo";

export function generateMetadata() {
  return brandPageMetadata(async (brand) => {
    const names = await branchNames(brand);
    // Brand satu outlet tanpa nomor WhatsApp: jangan menjanjikan "cabang" & WhatsApp di hasil pencarian.
    if (brand.template === "KARI") {
      const b = await prisma.branch.findFirst({ where: { brandId: brand.id }, orderBy: { order: "asc" }, select: { address: true, openHours: true } });
      return { title: "Lokasi & Jam Buka", description: `${brand.name}: ${[b?.address, b?.openHours && `Buka ${b.openHours}`].filter(Boolean).join(". ")}.`, path: "/cabang" };
    }
    // WhatsApp hanya disebut kalau ada cabang yang punya nomornya (APW belum punya).
    const hasWhatsapp =
      brand.template === "ANGLO"
        ? (await getAngloBranches(brand.id)).some((b) => b.whatsapp)
        : (await prisma.branch.count({ where: { brandId: brand.id, whatsapp: { not: null } } })) > 0;
    return {
      title: "Cabang & Kontak",
      description: `Alamat, jam buka${hasWhatsapp ? ", WhatsApp" : ""} & Google Maps ${names.length} cabang ${brand.name}: ${joinNames(names)}.`,
      path: "/cabang",
    };
  });
}

// Daftar cabang: alamat, jam buka, peta, WhatsApp/telepon.
async function CabangPageContent() {
  const brand = await requireActiveBrand();
  const jsonLd = <RestaurantJsonLd brand={brand} />;
  // ANGLO: cabang dari src/data/brands, bukan DB.
  if (brand.template === "ANGLO")
    return (
      <>
        {jsonLd}
        <AngloBranches brandId={brand.id} brandName={brand.name} />
      </>
    );
  const branches = await prisma.branch.findMany({ where: { brandId: brand.id }, orderBy: { order: "asc" }, include: { hours: true } });

  if (brand.template === "DADAK")
    return (
      <>
        {jsonLd}
        <DadakBranches brandName={brand.name} branches={branches} instagramUrl={brand.instagramUrl} tiktokUrl={brand.tiktokUrl} />
      </>
    );

  if (brand.template === "GERABAH")
    return (
      <>
        {jsonLd}
        <GerabahBranches brandName={brand.name} branches={branches} instagramUrl={brand.instagramUrl} tiktokUrl={brand.tiktokUrl} />
      </>
    );

  if (brand.template === "KARI")
    return (
      <>
        {jsonLd}
        <KariBranch branches={branches} instagramUrl={brand.instagramUrl} />
      </>
    );

  if (brand.template === "TUNGKU")
    return (
      <>
        {jsonLd}
        <TungkuBranches brandName={brand.name} branches={branches} instagramUrl={brand.instagramUrl} tiktokUrl={brand.tiktokUrl} />
      </>
    );

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      {jsonLd}
      <h1 className="text-3xl font-bold sm:text-4xl">Cabang & Kontak</h1>
      <p className="mt-2 text-gray-600">
        {branches.length} cabang {brand.name} siap melayani Anda.
      </p>

      {branches.length ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {branches.map((branch) => (
            <BranchCard key={branch.id} branch={branch} brandName={brand.name} />
          ))}
        </div>
      ) : (
        <p className="mt-6 text-gray-500">Info cabang belum tersedia.</p>
      )}
    </section>
  );
}

/** Isi halaman + JSON-LD tambahan (breadcrumb). */
export default async function CabangPage() {
  const brand = await requireActiveBrand();
  return (
    <>
      <PageJsonLd brand={brand} path="/cabang" />
      <CabangPageContent />
    </>
  );
}
