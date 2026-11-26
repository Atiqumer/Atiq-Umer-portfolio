import { animate, useTransform, motion, useReducedMotion, type MotionValue, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, Linkedin } from "lucide-react";
import { getTestimonialDeckDirection, getTestimonialDeckIndex, testimonials, type TestimonialTransition } from "@/data/testimonials";
import { Reveal } from "./Reveal";

const LINKEDIN_PROFILE = "https://www.linkedin.com/in/atiq-umer/";
const MAX_VISIBLE_CARDS = 3;
const pad = (value: number) => String(value).padStart(2, "0");

function initials(name: string) {
  return name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
}

type Props = {
  currentIndex: number;
  transition: TestimonialTransition | null;
  dragX: MotionValue<number>;
  onIndexChange: (index: number) => void;
  onTransitionComplete?: (id: number) => void;
};

/** Compact recommendation deck. PhoneExperience owns its two shared motion values across both screen halves. */
export function Testimonials({ currentIndex, transition, dragX, onIndexChange, onTransitionComplete }: Props) {
  const reduced = useReducedMotion() ?? false;
  const total = testimonials.length;
  const active = testimonials[currentIndex] ?? testimonials[0];
  const dragRotate = useTransform(dragX, [-180, 0, 180], reduced ? [0, 0, 0] : [-4, 0, 4]);

  if (!active) return null;

  const move = (direction: 1 | -1) => onIndexChange(getTestimonialDeckIndex(currentIndex, direction, total));
  const onDragEnd = (_: unknown, info: PanInfo) => {
    const direction = getTestimonialDeckDirection(info.offset.x, info.velocity.x);
    if (direction) move(direction);
    else animate(dragX, 0, { type: "spring", stiffness: 360, damping: 30 });
  };
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowRight") { event.preventDefault(); move(1); }
    if (event.key === "ArrowLeft") { event.preventDefault(); move(-1); }
  };

  return (
    <section className="overflow-hidden bg-paper px-[6cqw] py-[8cqw] text-ink @2xl:px-[3.5cqw] @2xl:py-[3cqw]">
      <h2 className="sr-only">Testimonials</h2>
      <div className="flex items-center justify-between gap-[3cqw]">
        <p className="t-meta text-muted-foreground">[ Kind words ]</p>
        <p className="t-meta tabular-nums text-muted-foreground" aria-live="polite">{pad(currentIndex + 1)} / {pad(total)}</p>
      </div>

      <Reveal delay={0.08} y={10} className="mt-[4cqw] @2xl:mt-[1.2cqw]">
        <div
          role="group"
          aria-roledescription="testimonial card deck"
          aria-label={`Recommendation ${currentIndex + 1} of ${total}: ${active.name}`}
          tabIndex={0}
          onKeyDown={onKeyDown}
          className="relative mx-auto h-[min(112cqw,25rem)] min-h-[22rem] w-full max-w-[42rem] rounded-[16px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink @2xl:h-[clamp(18rem,23cqw,21.5rem)] @2xl:min-h-0"
        >
          {testimonials.map((item, itemIndex) => {
            const relativeIndex = (itemIndex - currentIndex + total) % total;
            const visible = relativeIndex < Math.min(MAX_VISIBLE_CARDS, total);
            const front = itemIndex === currentIndex;
            const outgoing = transition?.outgoingIndex === itemIndex;
            const readable = front || outgoing;
            const background = relativeIndex === 1 ? "bg-secondary" : "bg-muted";
            const backgroundRotate = relativeIndex === 1 ? -2.2 : 2.2;
            return (
              <motion.article
                key={outgoing ? `${item.id}-outgoing-${transition.id}` : item.id}
                aria-hidden={!front}
                data-testid={front ? "testimonial-readable-card" : outgoing ? "testimonial-outgoing-card" : "testimonial-background-card"}
                data-card-layer={front ? "front" : outgoing ? "outgoing" : "background"}
                className={`absolute left-1/2 top-0 h-full w-[94%] rounded-[14px] border border-ink/15 shadow-[0_14px_28px_-24px_color-mix(in_oklab,var(--ink)_70%,transparent)] ${readable ? "bg-paper" : background}`}
                style={front ? { x: dragX, rotate: dragRotate, translateX: "-50%", touchAction: "pan-y", cursor: "grab", pointerEvents: "auto" } : { translateX: "-50%", pointerEvents: "none" }}
                initial={outgoing ? { x: transition.startX, y: 0, rotate: 0, opacity: 1 } : false}
                animate={outgoing
                  ? { x: transition.exitX, y: -10, rotate: reduced ? 0 : transition.direction * 4, scale: 1, opacity: 1, zIndex: total + 2 }
                  : front
                  ? { y: 0, scale: 1, opacity: 1, zIndex: total + 1 }
                  : { x: visible ? relativeIndex * 9 - 5 : 28, y: visible ? relativeIndex * 8 : 20, rotate: reduced ? 0 : backgroundRotate, scale: visible ? 1 - relativeIndex * 0.025 : 0.9, opacity: visible ? 1 : 0, zIndex: visible ? total - relativeIndex : 0 }}
                transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 28, mass: 0.72 }}
                drag={front && !reduced ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.55}
                {...(front ? { onDragEnd } : {})}
                {...(outgoing && onTransitionComplete ? { onAnimationComplete: () => onTransitionComplete(transition.id) } : {})}
                whileDrag={{ cursor: "grabbing" }}
              >
                {readable && <div className="flex h-full flex-col p-[5cqw] @2xl:p-[1.5cqw]">
                  <div className="flex items-center justify-between gap-3">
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
                    <span className="t-meta mt-[2.5cqw] inline-flex items-center gap-1 text-muted-foreground @2xl:mt-[0.7cqw]"><Linkedin aria-hidden className="size-[1.1em]" />{item.source}</span>
                  </blockquote>
                </div>}
              </motion.article>
            );
          })}
        </div>
      </Reveal>

      <Reveal delay={0.14} y={8} className="mt-[4cqw] flex items-center justify-between gap-[3cqw] @2xl:mt-[1cqw]">
        <p className="t-meta text-muted-foreground">Drag to explore</p>
        <div className="flex items-center gap-[1cqw] @2xl:gap-[0.35cqw]">
          {testimonials.map((item, itemIndex) => (
            <button key={item.id} type="button" onClick={() => onIndexChange(itemIndex)} aria-label={`Show recommendation ${itemIndex + 1} from ${item.name}`} aria-current={itemIndex === currentIndex ? "true" : undefined} className={`size-6 rounded-full border transition-colors ${itemIndex === currentIndex ? "border-ink bg-ink" : "border-ink/25 hover:border-ink/60"}`}><span className="sr-only">{itemIndex + 1}</span></button>
          ))}
        </div>
        <div className="flex shrink-0 gap-2">
          <button type="button" aria-label="Previous recommendation" onClick={() => move(-1)} className="grid size-11 place-items-center rounded-full border border-ink/20 transition-colors hover:bg-secondary active:scale-95"><ChevronLeft aria-hidden className="size-4" /></button>
          <button type="button" aria-label="Next recommendation" onClick={() => move(1)} className="grid size-11 place-items-center rounded-full border border-ink/20 transition-colors hover:bg-secondary active:scale-95"><ChevronRight aria-hidden className="size-4" /></button>
        </div>
      </Reveal>

      <Reveal delay={0.18} y={6} className="mt-[3cqw] flex items-center justify-between gap-3 @2xl:mt-[0.7cqw]">
        <p className="t-meta text-muted-foreground">LinkedIn recommendations summarized for brevity.</p>
        <a href={LINKEDIN_PROFILE} target="_blank" rel="noopener noreferrer" className="t-meta shrink-0 border-b border-ink/40 pb-0.5 transition-colors hover:border-ink">LinkedIn ↗</a>
      </Reveal>
    </section>
  );
}
