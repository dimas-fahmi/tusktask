"use client";

import { useTranslations } from "next-intl";
import Popover_Priority from "@/src/ui/components/Prefab/TaskActions/Popover_Priority";
import Dropdown_A from "@/src/ui/components/ui/DropdownA";
import { useTaskDialogCtx } from "..";

const TaskDialogPriorityInfo = () => {
  const { taskDetail } = useTaskDialogCtx();

  const t = useTranslations();

  return (
    <Dropdown_A title={t("common.priority")}>
      <Popover_Priority taskDetail={taskDetail} />
    </Dropdown_A>
  );
};
export default TaskDialogPriorityInfo;
