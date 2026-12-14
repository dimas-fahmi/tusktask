import { DragDropProvider } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";
import { IconPlus } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { CompleteProjectType } from "@/src/db/schema/t-project";
import { useHandleQueryError } from "@/src/hooks/useHandleQueryError";
import { useNewTask } from "@/src/hooks/useNewTask";
import { useTRPC } from "@/src/lib/trpc/client/client";
import TaskCard from "@/src/ui/components/Prefab/TaskCard";
import CategoryCard from "@/src/ui/components/ui/CategoryCard";
import { Button } from "@/src/ui/shadcn/components/ui/button";

const ProjectListLayout = ({
  data: projectData,
}: {
  data: CompleteProjectType;
}) => {
  const t = useTranslations();
  const [isDragging, setIsDragging] = useState<string | null>(null);

  const trpc = useTRPC();
  const { toast } = useHandleQueryError();

  const categories = projectData?.taskCategories ?? [];

  const createCategory = useMutation({
    ...trpc.taskCategory.createTaskCategory.mutationOptions(),
    onError: (err) => {
      toast("error-creating-task-category", err, true);
    },
    onSuccess: (_d, _v, _omr, ctx) => {
      if (projectData) {
        ctx.client.invalidateQueries({
          queryKey: trpc.project.getProjectDetail.queryKey({
            id: projectData.id,
          }),
        });
      }
    },
  });

  const uncategorizedTasks = projectData?.uncategorizedTasks ?? [];
  const archivedTasks = projectData?.archivedTasks ?? [];

  const newTaskDialog = useNewTask((s) => s.open);

  return (
    <div className="grid grid-cols-1 gap-2">
      <AnimatePresence mode="popLayout">
        {/* Non-categorized tasks */}
        <m.div
          className="grid grid-cols-1 gap-2"
          layout
          key={"uncategorized-tasks"}
        >
          <div>
            {uncategorizedTasks
              .sort((a, b) => {
                if (!a.deadlineAt && b.deadlineAt) {
                  return 1;
                }

                if (a.deadlineAt && !b.deadlineAt) {
                  return -1;
                }

                if (!a.deadlineAt || !b.deadlineAt) {
                  return -1;
                }

                return a.deadlineAt.getTime() - b.deadlineAt.getTime();
              })
              .map((task) => (
                <m.div key={task.id} layout>
                  <TaskCard key={task.id} task={task} />
                </m.div>
              ))}
          </div>

          {/* New Button */}
          <Button
            variant={"ghost"}
            className={"justify-start opacity-70 hover:opacity-100"}
            onClick={() => {
              newTaskDialog({
                projectId: projectData.id,
                taskCategoryId: null,
              });
            }}
          >
            <IconPlus /> <span>{t("common.new_task")}</span>
          </Button>
        </m.div>

        {/* Categories Container */}
        {!!categories.length && (
          <m.div
            className="space-y-2 md:px-4"
            layout
            key={"categories-wrapper"}
          >
            <DragDropProvider
              onDragStart={(e) => {
                if (isSortable(e.operation.source)) {
                  setIsDragging(e.operation.source.id as string);
                }
              }}
              onDragEnd={() => {
                setIsDragging(null);
              }}
            >
              {categories
                .sort((a, b) => {
                  if (!a.projectOrderKey) return 1;
                  if (!b.projectOrderKey) return -1;

                  return a.projectOrderKey.localeCompare(b.projectOrderKey);
                })
                .map((category, index) => (
                  <CategoryCard
                    key={category.id}
                    category={category}
                    index={index}
                    dragging={isDragging}
                  />
                ))}
            </DragDropProvider>
          </m.div>
        )}

        {/* Categorized Task */}
        <m.div className="grid grid-cols-1 gap-2" layout key={"new-buttons"}>
          {/* New Button */}
          <Button
            disabled={createCategory.isPending || !projectData?.id}
            variant={"ghost"}
            className={"justify-start opacity-70 hover:opacity-100"}
            onClick={() => {
              if (!projectData?.id) return;

              createCategory.mutate({
                projectId: projectData.id,
              });
            }}
          >
            <IconPlus /> <span>{t("common.new_category")}</span>
          </Button>
        </m.div>

        {!!archivedTasks.length && (
          <m.div className="space-y-2 md:px-4" layout key={"archived-tasks"}>
            <DragDropProvider
              onDragStart={(e) => {
                if (isSortable(e.operation.source)) {
                  setIsDragging(e.operation.source.id as string);
                }
              }}
              onDragEnd={() => {
                setIsDragging(null);
              }}
            >
              <CategoryCard
                key={"archived-tasks"}
                category={{
                  createdAt: new Date(),
                  id: "archived-tasks",
                  name: "Archived Tasks",
                  lastTaskOrderKey: null,
                  projectId: projectData.id,
                  projectOrderKey: null,
                  tasks: archivedTasks,
                }}
                index={0}
                dragging={isDragging}
                hideNewTaskButton
                disabledEdit
              />
            </DragDropProvider>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
};
export default ProjectListLayout;
