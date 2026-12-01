import { motion, useReducedMotion } from "framer-motion";
import { Linkedin, Pause, Play } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { canAutoplayTestimonials, getTestimonialBackgroundIndexes, getTestimonialDeckIndex, testimonials, type TestimonialShuffle } from "@/data/testimonials";
import { Reveal } from "./Reveal";
import { useScreenVisibility } from "./screen-context";

const LINKEDIN_PROFILE = "https://www.linkedin.com/in/atiq-umer/";
const AUTOPLAY_DELAY = 3000;
const SHUFFLE_TRANSITION = { type: "spring", stiffness: 320, damping: 28, mass: 0.64 } as const;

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

type CardControlsProps = Pick<Props, "currentIndex" | "onIndexChange" | "manuallyPaused" | "onManualPauseChange">;

function initials(name: string) {
  return name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
}

function PaperStrap() {
  return (
    <span aria-hidden data-testid="testimonial-paper-strap" className="pointer-events-none absolute left-1/2 top-0 z-20 -translate-x-1/2">
      <span className="absolute left-1/2 top-[2.4cqw] h-[1.7cqw] w-[18cqw] min-h-1 min-w-10 -translate-x-1/2 rounded-full bg-ink/14 shadow-[inset_0_1px_1px_color-mix(in_oklab,var(--ink)_30%,transparent)] @2xl:top-[0.55cqw] @2xl:h-[0.5cqw] @2xl:w-[5cqw]" />
      <span className="absolute left-1/2 -top-[2.4cqw] grid h-[7.2cqw] w-[15cqw] min-h-8 min-w-16 -translate-x-1/2 place-items-center rounded-b-[0.7rem] border-x border-b border-ink/14 bg-secondary shadow-[0_8px_16px_-13px_color-mix(in_oklab,var(--ink)_70%,transparent)] @2xl:-top-[0.7cqw] @2xl:h-[2cqw] @2xl:w-[4.1cqw]">
        <span className="h-[1.5cqw] w-[7cqw] min-h-[3px] min-w-7 rounded-full bg-ink/18 shadow-[inset_0_1px_1px_color-mix(in_oklab,var(--paper)_70%,transparent)] @2xl:h-[0.38cqw] @2xl:w-[1.8cqw]" />
      </span>
    </span>
  );
}

function CardControls({ currentIndex, onIndexChange, manuallyPaused, onManualPauseChange }: CardControlsProps) {
  const pauseLabel = manuallyPaused ? "Resume automatic testimonials" : "Pause automatic testimonials";

  return (
    <div className="flex items-center gap-0.5" aria-label="Choose a recommendation">
      {testimonials.map((item, itemIndex) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onIndexChange(itemIndex)}
          aria-label={`Show recommendation ${itemIndex + 1} from ${item.name}`}
          aria-current={itemIndex === currentIndex ? "true" : undefined}
          className={`grid min-h-6 min-w-6 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${itemIndex === currentIndex ? "" : "hover:bg-secondary"}`}
        >
          <span aria-hidden className={`block rounded-full border border-ink/35 transition-[transform,background-color] duration-200 ${itemIndex === currentIndex ? "size-3 scale-110 bg-ink" : "size-2 bg-paper"}`} />
        </button>
      ))}
      <button type="button" onClick={() => onManualPauseChange(!manuallyPaused)} aria-label={pauseLabel} className="ml-1 grid min-h-6 min-w-6 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
        {manuallyPaused ? <Play aria-hidden className="size-3" /> : <Pause aria-hidden className="size-3" />}
      </button>
    </div>
  );
}

