"use client";

import {
  IconArchive,
  IconArchiveOff,
  IconArrowUp,
  IconCircleCheck,
  IconPencil,
  IconTrash,
} from "@tabler/icons-react";
import { formatDistance } from "date-fns";
import { useTranslations } from "next-intl";
import type { TaskSelectType } from "@/src/db/schema/t-task";
import { useDateLocale } from "@/src/hooks/useDateLocale";
import { useTaskActions } from "@/src/hooks/useTaskActions";
import { useTaskDialog } from "@/src/hooks/useTaskDialog";
import { useTaskUpdateDialog } from "@/src/hooks/useTaskUpdateDialog";
import {
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
} from "@/src/ui/shadcn/components/ui/context-menu";

export const TaskCardMenu = ({
  task,
  isPending,
  setIsPending,
}: {
  task: TaskSelectType;
  isPending: boolean;
  setIsPending: (val: boolean) => void;
}) => {
  const t = useTranslations();

  const TaskDialog = useTaskDialog((s) => s.openDialog);

  const dateLocale = useDateLocale();

  const { delete: deleteTask, update: updateTask } = useTaskActions({
    task,
    setIsPending,
  });

  const openTaskUpdateDialog = useTaskUpdateDialog((s) => s.open);

  return (
    <>
      {task.deadlineAt && (
        <ContextMenuGroup>
          <ContextMenuItem
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            <div className="space-y-2">
              <div className="text-xs space-y-2">
                <p className="font-extralight opacity-70">
                  {t("common.deadline_time")}
                </p>
                <p className="capitalize">
                  {formatDistance(task.deadlineAt, new Date(), {
                    locale: dateLocale,
                  })}
                </p>
              </div>
            </div>
          </ContextMenuItem>
        </ContextMenuGroup>
      )}

      {/* Task menu */}
      <ContextMenuGroup>
        <ContextMenuLabel>{t("common.task_menu")}</ContextMenuLabel>

        <ContextMenuItem
          disabled={isPending}
          onClick={(e) => {
            e.stopPropagation();
            TaskDialog(task.id);
          }}
        >
          <IconArrowUp /> <span>{t("common.open")}</span>
        </ContextMenuItem>

        <ContextMenuItem
          disabled={isPending}
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <IconCircleCheck /> <span>{t("common.cross_out")}</span>
        </ContextMenuItem>

        <ContextMenuItem
          disabled={isPending}
          onClick={(e) => {
            e.stopPropagation();
            openTaskUpdateDialog({
              taskData: task,
            });
          }}
        >
          <IconPencil /> <span>{t("common.edit")}</span>
        </ContextMenuItem>

        <ContextMenuSeparator />

        <ContextMenuItem
          disabled={isPending}
          onClick={(e) => {
            e.stopPropagation();

            updateTask().mutate({
              taskId: task.id,
              data: {
                archivedAt: task.archivedAt ? null : new Date(),
              },
            });
          }}
        >
          {task.archivedAt ? (
            <>
              <IconArchiveOff /> <span>{t("common.archived")}</span>
            </>
          ) : (
            <>
              <IconArchive /> <span>{t("common.archive")}</span>
            </>
          )}
        </ContextMenuItem>

        <ContextMenuSeparator />

        <ContextMenuItem
          disabled={isPending}
          variant="destructive"
          onClick={(e) => {
            e.stopPropagation();
            deleteTask().mutate({
              taskId: task.id,
            });
          }}
        >
          <IconTrash /> <span>{t("common.delete")}</span>
        </ContextMenuItem>
      </ContextMenuGroup>
    </>
  );
};
