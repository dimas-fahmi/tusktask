"use client";

import { useTranslations } from "next-intl";
import QRCode from "react-qr-code";
import { useShallow } from "zustand/shallow";
import { useTOTP } from "@/src/hooks/useTOTP";
import { CopyableText } from "../../components/ui/CopyableText";
import { Button } from "../../shadcn/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../shadcn/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "../../shadcn/components/ui/drawer";
import { Separator } from "../../shadcn/components/ui/separator";
import { useIsMobile } from "../../shadcn/hooks/use-mobile";

const Body = () => {
  const [value] = useTOTP(useShallow((s) => [s.value]));

  return (
    <div className="space-y-4">
      <QRCode
        value={value ?? ""}
        className="mx-auto border-4 border-primary rounded-sm"
      />
      <Separator />
      <CopyableText wrap text={value ?? ""} />
    </div>
  );
};

const TOTPDialog = () => {
  const t = useTranslations();

  const [value] = useTOTP(useShallow((s) => [s.value]));

  const open = !!value;
  const onOpenChange = (open: boolean) => {
    if (!open) {
      useTOTP.setState({ value: null });
    }
    return open;
  };

  const isMobile = useIsMobile();

  const title = t("component.TOTPDialog.title");
  const desc = t("component.TOTPDialog.description");

  return isMobile ? (
    <Drawer {...{ open, onOpenChange }}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{title}</DrawerTitle>
          <DrawerDescription>{desc}</DrawerDescription>
        </DrawerHeader>

        <Body />

        <footer className="grid grid-cols-1">
          <Button
            type="button"
            variant={"outline"}
            onClick={() => onOpenChange(false)}
          >
            {t("common.close")}
          </Button>
        </footer>
      </DrawerContent>
    </Drawer>
  ) : (
    <Dialog {...{ open, onOpenChange }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{desc}</DialogDescription>
        </DialogHeader>

        <Body />

        <footer className="grid grid-cols-1">
          <Button
            type="button"
            variant={"outline"}
            onClick={() => onOpenChange(false)}
          >
            {t("common.close")}
          </Button>
        </footer>
      </DialogContent>
    </Dialog>
  );
};

export default TOTPDialog;
