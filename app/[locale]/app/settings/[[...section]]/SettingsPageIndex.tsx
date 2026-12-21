"use client";

import AccountSection from "./AccountSection";
import EmailSections from "./EmailSections";

const SettingsPageIndex = () => {
  return (
    <>
      {/* Nav */}
      <div className="hidden md:block">Nav</div>

      {/* Main */}
      <div className="min-h-[1000px] space-y-4">
        {/* Account Sections */}
        <AccountSection />

        {/* Email Sections */}
        <EmailSections />
      </div>
    </>
  );
};
export default SettingsPageIndex;
