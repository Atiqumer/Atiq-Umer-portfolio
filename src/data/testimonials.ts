export type Testimonial = {
  id: string;
  name: string;
  role: string;
  relationship: string;
  date: string;
  testimonial: string;
  avatar?: string;
  source: "LinkedIn recommendation";
  profileUrl?: string;
};

export type TestimonialShuffle = {
  id: number;
  outgoingIndex: number;
  direction: 1 | -1;
};

export type TestimonialAutoplayState = {
  total: number;
  visible: boolean;
  documentHidden: boolean;
  hovering: boolean;
  focusWithin: boolean;
  manuallyPaused: boolean;
  reducedMotion: boolean;
};

/** Summaries of genuine LinkedIn recommendations, kept separate from the deck UI. */
export const testimonials: Testimonial[] = [
  {
    id: "aqsa-mehboob",
    name: "Aqsa Mehboob",
    role: "AI Trainee & FastAPI Developer",
    relationship: "Academic Collaborator",
    date: "May 2026",
    testimonial: "Dedicated, supportive, and passionate about learning AI. Atiq demonstrated excellent teamwork, problem-solving skills, and a strong commitment to growth throughout the Samsung Innovation Campus AI Training Program.",
    source: "LinkedIn recommendation",
  },
  {
    id: "muhammad-khinshan-arif",
    name: "Muhammad Khinshan Arif",
    role: "AI/ML Engineer | AI Intern at Samsung Pakistan",
    relationship: "Teammate",
    date: "May 2026",
    testimonial: "A dedicated full-stack developer with strong problem-solving skills. Atiq consistently demonstrated professionalism, teamwork, adaptability, and a commitment to delivering quality work.",
    source: "LinkedIn recommendation",
  },
  {
    id: "aleeza-younas",
    name: "Aleeza Younas",
    role: "Web Developer & UI/UX Designer",
    relationship: "Client",
    date: "October 2025",
    testimonial: "Atiq impressed me with his technical expertise and excellent time management. He delivered our WordPress project on schedule without compromising quality. Highly recommended for reliable web development.",
    source: "LinkedIn recommendation",
  },
];

export function getTestimonialDeckIndex(index: number, direction: 1 | -1, count: number) {
  if (!count) return 0;
  return (index + direction + count) % count;
}

/** Keep the deck visually light regardless of how many recommendations are added later. */
export function getTestimonialBackgroundIndexes(index: number, count: number, maxVisible = 2) {
  if (!count) return [];
  return Array.from({ length: Math.min(maxVisible, Math.max(0, count - 1)) }, (_, depth) => (index + depth + 1) % count);
}

function getShuffleDirection(currentIndex: number, nextIndex: number, count: number): 1 | -1 {
  const forwardDistance = (nextIndex - currentIndex + count) % count;
  return forwardDistance > 0 && forwardDistance <= count / 2 ? -1 : 1;
}

/** The active recommendation updates synchronously; animation only decorates the previous card's exit. */
export function beginTestimonialShuffle(currentIndex: number, nextIndex: number, count: number, id: number, reducedMotion: boolean) {
  return {
    currentIndex: nextIndex,
    shuffle: reducedMotion ? null : { id, outgoingIndex: currentIndex, direction: getShuffleDirection(currentIndex, nextIndex, count) },
  };
}

/** Autoplay never runs while a visitor, browser, or motion preference asks it to pause. */
export function canAutoplayTestimonials(state: TestimonialAutoplayState) {
  return state.total > 1
    && state.visible
    && !state.documentHidden
    && !state.hovering
    && !state.focusWithin
    && !state.manuallyPaused
    && !state.reducedMotion;
}
