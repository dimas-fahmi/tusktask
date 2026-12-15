import { useTranslations } from "next-intl";
import Popover_StartAt from "@/src/ui/components/Prefab/TaskActions/Popover_StartAt";
import Dropdown_A from "@/src/ui/components/ui/DropdownA";
import { useTaskDialogCtx } from "..";

const TaskDialogStartInfo = () => {
  const t = useTranslations();

  const { taskDetail } = useTaskDialogCtx();

  return (
    <Dropdown_A title={t("common.start_time")}>
      <Popover_StartAt taskDetail={taskDetail} />
    </Dropdown_A>
  );
};
export default TaskDialogStartInfo;
