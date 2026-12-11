"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useTRPC } from "@/src/lib/trpc/client/client";
import IconRenderer from "@/src/ui/components/IconRenderer";
import TaskCard from "@/src/ui/components/Prefab/TaskCard";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/ui/shadcn/components/ui/empty";

const ArchivedTasksPageIndex = () => {
  const t = useTranslations();

  const trpc = useTRPC();

  const { data } = useQuery({
    ...trpc.task.getTasks.queryOptions({
      isArchived: true,
    }),
  });

  const archivedTasks = data ?? [];

  return (
    <div>
      {archivedTasks.length ? (
        archivedTasks.map((task) => <TaskCard key={task.id} task={task} />)
      ) : (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant={"icon"}>
              <IconRenderer iconName={"archive"} />
            </EmptyMedia>

            <EmptyTitle>
              {t("common.no_archived_task_message.title")}
            </EmptyTitle>
            <EmptyDescription>
              {t("common.no_archived_task_message.desc")}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  );
};

export default ArchivedTasksPageIndex;
