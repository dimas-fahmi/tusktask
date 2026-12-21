"use client";

import AccountSection from "./AccountSection";

const SettingsPageIndex = () => {
  return (
    <>
      {/* Nav */}
      <div className="hidden md:block">Nav</div>

      {/* Main */}
      <div className="min-h-[1000px]">
        {/* Account Sections */}
        <AccountSection />
      </div>
    </>
  );
};
export default SettingsPageIndex;
