"use client";

import * as m from "motion/react-m";
import type React from "react";

const DialogAnimation = ({
  children,
}: {
  children: Readonly<React.ReactNode>;
}) => {
  return (
    <m.div
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 100, scale: 1 }}
      exit={{
        opacity: 0,
        scale: 0,
      }}
      transition={{
        duration: 0.3,
      }}
    >
      {children}
    </m.div>
  );
};

export default DialogAnimation;
