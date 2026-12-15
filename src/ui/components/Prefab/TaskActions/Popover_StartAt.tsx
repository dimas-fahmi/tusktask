"use client";

import { formatDate, formatDistance } from "date-fns";
import { useTranslations } from "next-intl";
import type React from "react";
import { type ComponentPropsWithoutRef, useEffect, useState } from "react";
import type { TaskSelectType } from "@/src/db/schema/t-task";
import { useDateLocale } from "@/src/hooks/useDateLocale";
import { useTaskActions } from "@/src/hooks/useTaskActions";
import { DatePickerPopover } from "@/src/ui/components/Prefab/DatePickerPopover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/src/ui/shadcn/components/ui/tooltip";
import { capitalizeFirstLetter } from "@/src/utils/capitalizeFirstLetter";
import TaskActionControlButton from "./TaskActionControlButton";

const Popover_StartAt = ({
  taskDetail,
  Trigger,
}: {
  taskDetail: TaskSelectType;
  Trigger?: React.FC<
    ComponentPropsWithoutRef<"button"> & { date?: Date | null }
  >;
}) => {
  const [date, setDate] = useState<Date | null>(null);

  const t = useTranslations();
  const dateLocale = useDateLocale();

  useEffect(() => {
    setDate(taskDetail?.startAt);
  }, [taskDetail]);

  const { update } = useTaskActions({ task: taskDetail });

  return (
    <DatePickerPopover
      date={date}
      setDate={setDate}
      max={taskDetail?.deadlineAt}
      onValueChange={(date) => {
        update().mutate({
          taskId: taskDetail.id,
          data: {
            startAt: date,
          },
        });
      }}
      trigger={(popoverProps) => (
        <Tooltip>
          <TooltipTrigger
            render={(tooltipProps) => (
              <span {...tooltipProps}>
                {Trigger ? (
                  <Trigger {...popoverProps} date={date} />
                ) : (
                  <TaskActionControlButton
                    {...popoverProps}
                    label={
                      taskDetail?.startAt
                        ? formatDate(taskDetail.startAt, "PPp", {
                            locale: dateLocale,
                          })
                        : t("common.not_set")
                    }
                    iconName={taskDetail?.startAt ? "pencil" : "plus"}
                  />
                )}
              </span>
            )}
          />

          {taskDetail?.startAt && (
            <TooltipContent>
              {capitalizeFirstLetter(
                formatDistance(taskDetail.startAt, Date.now(), {
                  locale: dateLocale,
                }),
              )}
            </TooltipContent>
          )}
        </Tooltip>
      )}
    />
  );
};

export default Popover_StartAt;
