import type { Transition } from "motion";

export const spring_a = {
  duration: 0.8,
  damping: 10,
  stiffness: 80,
  type: "spring",
  opacity: {
    type: "tween",
  },
  scale: {
    type: "tween",
  },
} as const satisfies Transition;
