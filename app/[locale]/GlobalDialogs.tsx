"use client";

import { AnimatePresence } from "motion/react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import route from "@/src/app/route";
import { useConfirmationDialog } from "@/src/hooks/useConfirmationDialog";
import { useDatePickerDialog } from "@/src/hooks/useDatePickerDialog";
import { useProjectSettings } from "@/src/hooks/useProjectSettings";
import { useQuickSettings } from "@/src/hooks/useQuickSettings";
import { useRank } from "@/src/hooks/useRankDialog";
import { useVerifyTOTP } from "@/src/hooks/useVerifyTOTP";
import { stripLocaleFromPathname } from "@/src/i18n";
import DialogAnimation from "@/src/ui/components/ui/DialogAnimation";

const ConfirmationDialog = dynamic(
  () => import("@/src/ui/dialogs/ConfirmationDialog"),
  {
    ssr: false,
  },
);
const DatePickerDialog = dynamic(
  () => import("@/src/ui/dialogs/DatePickerDialog"),
  {
    ssr: false,
  },
);
const ImageCropperDialog = dynamic(
  () => import("@/src/ui/dialogs/ImageCropperDialog"),
  {
    ssr: false,
  },
);

const ProjectSettingsDialog = dynamic(
  () => import("@/src/ui/dialogs/ProjectSettingsDialog"),
  {
    ssr: false,
  },
);
const QuickSettingsDialog = dynamic(
  () => import("@/src/ui/dialogs/QuickSettingsDialog"),
  {
    ssr: false,
  },
);
const RankDialog = dynamic(() => import("@/src/ui/dialogs/RankDialog"), {
  ssr: false,
});

const VerifyTOTPDialog = dynamic(() => import("@/src/ui/dialogs/VerifyTOTP"));

const CROPPER_REQUIRED_ROUTES = [route.onboarding(), route.settings()] as const;

const GlobalDialogs = () => {
  const [cropperRequired, setCropperRequired] = useState(false);

  const pathname = stripLocaleFromPathname(usePathname());

  useEffect(() => {
    if (CROPPER_REQUIRED_ROUTES.includes(pathname)) {
      setCropperRequired(true);
    } else {
      setCropperRequired(false);
    }
  }, [pathname]);

  const quickSettingsDialogOpen = useQuickSettings((s) => s.open);
  const rankDialogOpen = useRank((s) => s.open);
  const confirmationDialogOpen = useConfirmationDialog((s) => !!s.data);
  const projectSettingsDialogOpen = useProjectSettings((s) => s.open);

  const datePickerDialogOpen = useDatePickerDialog((s) => !!s.data);

  const verifyTOTPDialogOpen = useVerifyTOTP((s) => !!s.data);

  return (
    <AnimatePresence>
      {quickSettingsDialogOpen && (
        <DialogAnimation key={"quick-settings-dialog"}>
          <QuickSettingsDialog />
        </DialogAnimation>
      )}

      {cropperRequired && (
        <DialogAnimation key={"image-cropper-dialog"}>
          <ImageCropperDialog />
        </DialogAnimation>
      )}

      {rankDialogOpen && (
        <DialogAnimation key={"rank-dialog"}>
          <RankDialog />
        </DialogAnimation>
      )}

      {confirmationDialogOpen && (
        <DialogAnimation key={"confirmation-dialog"}>
          <ConfirmationDialog />
        </DialogAnimation>
      )}

      {projectSettingsDialogOpen && (
        <DialogAnimation key={"project-settings-dialog"}>
          <ProjectSettingsDialog />
        </DialogAnimation>
      )}

      {datePickerDialogOpen && (
        <DialogAnimation key={"date-picker-dialog"}>
          <DatePickerDialog />
        </DialogAnimation>
      )}

      {verifyTOTPDialogOpen && (
        <DialogAnimation key={"verify-totp-dialog"}>
          <VerifyTOTPDialog />
        </DialogAnimation>
      )}
    </AnimatePresence>
  );
};
export default GlobalDialogs;
