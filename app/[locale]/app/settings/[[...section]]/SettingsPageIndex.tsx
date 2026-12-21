"use client";

import AccountSection from "./AccountSection";

const SettingsPageIndex = () => {
  return (
    <>
      {/* Nav */}
      <div className="hidden md:block">Nav</div>

      {/* Main */}
      <div>
        {/* Account Sections */}
        <AccountSection />
      </div>
    </>
  );
};
export default SettingsPageIndex;
