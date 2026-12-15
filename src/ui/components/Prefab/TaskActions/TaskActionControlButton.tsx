"use client";

import { cn } from "cn";
import { Button, type ButtonProps } from "@/src/ui/shadcn/components/ui/button";
import IconRenderer from "../../IconRenderer";
import type { IconName } from "../../IconRenderer/collections";

const TaskActionControlButton = ({
  children,
  className,
  iconName,
  label,
  ...props
}: ButtonProps & {
  label?: string;
  iconName?: IconName;
}) => {
  return (
    <Button
      variant={"ghost"}
      {...props}
      className={cn(
        "flex items-center justify-between w-full rounded-md opacity-50 text-xs hover:opacity-100 transition-all duration-300 px-3",
        className,
      )}
    >
      <div>{label ?? children ?? "Label Here"}</div>

      {/* Icon */}
      {iconName ? (
        <IconRenderer iconName={iconName} />
      ) : (
        <IconRenderer iconName={"plus"} />
      )}
    </Button>
  );
};

export default TaskActionControlButton;
