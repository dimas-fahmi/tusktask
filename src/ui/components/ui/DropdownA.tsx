import { IconChevronDown } from "@tabler/icons-react";
import { cn } from "cn";
import * as m from "motion/react-m";
import { useState } from "react";

const Dropdown_A = ({
  children,
  title,
  defaultOpen,
  ...props
}: React.ComponentPropsWithoutRef<"div"> & {
  title?: string;
  defaultOpen?: boolean;
}) => {
  const [expand, setExpand] = useState(defaultOpen ?? true);

  return (
    <div
      {...props}
      className={cn("space-y-2 grid grid-cols-1", props?.className)}
    >
      <button
        type="button"
        className="text-center flex items-center justify-between gap-4 px-3"
        onClick={() => {
          setExpand(!expand);
        }}
      >
        <h2 className="uppercase text-xs font-semibold opacity-50">{title}</h2>

        <IconChevronDown
          className={cn(
            "w-4 h-4 transition-all duration-200",
            expand ? "rotate-180" : "rotate-0",
          )}
          stroke={1}
        />
      </button>

      <m.div
        initial={
          expand
            ? {
                height: "auto",
              }
            : { height: 0 }
        }
        animate={expand ? { height: "auto" } : { height: 0 }}
        className="overflow-hidden"
      >
        {children}
      </m.div>
    </div>
  );
};

export default Dropdown_A;
