"use client";

import { REGEXP_ONLY_DIGITS } from "input-otp";
import { useTranslations } from "next-intl";
import { useShallow } from "zustand/react/shallow";
import { authClient } from "@/src/auth/client";
import { useVerifyTOTP } from "@/src/hooks/useVerifyTOTP";
import { Toaster } from "@/src/utils/clientOnly/triggerToast";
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
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "../../shadcn/components/ui/input-otp";
import { useIsMobile } from "../../shadcn/hooks/use-mobile";

const Body = () => {
  const t = useTranslations();

  const [value, setValue, error] = useVerifyTOTP(
    useShallow((s) => [s.value, s.setValue, s.error]),
  );

  return (
    <div className="flex flex-col items-center justify-center space-y-6">
      <InputOTP
        maxLength={6}
        pattern={REGEXP_ONLY_DIGITS}
        value={value}
        onChange={(e) => {
          setValue(e);
        }}
      >
        <InputOTPGroup>
          <InputOTPSlot index={0} aria-invalid={error} />
          <InputOTPSlot index={1} aria-invalid={error} />
          <InputOTPSlot index={2} aria-invalid={error} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot index={3} aria-invalid={error} />
          <InputOTPSlot index={4} aria-invalid={error} />
          <InputOTPSlot index={5} aria-invalid={error} />
        </InputOTPGroup>
      </InputOTP>

      <p
        className={`text-xs opacity-70 md:max-w-[80%] text-center ${error ? "text-destructive" : ""}`}
      >
        {error ? t("alert.invalid_totp_code") : t("common.totp_code_help")}
      </p>
    </div>
  );
};

const Footer = ({
  handleVerify,
}: {
  handleVerify: (code: string, trustDevice?: boolean) => Promise<boolean>;
}) => {
  const t = useTranslations();

  const [reset, data, value] = useVerifyTOTP(
    useShallow((s) => [s.reset, s.data, s.value]),
  );

  return (
    <footer className="grid grid-cols-2 gap-2">
      <Button
        variant={"outline"}
        onClick={(e) => {
          data?.onCancel?.(e);
          if (e?.defaultPrevented) return;
          reset();
        }}
      >
        {t("common.cancel")}
      </Button>
      <Button
        disabled={value.length < 6}
        onClick={async (e) => {
          data?.onRequest?.(e);

          if (e.defaultPrevented) return;

          const isSuccess = await handleVerify(value);

          if (!isSuccess) return;

          reset();
        }}
      >
        {t("common.verify")}
      </Button>
    </footer>
  );
};

const VerifyTOTPDialog = () => {
  const t = useTranslations();

  const isMobile = useIsMobile();

  const [reset, data, setError] = useVerifyTOTP(
    useShallow((s) => [s.reset, s.data, s.setError]),
  );

  const open = !!data;
  const onOpenChange = (open: boolean) => {
    if (!open) {
      reset();
    }
  };

  const title = t("component.verifyTOTP.title");
  const desc = t("component.verifyTOTP.description");

  const handleVerify = async (code: string, trustDevice = false) => {
    const response = await authClient.twoFactor.verifyTotp({
      code,
      trustDevice,
    });

    if (response?.error) {
      data?.onError?.();
      new Toaster({
        title: t("alert.totp_verification_failed.title"),
        description: t("alert.totp_verification_failed.desc"),
        trigger: true,
      });

      setError(true);
      return false;
    } else {
      data?.onSuccess?.();
      return true;
    }
  };

  return isMobile ? (
    <Drawer {...{ open, onOpenChange }}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{title}</DrawerTitle>
          <DrawerDescription>{desc}</DrawerDescription>
        </DrawerHeader>

        <Body />

        <Footer handleVerify={handleVerify} />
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

        <Footer handleVerify={handleVerify} />
      </DialogContent>
    </Dialog>
  );
};

export default VerifyTOTPDialog;
