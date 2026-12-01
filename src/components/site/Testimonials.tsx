import { motion, useReducedMotion } from "framer-motion";
import { Linkedin, Pause, Play } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { canAutoplayTestimonials, getTestimonialBackgroundIndexes, getTestimonialDeckIndex, testimonials, type TestimonialShuffle } from "@/data/testimonials";
import { Reveal } from "./Reveal";
import { useScreenVisibility } from "./screen-context";

const LINKEDIN_PROFILE = "https://www.linkedin.com/in/atiq-umer/";
const AUTOPLAY_DELAY = 4000;
const SHUFFLE_TRANSITION = { type: "spring", stiffness: 340, damping: 30, mass: 0.62 } as const;

type Props = {
  currentIndex: number;
  shuffle: TestimonialShuffle | null;
  onIndexChange: (index: number) => void;
  onShuffleSettled: (id: number) => void;
  manuallyPaused: boolean;
  onManualPauseChange: (paused: boolean) => void;
  interactionPaused: boolean;
  onInteractionChange: (copy: "primary" | "mirror", type: "hover" | "focus", value: boolean) => void;
  ariaHidden?: boolean;
};

function initials(name: string) {
  return name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
}

function TestimonialContent({ item, linked = false }: { item: typeof testimonials[number]; linked?: boolean }) {
  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="t-meta text-muted-foreground">Recommendation</p>
        <span aria-hidden className="font-display text-[12cqw] leading-[0.5] text-ink/12 @2xl:text-[3.8cqw]">“</span>
      </div>
      <blockquote className="mt-[3cqw] flex min-h-0 flex-1 flex-col @2xl:mt-[0.8cqw]">
        <p className="text-[clamp(0.88rem,3.85cqw,1rem)] leading-[1.5] text-ink @2xl:text-[clamp(0.88rem,1.05cqw,1rem)]">{item.testimonial}</p>
        <footer className="mt-auto flex items-center gap-[2.5cqw] border-t border-ink/18 pt-[3cqw] @2xl:gap-[0.8cqw] @2xl:pt-[0.85cqw]">
          <span aria-hidden className="grid size-[10cqw] shrink-0 place-items-center rounded-full bg-ink text-[3cqw] font-medium text-paper @2xl:size-[2.6cqw] @2xl:text-[0.75cqw]">{initials(item.name)}</span>
          <cite className="min-w-0 not-italic">
            <span className="t-meta block text-ink">{item.name}</span>
            <span className="t-meta mt-[0.4cqw] block text-muted-foreground @2xl:mt-[0.1cqw]">{item.role}</span>
            <span className="t-meta mt-[0.65cqw] block text-muted-foreground @2xl:mt-[0.2cqw]">{item.relationship} · {item.date}</span>
          </cite>
        </footer>
        {linked && <a href={item.profileUrl ?? LINKEDIN_PROFILE} target="_blank" rel="noopener noreferrer" className="t-meta mt-[2.5cqw] inline-flex w-fit items-center gap-1 text-muted-foreground transition-colors hover:text-ink @2xl:mt-[0.7cqw]"><Linkedin aria-hidden className="size-[1.1em]" />{item.source}</a>}
      </blockquote>
    </>
  );
}

/**
 * The parent owns the semantic index and shuffle token, so the two phone-screen
 * copies always agree. This component only schedules autoplay for the primary copy.
 */
