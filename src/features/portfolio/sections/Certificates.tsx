import { useEffect, useRef, useState } from "react";
import { usePortfolioContent, type Certificate } from "../data/content";
import { cn } from "@/shared/lib/utils";
import { Icon } from "@/shared/ui/Icon";
import { Reveal } from "@/shared/ui/Reveal";
import { SectionHead } from "@/shared/ui/SectionHead";

function Seal({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <circle
        cx="24"
        cy="24"
        r="21"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
      <circle
        cx="24"
        cy="24"
        r="14.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="m17 24 5 5 9-10"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CertPhoto({
  cert,
  big = false,
}: {
  cert: Certificate;
  big?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (!cert.image || failed) {
    return (
      <div
        className={cn(
          "relative overflow-hidden rounded-lg border border-amber/30 bg-panel text-center",
          big
            ? "p-6 sm:p-10 md:p-12"
            : "flex aspect-[4/3] flex-col items-center justify-center p-6",
        )}
      >
        <Seal className="absolute -top-6 -right-6 size-36 text-amber/[0.08]" />
        <p className="font-mono text-xs tracking-[0.45em] text-amber uppercase">
          {cert.issuer}
        </p>
        <p className="mt-4 font-mono text-[10px] tracking-[0.3em] text-dim uppercase">
          Certificate of Completion
        </p>
        <h4
          className={cn(
            "mt-3 font-display font-bold text-paper",
            big ? "text-3xl md:text-4xl" : "text-xl",
          )}
        >
          {cert.title}
        </h4>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-line bg-ink">
      <img
        src={cert.image}
        alt={`${cert.title} certificate`}
        loading={big ? "eager" : "lazy"}
        decoding="async"
        onError={() => setFailed(true)}
        className={cn(
          "w-full",
          big
            ? "max-h-[65vh] object-contain"
            : "aspect-[4/3] object-cover object-top transition-transform duration-500 group-hover:scale-105",
        )}
      />
    </div>
  );
}

function CertCard({ cert, onOpen }: { cert: Certificate; onOpen: () => void }) {
  return (
    <button
      onClick={onOpen}
      className="card-lift group relative flex h-full w-full flex-col overflow-hidden rounded-lg border border-amber/25 bg-panel text-left hover:border-amber/60"
    >
      <div className="p-3">
        <CertPhoto cert={cert} />
      </div>
      <div className="flex flex-1 items-start justify-between gap-3 border-t border-line p-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] font-semibold tracking-[0.3em] text-amber uppercase">
              {cert.issuer}
            </span>
            <span className="grid size-5 place-items-center rounded-full border border-amber/40 text-amber">
              <Icon name="check" className="size-3" />
            </span>
          </div>
          <h4 className="mt-2 font-display text-lg font-bold leading-snug text-paper transition-colors group-hover:text-amber">
            {cert.title}
          </h4>
          <p className="mt-1 text-xs font-mono tracking-[0.15em] text-dim uppercase">
            Verified credential
          </p>
        </div>
        <span className="mt-1 grid size-9 shrink-0 place-items-center rounded-full border border-line text-mist transition-all duration-300 group-hover:rotate-90 group-hover:border-amber/60 group-hover:text-amber">
          <Icon name="plus" className="size-4" />
        </span>
      </div>
    </button>
  );
}

export default function Certificates() {
  const { certificates } = usePortfolioContent();
  const [selected, setSelected] = useState<Certificate | null>(null);
  const [closing, setClosing] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const closePreview = () => setClosing(true);

  useEffect(() => {
    if (!selected) return;
    const trigger = document.activeElement as HTMLElement | null;
    dialogRef.current?.showModal();
    return () => trigger?.focus({ preventScroll: true });
  }, [selected]);

  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(
      () => {
        dialogRef.current?.close();
        setSelected(null);
        setClosing(false);
      },
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 220,
    );
    return () => window.clearTimeout(timer);
  }, [closing]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && selected) closePreview();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  useEffect(() => {
    document.body.style.overflow = selected ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [selected]);

  return (
    <section id="certificates" className="relative py-16 md:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHead
          index="05"
          title="Certificates"
          sub="Verified credentials"
        />

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {certificates.map((cert, i) => (
            <Reveal key={cert.id} delay={(i % 3) * 80}>
              <CertCard cert={cert} onOpen={() => setSelected(cert)} />
            </Reveal>
          ))}
        </div>
      </div>

      {selected && (
        <dialog
          ref={dialogRef}
          aria-label={selected.title}
          onCancel={(event) => {
            event.preventDefault();
            closePreview();
          }}
          className={cn(
            "project-preview fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-transparent p-4 text-paper open:flex open:items-center open:justify-center md:p-8",
            closing && "is-closing",
          )}
        >
          <div
            className="preview-backdrop absolute inset-0 bg-ink/85 backdrop-blur-md"
            aria-hidden="true"
            onClick={closePreview}
          />
          <div className="preview-panel relative max-h-[90dvh] w-full max-w-5xl overflow-y-auto overscroll-contain rounded-2xl border border-line bg-pit p-5 pt-16 shadow-2xl md:p-8 md:pt-16">
            <button
              onClick={closePreview}
              aria-label="Close"
              className="absolute top-4 right-4 z-10 grid size-11 place-items-center md:size-10 rounded-md border border-line bg-ink text-mist transition-colors hover:border-amber/60 hover:text-amber"
            >
              <Icon name="close" className="size-4" />
            </button>
            <CertPhoto key={selected.id} cert={selected} big />
            <div className="mt-6 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-2xl font-bold text-paper md:text-3xl">
                {selected.title}
              </h3>
              <span className="font-mono text-[11px] tracking-[0.25em] text-amber uppercase">
                {selected.issuer}
              </span>
            </div>
            <p className="mt-3 leading-relaxed text-mist">
              {selected.description}
            </p>
            <a
              href={selected.url}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-amber px-6 py-3 font-mono text-sm font-semibold text-ink transition-all duration-300 hover:brightness-110 hover:shadow-[0_0_28px_rgba(255,194,75,0.3)]"
            >
              Verify Credential
              <Icon name="external" className="size-4" />
            </a>
          </div>
        </dialog>
      )}
    </section>
  );
}
