"use client";

import { useMyData } from "@/src/hooks/useMyData";
import AvatarPicker from "@/src/ui/components/Prefab/AvatarPicker";
import Dropdown_A from "@/src/ui/components/ui/DropdownA";

const AccountSection = () => {
  const { data: myData } = useMyData();

  return (
    <Dropdown_A title="Account Settings">
      <div className="p-4 py-6 space-y-6">
        {/* Avatar Section */}
        <div className="w-48 h-48 mx-auto">
          <AvatarPicker
            offsets={{
              x: "12%",
            }}
          />
        </div>

        {/* Name & Username */}
        <div className="text-center flex flex-col gap-1">
          <span className="text-2xl font-semibold">{myData?.name}</span>
          <span className="text-sm font-light opacity-70">
            {myData?.username}
          </span>
        </div>
      </div>
    </Dropdown_A>
  );
};

export default AccountSection;
