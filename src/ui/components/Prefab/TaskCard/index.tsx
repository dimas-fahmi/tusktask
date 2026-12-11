"use client";

import { IconCircle, IconDots } from "@tabler/icons-react";
import { cn } from "cn";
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

  const taskDialog = useTaskDialog((s) => s.openDialog);

  return (
    <ContextMenu>
      <ContextMenuTrigger
        render={(props) => (
          <div
            {...props}
            className="flex items-center justify-between gap-2 text-sm not-disabled:hover:bg-foreground/10 rounded-full px-3 py-2"
          >
            <div className="flex items-center gap-2 flex-1">
              <button
                type="button"
                className={cn("text-start flex items-center gap-2")}
                disabled={isPending}
              >
                <IconCircle stroke={1} className="w-5 h-5" />
              </button>
              <button
                type="button"
                className="text-start"
                disabled={isPending}
                onClick={() => {
                  taskDialog(task.id);
                }}
              >
                <span>
                  {task.name === "untitled" || !task.name
                    ? t("common.untitled")
                    : task.name}
                </span>
              </button>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger
                render={(props) => (
                  <Button {...props} variant={"ghost"} size={"icon-xs"}>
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
