"use client";

import { IconDots } from "@tabler/icons-react";
import Dropdown_A from "../../components/ui/DropdownA";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "../../shadcn/components/ui/avatar";
import { Button } from "../../shadcn/components/ui/button";
import { useTaskDialogCtx } from ".";

const TaskDialogOwnerCard = () => {
  const { taskDetail } = useTaskDialogCtx();

  return (
    <Dropdown_A title="Owner">
      <div className="flex items-center gap-2 p-2 border border-transparent hover:border-border transition-all duration-300 rounded-md">
        <Avatar>
          {taskDetail.user.image && <AvatarImage src={taskDetail.user.image} />}
          <AvatarFallback>{taskDetail.user.name?.[0] || "N/A"}</AvatarFallback>
        </Avatar>

        <div className="flex-1 flex items-center justify-between">
          <div>
            <h3>{taskDetail.user.name}</h3>
            <p className="text-xs font-light opacity-70">
              {taskDetail.user.username}
            </p>
          </div>

          <Button variant={"ghost"} size={"icon-xs"} disabled>
            <IconDots />
          </Button>
        </div>
      </div>
    </Dropdown_A>
  );
};

export default TaskDialogOwnerCard;
