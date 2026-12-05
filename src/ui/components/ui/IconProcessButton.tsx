"use client";

import {
  IconCheck,
  IconCircle,
  IconExclamationMark,
  IconLoader,
  type TablerIcon,
} from "@tabler/icons-react";
import { cn } from "cn";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Button, type ButtonProps } from "../../shadcn/components/ui/button";

export type IconProcessStatus = "idle" | "pending" | "success" | "error";

export type IconProcessButtonProps = {
  status: IconProcessStatus;
  idleIcon?: TablerIcon;
  setStatus?: (status: IconProcessButtonProps["status"]) => void;
} & Omit<ButtonProps, "children">;

const ICONS = {
  error: IconExclamationMark,
  idle: IconCircle,
  pending: IconLoader,
  success: IconCheck,
} as const satisfies Record<IconProcessButtonProps["status"], TablerIcon>;

const IconProcessButton = ({
  status,
  onClick,
  className,
  setStatus,
  idleIcon,
  ...props
}: IconProcessButtonProps) => {
  const Icon = status === "idle" ? (idleIcon ?? ICONS.idle) : ICONS[status];

  return (
    <m.div
      initial={{
        rotate: 0,
      }}
      animate={{
        rotate: 720,
      }}
      transition={{
        duration: 0.8,
        damping: 10,
        stiffness: 80,
        type: "spring",
      }}
    >
      <Button
        variant={status === "error" ? "destructive" : "outline"}
        size={"icon"}
        {...props}
        onClick={(e) => {
          onClick?.(e);

          if (e.defaultPrevented) return;
          setStatus?.("pending");
        }}
      >
        <AnimatePresence mode="wait">
          {Object.keys(ICONS).map(
            (key) =>
              key === status && (
                <m.div
                  key={key}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                >
                  <Icon
                    className={cn(
                      `${key === "pending" ? "animate-spin" : ""}`,
                      className,
                    )}
                  />
                </m.div>
              ),
          )}
        </AnimatePresence>
      </Button>
    </m.div>
  );
};

export default IconProcessButton;
