"use client";

import { useTranslations } from "next-intl";
import PersonalizationSettings from "@/src/ui/components/settings/blocks/Personalization";
import Dropdown_A from "@/src/ui/components/ui/DropdownA";

const PersonalizationSection = ({ id }: { id: string }) => {
  const t = useTranslations();
  return (
    <Dropdown_A id={id} title={t("common.personalization")}>
      <div className="p-2">
        <PersonalizationSettings hideTitle />
      </div>
    </Dropdown_A>
  );
};

export default PersonalizationSection;
