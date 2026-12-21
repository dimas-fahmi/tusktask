"use client";

import { useMutation } from "@tanstack/react-query";
import { cn } from "cn";
import {
  ChangeEvent,
  ComponentPropsWithoutRef,
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useShallow } from "zustand/react/shallow";
import { AppError } from "@/src/app/error";
import { useErrorTranslation } from "@/src/hooks/useErrorTranslation";
import { useHandleQueryError } from "@/src/hooks/useHandleQueryError";
import { useImageCropper } from "@/src/hooks/useImageCropperDialog";
import { useMyData } from "@/src/hooks/useMyData";
import { etm } from "@/src/i18n/errorTranslation/init";
import { getQueryClient, useTRPC } from "@/src/lib/trpc/client/client";

import { handleImageInput } from "@/src/utils/clientOnly/handleImageInput";
import { Toaster } from "@/src/utils/clientOnly/triggerToast";
import { type IconProcessStatus } from "../../ui/IconProcessButton";
import ButtonsContainer from "./ButtonsContainer";
import { GetMyDataProcResult } from "@/src/lib/trpc/router/myData/getMyData";
import PreviewContainer from "./PreviewContainer";
import { useConfirmationDialog } from "@/src/hooks/useConfirmationDialog";
import { useTranslations } from "next-intl";

export type AvatarPickerProps = {
  setIsPending?: (pending: boolean) => void;
  rootProps?: ComponentPropsWithoutRef<"div">;
  buttonsContainerProps?: ComponentPropsWithoutRef<"div">;
  offsets?: {
    x?: string;
    y?: string;
  };
};

export interface AvatarPickerCtx {
  isExpanded: boolean;
  previewURL: string | null;
  status: IconProcessStatus;
  setStatus: (status: IconProcessStatus) => void;
  isTotalSuspense: boolean;
  myData?: GetMyDataProcResult;
  handleClickInput: () => void;
  handleUpload: () => void;
  setPreviewURL: (value: string | null) => void;
  rootProps: AvatarPickerProps;
  setIsExpanded: (value: boolean) => void;
  blob: Blob | null;
  imgSrc: string | null | undefined;
  handleDeleteImage: () => void;
}

export const AvatarPickerCtx = createContext<AvatarPickerCtx | null>(null);

export const useAvatarPickerCtx = () => {
  const ctx = useContext(AvatarPickerCtx);
  if (!ctx) {
    throw new Error(
      "AvatarPickerCtx is undefined, this context is only available inside its provider.",
    );
  }
  return ctx;
};

const AvatarPicker = (props: AvatarPickerProps) => {
  const t = useTranslations();

  const { translate } = useErrorTranslation();
  const { toast } = useHandleQueryError();

  const [isExpanded, setIsExpanded] = useState(false);

  const qc = getQueryClient();
  const trpc = useTRPC();
  const { data: myData, queryKey } = useMyData();

  const [triggerCropper] = useImageCropper(
    useShallow((s) => [s.triggerCropper]),
  );

  const [blob, setBlob] = useState<Blob | null>(null);
  const [previewURL, setPreviewURL] = useState<string | null>(null);

  const [status, setStatus] = useState<IconProcessStatus>("idle");
  const inputRef = useRef<HTMLInputElement>(null);
  const lastUrlRef = useRef<string | null>(null);

  const openCD = useConfirmationDialog((s) => s.openDialog);

  // Create ObjectURL as soon as processed blob exist
  useEffect(() => {
    if (!blob) {
      if (lastUrlRef.current) {
        URL.revokeObjectURL(lastUrlRef.current);
      }

      return;
    }

    const url = URL.createObjectURL(blob);

    if (lastUrlRef.current) {
      URL.revokeObjectURL(lastUrlRef.current);
    }

    lastUrlRef.current = url;

    setPreviewURL(url);

    return () => {
      if (lastUrlRef.current) {
        URL.revokeObjectURL(url);
      }
    };
  }, [blob]);

  const imgSrc = previewURL ?? myData?.image;

  const cycle = () => {
    setTimeout(() => {
      setStatus("idle");
      setIsExpanded(false);
      setBlob(null);
      setPreviewURL(null);
    }, 2500);
  };

  // DELETE MUTATION
  const { mutate: deleteImage } = useMutation({
    ...trpc.myData.avatar.delete.mutationOptions(),
    onMutate: () => {
      setStatus("pending");
    },
    onError: (err) => {
      toast("failed-deleting-avatar", err, true);

      setStatus("error");

      setTimeout(() => {
        setStatus("idle");
      }, 5000);
    },
    onSuccess: () => {
      setStatus("success");
    },
    onSettled: () => {
      qc.invalidateQueries({
        queryKey,
      });

      cycle();
    },
  });

  const isTotalSuspense = status !== "idle";

  const { mutate: upload } = useMutation({
    ...trpc.myData.avatar.update.mutationOptions(),
    onMutate: () => {
      setStatus("pending");
    },
    onError: (err) => {
      toast("upload-failed", err, true);
      setStatus("success");
    },
    onSuccess: () => {
      setStatus("success");
    },
    onSettled: () => {
      qc.invalidateQueries({
        queryKey,
      });

      cycle();
    },
  });

  const handleClickInput = () => {
    inputRef?.current?.click?.();
  };

  const handleUpload = () => {
    if (!blob) return;

    const formData = new FormData();
    formData.append("blob", blob);
    upload(formData);
  };

  const handleInputOnChange = async (e: ChangeEvent<HTMLInputElement>) => {
    try {
      await handleImageInput(e, "avatar", (file) => {
        triggerCropper({
          file,
          config: "avatar",
          callback: setBlob,
          defaultShape: "round",
        });
      });
    } catch (err) {
      const toast = new Toaster({
        id: "error-handle-image-input",
        title: translate(etm.generic.construct()),
        type: "error",
        trigger: false,
      });

      if (err instanceof AppError) {
        toast.update({ description: translate(err.message) });
      } else {
        toast.update({
          description: translate(etm.unknown_error.construct()),
        });
      }

      toast.trigger();
    }
  };

  const handleDeleteImage = () => {
    openCD({
      title: t("alert.avatar_deletion_confirmation.title"),
      desc: t("alert.avatar_deletion_confirmation.desc"),
      positiveButtonProps: {
        onClick: () => {
          deleteImage();
        },
      },
      negativeButtonProps: {
        onClick: () => {
          setStatus("idle");
        },
      },
      confirmationText: t("common.delete_my_avatar"),
    });
  };

  return (
    <AvatarPickerCtx.Provider
      value={{
        handleClickInput,
        handleUpload,
        isExpanded,
        isTotalSuspense,
        previewURL,
        setPreviewURL,
        setStatus,
        status,
        myData,
        rootProps: props,
        blob,
        setIsExpanded,
        imgSrc,
        handleDeleteImage,
      }}
    >
      <div
        {...props?.rootProps}
        className={cn(
          "relative min-w-[120px] min-h-[120px] aspect-square",
          status === "pending" ? "animate-pulse" : "",
          props?.rootProps?.className,
        )}
      >
        <input
          ref={inputRef}
          aria-hidden
          className="hidden"
          type="file"
          accept="image/jpeg, image/webp, image/png"
          onChange={handleInputOnChange}
        />

        {/* Preview */}
        <PreviewContainer />

        {/* Buttons */}
        <ButtonsContainer />
      </div>
    </AvatarPickerCtx.Provider>
  );
};

export default AvatarPicker;
