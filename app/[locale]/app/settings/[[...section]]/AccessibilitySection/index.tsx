"use client";

import { useTranslations } from "next-intl";
import AccessibilitySettings from "@/src/ui/components/settings/blocks/Accessibility";
import Dropdown_A from "@/src/ui/components/ui/DropdownA";

const AccessibilitySection = () => {
  const t = useTranslations();

  return (
    <Dropdown_A title={t("common.accessibility")}>
      <div className="p-2">
        <AccessibilitySettings hideTitle />
      </div>
    </Dropdown_A>
  );
};
export default AccessibilitySection;
