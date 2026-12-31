import StickObserver from "@/components/templates/anglo/StickObserver";
import { LocationCard, WRAP } from "@/components/templates/anglo/shared";
import { getAngloBranches } from "@/lib/anglo-branches";

/** Cabang Anglo (brief 4.5): kartu lokasi per cabang. */
export default async function AngloBranches({ brandId, brandName }: { brandId: string; brandName: string }) {
  const branches = await getAngloBranches(brandId);
  return (
    <div className="ag-noise bg-paper text-ink">
      <section className={`${WRAP} pb-20 pt-14 md:pb-28 md:pt-24`}>
        <h1 className="ag-marker text-[clamp(72px,12vw,150px)]">Cabang</h1>

        <ul className="mt-12 grid gap-10 md:mt-16 lg:grid-cols-2 lg:items-start">
          {branches.map((b, i) => (
            <li key={b.slug}>
              <LocationCard branch={b} brandName={brandName} heading="h2" className={i % 2 ? "md:rotate-1" : "md:-rotate-1"} />
            </li>
          ))}
        </ul>
      </section>
      <StickObserver />
    </div>
  );
}
