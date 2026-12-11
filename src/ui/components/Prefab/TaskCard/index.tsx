"use client";

import {
  IconArchive,
  IconCircle,
  IconCircleCheck,
  IconDots,
} from "@tabler/icons-react";
import { cn } from "cn";
import { isPast } from "date-fns";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { TaskSelectType } from "@/src/db/schema/t-task";
import { useTaskDialog } from "@/src/hooks/useTaskDialog";
import { Button } from "@/src/ui/shadcn/components/ui/button";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuTrigger,
} from "@/src/ui/shadcn/components/ui/context-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/src/ui/shadcn/components/ui/dropdown-menu";

import { TaskCardMenu } from "./TaskCardMenu";

const TaskCard = ({ task }: { task: TaskSelectType }) => {
  const t = useTranslations();
  const [isPending, setIsPending] = useState(false);

  const openTD = useTaskDialog((s) => s.openDialog);

  const isOverdue = task.completedAt ? isPast(task.completedAt) : false;

  return (
    <ContextMenu>
      <ContextMenuTrigger
        render={(props) => (
          <div
            {...props}
            className={cn(
              "flex items-center justify-between gap-2 text-sm rounded-full px-3 py-2",
              !isPending ? "cursor-pointer" : "cursor-default",
              isOverdue
                ? "bg-urgent text-urgent-foreground not-disabled:hover:bg-urgent/80"
                : "not-disabled:hover:bg-foreground/5",
            )}
            onClick={() => {
              openTD(task.id);
            }}
          >
            <div className="flex items-center gap-2 flex-1">
              <button
                type="button"
                className={cn(
                  "group/check relative text-start flex items-center gap-2",
                )}
                disabled={isPending || !!task?.archivedAt}
                onClick={(e) => {
                  e.stopPropagation();
                }}
              >
                {task?.archivedAt ? (
                  <IconArchive stroke={1} className="w-5 h-5" />
                ) : (
                  <>
                    <IconCircle
                      stroke={1}
                      className={cn(
                        "w-5 h-5 transition-all duration-200",
                        task.completedAt
                          ? "opacity-0 group-hover/check:opacity-100"
                          : "opacity-100 group-hover/check:opacity-0",
                      )}
                    />
                    <IconCircleCheck
                      stroke={1}
                      className={cn(
                        "w-5 h-5 transition-all duration-200 absolute inset-0",
                        task.completedAt
                          ? "opacity-100 group-hover/check:opacity-0"
                          : "opacity-0 group-hover/check:opacity-100",
                      )}
                    />
                  </>
                )}
              </button>

              <div className="flex flex-col gap-0.5 select-none">
                <p className="flex items-center gap-1">
                  <span>
                    {task.name === "untitled" || !task.name
                      ? t("common.untitled")
                      : task.name}
                  </span>
                </p>
                <p className="text-xs opacity-70">
                  {task.description || t("common.no_desc")}
                </p>
              </div>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger
                render={(props) => (
                  <Button
                    {...props}
                    onClick={(e) => {
                      e.stopPropagation();
                      props?.onClick?.(e);
                    }}
                    variant={"ghost"}
                    size={"icon-xs"}
                  >
                    <IconDots />
                  </Button>
                )}
              />

              <DropdownMenuContent>
                <TaskCardMenu {...{ task, isPending, setIsPending }} />
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      />

      <ContextMenuContent>
        <TaskCardMenu {...{ task, isPending, setIsPending }} />
      </ContextMenuContent>
    </ContextMenu>
  );
};

export default TaskCard;
