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

export type TestimonialTransition = {
  id: number;
  outgoingIndex: number;
  direction: 1 | -1;
  startX: number;
  exitX: number;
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

export function getTestimonialDeckDirection(offsetX: number, velocityX: number): 1 | -1 | 0 {
  if (offsetX < -68 || velocityX < -480) return 1;
  if (offsetX > 68 || velocityX > 480) return -1;
  return 0;
}

/** Advances the semantic active card immediately; animation only removes the outgoing visual card. */
export function beginTestimonialTransition(currentIndex: number, nextIndex: number, startX: number, count: number, id: number, reducedMotion: boolean, exitDistance = 640) {
  const delta = (nextIndex - currentIndex + count) % count;
  const direction: 1 | -1 = startX < 0 || (startX === 0 && delta <= count / 2) ? -1 : 1;
  return {
    currentIndex: nextIndex,
    transition: reducedMotion ? null : { id, outgoingIndex: currentIndex, direction, startX, exitX: direction * exitDistance },
  };
}

/** Ignore completion notifications from an animation superseded by newer navigation. */
export function completeTestimonialTransition(transition: TestimonialTransition | null, id: number) {
  return transition?.id === id ? null : transition;
}