export function Testimonials({ currentIndex, shuffle, onIndexChange, onShuffleSettled, manuallyPaused, onManualPauseChange, interactionPaused, onInteractionChange, ariaHidden = false }: Props) {
  const reducedMotion = useReducedMotion() ?? false;
  const [deckRef, inScreen] = useScreenVisibility<HTMLDivElement>();
  const [documentHidden, setDocumentHidden] = useState(false);
  const total = testimonials.length;
  const active = testimonials[currentIndex] ?? testimonials[0];
  const outgoing = shuffle ? testimonials[shuffle.outgoingIndex] : undefined;
  const backgroundIndexes = useMemo(() => getTestimonialBackgroundIndexes(currentIndex, total), [currentIndex, total]);
  const autoplay = canAutoplayTestimonials({ total, visible: inScreen, documentHidden, hovering: interactionPaused, focusWithin: interactionPaused, manuallyPaused, reducedMotion });

  useEffect(() => {
    if (ariaHidden) return;
    const update = () => setDocumentHidden(document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, [ariaHidden]);

  useEffect(() => {
    if (ariaHidden || !autoplay) return;
    const timer = window.setTimeout(() => onIndexChange(getTestimonialDeckIndex(currentIndex, 1, total)), AUTOPLAY_DELAY);
    return () => window.clearTimeout(timer);
  }, [ariaHidden, autoplay, currentIndex, onIndexChange, total]);

  if (!active) return null;

  const pauseLabel = manuallyPaused ? "Resume automatic testimonials" : "Pause automatic testimonials";
  const copy = ariaHidden ? "mirror" : "primary";

  return (
    <section
      className="overflow-hidden bg-paper px-[6cqw] py-[8cqw] text-ink @2xl:px-[3.5cqw] @2xl:py-[3cqw]"
      onMouseEnter={() => onInteractionChange(copy, "hover", true)}
      onMouseLeave={() => onInteractionChange(copy, "hover", false)}
      onFocusCapture={() => onInteractionChange(copy, "focus", true)}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) onInteractionChange(copy, "focus", false); }}
    >
      <h2 className="sr-only">Testimonials</h2>
      <div className="flex items-center justify-between gap-3">
        <p className="t-meta text-muted-foreground">[ Kind words ]</p>
        <div className="flex items-center gap-1" aria-label="Choose a recommendation">
          {testimonials.map((item, itemIndex) => <button key={item.id} type="button" onClick={() => onIndexChange(itemIndex)} aria-label={`Show recommendation ${itemIndex + 1} from ${item.name}`} aria-current={itemIndex === currentIndex ? "true" : undefined} className={`grid min-h-6 min-w-6 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${itemIndex === currentIndex ? "" : "hover:bg-secondary"}`}><span aria-hidden className={`block rounded-full border border-ink/35 transition-[transform,background-color] duration-200 ${itemIndex === currentIndex ? "size-3 scale-110 bg-ink" : "size-2 bg-paper"}`} /></button>)}
          <button type="button" onClick={() => onManualPauseChange(!manuallyPaused)} aria-label={pauseLabel} className="ml-1 grid min-h-6 min-w-6 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">{manuallyPaused ? <Play aria-hidden className="size-3" /> : <Pause aria-hidden className="size-3" />}</button>
        </div>
      </div>
      <Reveal delay={0.08} y={10} className="mt-[3cqw] @2xl:mt-[1cqw]">
        <div
          ref={deckRef}
          role="group"
          aria-roledescription="testimonial card deck"
          aria-label={`Recommendation ${currentIndex + 1} of ${total}: ${active.name}`}
          className="relative mx-auto h-[min(108cqw,23rem)] min-h-[21.5rem] w-full max-w-[31rem] @2xl:h-[clamp(19rem,27cqw,22.5rem)] @2xl:min-h-0"
        >
          <span aria-hidden className="pointer-events-none absolute left-1/2 top-0 z-50 h-[5cqw] w-[16cqw] max-h-7 max-w-24 -translate-x-1/2 rounded-b-md border-x border-b border-frame bg-secondary shadow-[0_7px_12px_-10px_color-mix(in_oklab,var(--ink)_65%,transparent)] @2xl:h-[1.5cqw] @2xl:w-[4.6cqw]"><span className="absolute left-1/2 top-[27%] h-[28%] w-[45%] -translate-x-1/2 rounded-full bg-frame/70" /></span>

          {backgroundIndexes.slice().reverse().map((itemIndex, reverseDepth) => {
            const item = testimonials[itemIndex];
            if (!item) return null;
            const depth = backgroundIndexes.length - reverseDepth;
            const rotation = depth === 1 ? -3.5 : 3.5;
            return <motion.div key={item.id} aria-hidden data-testid="testimonial-background-card" className={`pointer-events-none absolute left-1/2 top-[2cqw] h-[calc(100%-2cqw)] w-[93%] -translate-x-1/2 rounded-[14px] border border-ink/12 ${depth === 1 ? "bg-secondary" : "bg-muted"}`} animate={{ x: depth * 7, y: depth * 8, rotate: reducedMotion ? 0 : rotation, scale: 1 - depth * 0.018, zIndex: 10 - depth }} transition={reducedMotion ? { duration: 0 } : SHUFFLE_TRANSITION} />;
          })}

          <motion.article key={active.id} data-testid="testimonial-readable-card" data-card-layer="front" className="absolute left-1/2 top-[2cqw] z-30 flex h-[calc(100%-2cqw)] w-[93%] -translate-x-1/2 flex-col rounded-[14px] border border-ink/15 bg-paper p-[5cqw] shadow-[0_16px_30px_-26px_color-mix(in_oklab,var(--ink)_70%,transparent)] @2xl:p-[1.5cqw]" initial={false} animate={{ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }} transition={reducedMotion ? { duration: 0 } : SHUFFLE_TRANSITION}>
            <TestimonialContent item={active} linked />
          </motion.article>

          {outgoing && shuffle && <motion.article key={`outgoing-${shuffle.id}`} aria-hidden data-testid="testimonial-outgoing-card" className="pointer-events-none absolute left-1/2 top-[2cqw] z-40 flex h-[calc(100%-2cqw)] w-[93%] -translate-x-1/2 flex-col rounded-[14px] border border-ink/15 bg-paper p-[5cqw] shadow-[0_16px_30px_-26px_color-mix(in_oklab,var(--ink)_70%,transparent)] @2xl:p-[1.5cqw]" initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }} animate={{ x: shuffle.direction * 620, y: -10, rotate: reducedMotion ? 0 : shuffle.direction * 4, opacity: 1 }} transition={reducedMotion ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }} onAnimationComplete={() => !ariaHidden && onShuffleSettled(shuffle.id)}>
            <TestimonialContent item={outgoing} />
          </motion.article>}

        </div>
      </Reveal>

      <p className="sr-only" aria-live="polite">Recommendation {currentIndex + 1} of {total}: {active.name}</p>
      <Reveal delay={0.14} y={6} className="mt-[4cqw] flex items-center justify-between gap-3 @2xl:mt-[1cqw]">
        <p className="t-meta text-muted-foreground">LinkedIn recommendations summarized for brevity.</p>
        <a href={LINKEDIN_PROFILE} target="_blank" rel="noopener noreferrer" className="t-meta shrink-0 border-b border-ink/40 pb-0.5 transition-colors hover:border-ink">LinkedIn ↗</a>
      </Reveal>
    </section>
  );
}
