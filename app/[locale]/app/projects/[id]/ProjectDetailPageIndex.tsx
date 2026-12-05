"use client";

import { IconDots } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useTRPC } from "@/src/lib/trpc/client/client";
import IconRenderer from "@/src/ui/components/IconRenderer";
import ProjectNavContextMenu from "@/src/ui/context-menu/ProjectNavContextMenu";
import { Button } from "@/src/ui/shadcn/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/src/ui/shadcn/components/ui/dropdown-menu";
import { Skeleton } from "@/src/ui/shadcn/components/ui/skeleton";
import ProjectKanbanLayout from "./KanbanLayout/ProjectKanbanLayout";
import ProjectListLayout from "./ListLayout/ProjectListLayout";

const ProjectDetailPageIndex = () => {
  const { id } = useParams<{ id: string }>();

  const trpc = useTRPC();

  const { data, isPending } = useQuery({
    ...trpc.project.getProjectDetail.queryOptions({ id }),
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="space-y-4">
        {isPending ? (
          <Skeleton className="h-9 w-48" />
        ) : (
          <h1 className="text-3xl font-semibold flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-1 w-9 h-9 bg-primary flex items-center justify-center text-primary-foreground rounded-md overflow-hidden">
                <IconRenderer iconName={data?.iconId} />
              </div>
              <span>{data?.name ?? "Untitled"}</span>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger
                render={(triggerProps) => (
                  <Button variant={"ghost"} size={"icon-sm"} {...triggerProps}>
                    <IconDots />
                  </Button>
                )}
              />
              {data && (
                <DropdownMenuContent>
                  <ProjectNavContextMenu data={data} />
                </DropdownMenuContent>
              )}
            </DropdownMenu>
          </h1>
        )}

        {isPending ? (
          <Skeleton className="h-4 w-60" />
        ) : data?.description ? (
          <p className="text-sm font-light">{data?.description}</p>
        ) : (
          <p className="opacity-70 text-sm font-light">No Description</p>
        )}
      </header>

      {data ? (
        data?.viewLayout === "kanban" ? (
          <ProjectKanbanLayout data={data} />
        ) : (
          <ProjectListLayout data={data} />
        )
      ) : (
        // TODO: Use Proper Loader
        <Skeleton className="w-full h-72" />
      )}
    </div>
  );
};

export default ProjectDetailPageIndex;