function TestimonialContent({ item, controls, linked = false }: { item: typeof testimonials[number]; controls?: CardControlsProps; linked?: boolean }) {
  return (
    <>
      <PaperStrap />
      <header className="flex items-center justify-between gap-3">
        <h3 className="font-sans text-[clamp(0.7rem,2.8cqw,0.82rem)] font-semibold tracking-[0.06em] text-muted-foreground @2xl:text-[clamp(0.66rem,0.75cqw,0.78rem)]">KIND WORDS.</h3>
        {controls && <CardControls {...controls} />}
      </header>
      <span aria-hidden className="mt-[4cqw] block font-display text-[16cqw] leading-[0.28] text-ink/14 @2xl:mt-[1.05cqw] @2xl:text-[4.2cqw]">“</span>
      <blockquote className="mt-[2.2cqw] flex min-h-0 flex-1 flex-col @2xl:mt-[0.65cqw]">
        <p className="font-sans text-[clamp(0.94rem,4cqw,1.12rem)] leading-[1.53] tracking-[-0.012em] text-ink @2xl:text-[clamp(0.94rem,1.12cqw,1.12rem)]">{item.testimonial}</p>
        <footer className="mt-auto flex items-center gap-[2.5cqw] pt-[4cqw] pr-9 @2xl:gap-[0.8cqw] @2xl:pt-[1.1cqw]">
          <span aria-hidden className="grid size-[10cqw] shrink-0 place-items-center rounded-full bg-ink font-sans text-[3cqw] font-semibold text-paper @2xl:size-[2.65cqw] @2xl:text-[0.76cqw]">{initials(item.name)}</span>
          <cite className="min-w-0 not-italic">
            <span className="block font-sans text-[clamp(0.83rem,3.2cqw,0.98rem)] font-semibold leading-tight tracking-[-0.01em] text-ink @2xl:text-[clamp(0.78rem,0.92cqw,0.98rem)]">{item.name}</span>
            <span className="mt-[0.55cqw] block font-sans text-[clamp(0.68rem,2.65cqw,0.79rem)] leading-[1.35] text-muted-foreground @2xl:mt-[0.16cqw] @2xl:text-[clamp(0.65rem,0.7cqw,0.76rem)]">{item.role}</span>
            <span className="mt-[0.55cqw] block font-sans text-[clamp(0.65rem,2.45cqw,0.74rem)] leading-[1.3] text-muted-foreground @2xl:mt-[0.12cqw] @2xl:text-[clamp(0.62rem,0.64cqw,0.7rem)]">{item.relationship} · {item.date}</span>
          </cite>
        </footer>
      </blockquote>
      {linked && (
        <a href={item.profileUrl ?? LINKEDIN_PROFILE} target="_blank" rel="noopener noreferrer" aria-label={`View ${item.name}'s LinkedIn recommendation`} className="absolute bottom-[5cqw] right-[5cqw] grid size-7 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink @2xl:bottom-[1.45cqw] @2xl:right-[1.45cqw]">
          <Linkedin aria-hidden className="size-3.5" />
        </a>
      )}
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

  const copy = ariaHidden ? "mirror" : "primary";
  const controls = { currentIndex, onIndexChange, manuallyPaused, onManualPauseChange };

  return (
    <section
      className="overflow-hidden bg-paper px-[6cqw] py-[5cqw] text-ink @2xl:px-[3.5cqw] @2xl:py-[1.6cqw]"
      onMouseEnter={() => onInteractionChange(copy, "hover", true)}
      onMouseLeave={() => onInteractionChange(copy, "hover", false)}
      onFocusCapture={() => onInteractionChange(copy, "focus", true)}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) onInteractionChange(copy, "focus", false); }}
    >
      <h2 className="sr-only">Testimonials</h2>
      <Reveal delay={0.08} y={10}>
        <div
          ref={deckRef}
          role="group"
          aria-roledescription="testimonial card deck"
          aria-label={`Recommendation ${currentIndex + 1} of ${total}: ${active.name}`}
          className="relative mx-auto h-[min(106cqw,24rem)] min-h-[21rem] w-full max-w-[37.5rem] @2xl:h-[clamp(21rem,31cqw,25rem)] @2xl:min-h-0"
        >
          {backgroundIndexes.slice().reverse().map((itemIndex, reverseDepth) => {
            const item = testimonials[itemIndex];
            if (!item) return null;
            const depth = backgroundIndexes.length - reverseDepth;
            const rotation = depth === 1 ? -4.6 : 4.4;
            const offsetX = depth === 1 ? -11 : 12;
            return <motion.div key={item.id} aria-hidden data-testid="testimonial-background-card" className={`pointer-events-none absolute left-1/2 top-[3.2cqw] h-[calc(100%-3.2cqw)] w-[98%] -translate-x-1/2 rounded-[10px] border border-ink/10 shadow-[0_18px_34px_-30px_color-mix(in_oklab,var(--ink)_70%,transparent)] ${depth === 1 ? "bg-secondary" : "bg-muted"}`} animate={{ x: offsetX, y: depth * 8, rotate: reducedMotion ? 0 : rotation, scale: 1 - depth * 0.01, zIndex: 10 - depth }} transition={reducedMotion ? { duration: 0 } : SHUFFLE_TRANSITION} />;
          })}

          <motion.article key={active.id} data-testid="testimonial-readable-card" data-card-layer="front" className="absolute left-1/2 top-[3.2cqw] z-30 flex h-[calc(100%-3.2cqw)] w-[93%] -translate-x-1/2 flex-col rounded-[10px] border border-ink/10 bg-paper p-[5.5cqw] shadow-[0_25px_52px_-38px_color-mix(in_oklab,var(--ink)_75%,transparent),0_7px_16px_-14px_color-mix(in_oklab,var(--ink)_38%,transparent)] @2xl:p-[1.6cqw]" initial={false} animate={{ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }} transition={reducedMotion ? { duration: 0 } : SHUFFLE_TRANSITION}>
            <TestimonialContent item={active} controls={controls} linked />
          </motion.article>

          {outgoing && shuffle && <motion.article key={`outgoing-${shuffle.id}`} aria-hidden data-testid="testimonial-outgoing-card" className="pointer-events-none absolute left-1/2 top-[3.2cqw] z-40 flex h-[calc(100%-3.2cqw)] w-[93%] -translate-x-1/2 flex-col rounded-[10px] border border-ink/10 bg-paper p-[5.5cqw] shadow-[0_25px_52px_-38px_color-mix(in_oklab,var(--ink)_75%,transparent),0_7px_16px_-14px_color-mix(in_oklab,var(--ink)_38%,transparent)] @2xl:p-[1.6cqw]" initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }} animate={{ x: shuffle.direction * 620, y: -8, rotate: reducedMotion ? 0 : shuffle.direction * 3.6, opacity: 1 }} transition={reducedMotion ? { duration: 0 } : { duration: 0.43, ease: [0.22, 1, 0.36, 1] }} onAnimationComplete={() => !ariaHidden && onShuffleSettled(shuffle.id)}>
            <TestimonialContent item={outgoing} />
          </motion.article>}
        </div>
      </Reveal>

      <p className="sr-only" aria-live="polite">Recommendation {currentIndex + 1} of {total}: {active.name}</p>
      <p className="mx-auto mt-[3cqw] max-w-[37.5rem] font-sans text-[clamp(0.62rem,2.5cqw,0.74rem)] leading-relaxed text-muted-foreground @2xl:mt-[0.8cqw] @2xl:text-[clamp(0.6rem,0.65cqw,0.7rem)]">LinkedIn recommendations summarized for brevity.</p>
    </section>
  );
}
