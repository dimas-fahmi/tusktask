"use client";

import { useTranslations } from "next-intl";
import Popover_DeadlineAt from "@/src/ui/components/Prefab/TaskActions/Popover_DeadlineAt";
import Dropdown_A from "@/src/ui/components/ui/DropdownA";
import { useTaskDialogCtx } from "..";

const TaskDialogDeadlineInfo = () => {
  const t = useTranslations();

  const { taskDetail } = useTaskDialogCtx();

  return (
    <Dropdown_A title={t("common.deadline_time")}>
      <Popover_DeadlineAt taskDetail={taskDetail} />
    </Dropdown_A>
  );
};
export default TaskDialogDeadlineInfo;
