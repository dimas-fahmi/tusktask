"use client";

import type React from "react";
import { type ComponentPropsWithoutRef, useEffect, useState } from "react";
import type { TaskSelectType } from "@/src/db/schema/t-task";
import { useDynamicTranslation } from "@/src/hooks/useDynamicTranslation";
import { useTaskActions } from "@/src/hooks/useTaskActions";
import { PriorityPickerPopover } from "@/src/ui/components/Prefab/PriorityPickerPopover";
import { getTaskPriorityLabel } from "@/src/utils/getTaskPriorityLabel";
import TaskActionControlButton from "./TaskActionControlButton";

const Popover_Priority = ({
  taskDetail,
  Trigger,
}: {
  taskDetail: TaskSelectType;
  Trigger?: React.FC<
    ComponentPropsWithoutRef<"button"> & { priority?: number }
  >;
}) => {
  const { getPriority } = useDynamicTranslation();

  const [priority, setPriority] = useState(taskDetail.priority);

  const { update } = useTaskActions({ task: taskDetail });

  useEffect(() => {
    setPriority(taskDetail.priority);
  }, [taskDetail]);

  return (
    <PriorityPickerPopover
      {...{ priority, setPriority }}
      hideSaveButton
      onValueChange={(value) => {
        if (value === taskDetail.priority) return;

        update().mutate({
          taskId: taskDetail.id,
          data: {
            priority: value,
          },
        });
      }}
      trigger={(triggerProps) =>
        Trigger ? (
          <Trigger {...triggerProps} priority={priority} />
        ) : (
          <TaskActionControlButton
            {...triggerProps}
            label={getPriority(getTaskPriorityLabel(priority)).long}
          />
        )
      }
    />
  );
};

export default Popover_Priority;
