"use client";
// Navigasi kategori yang menempel di bawah header; kategori yang sedang dibaca ikut menyala.
import { useEffect, useState } from "react";
import { smoothScrollTo } from "@/components/animations/SmoothScroll";
import { WRAP } from "@/components/templates/gerabah/shared";

export default function GerabahMenuNav({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-30% 0px -65% 0px" },
    );
    items.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [items]);

  return (
    <nav aria-label="Kategori menu" className="sticky top-[68px] z-20 border-b border-[var(--gr-line)] bg-[rgb(18_12_10/0.82)] backdrop-blur-xl md:top-20">
      <ul className={`${WRAP} gr-scroll flex gap-8 overflow-x-auto`}>
        {items.map(({ id, label }) => (
          <li key={id} className="shrink-0">
            <a
              href={`#${id}`}
              aria-current={active === id ? "true" : undefined}
              onClick={(e) => {
                const el = document.getElementById(id);
                if (!el) return;
                e.preventDefault();
                history.replaceState(null, "", `#${id}`);
                smoothScrollTo(el.getBoundingClientRect().top + window.scrollY - 128);
              }}
              className={`relative flex min-h-14 items-center text-base font-medium transition-colors duration-300 ${active === id ? "text-white" : "text-[var(--gr-dim)] hover:text-white"}`}
            >
              {label}
              <span
                aria-hidden
                className={`absolute inset-x-0 bottom-0 h-[2px] origin-left bg-[var(--gr-bara)] transition-transform duration-500 ${active === id ? "scale-x-100" : "scale-x-0"}`}
              />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
