import { spring_a as transition } from "@/src/ui/motion/transitions";
import { Button, ButtonProps } from "@/src/ui/shadcn/components/ui/button";
import { cn } from "cn";
import type { Variants } from "motion";
import * as m from "motion/react-m";
import { useAvatarPickerCtx } from ".";
import IconProcessButton from "../../ui/IconProcessButton";
import {
  IconDots,
  IconFolder,
  IconTrash,
  IconUpload,
  IconX,
} from "@tabler/icons-react";

const OFFSET_EXPAND = 32 as const;

const expandShrinkVariants = {
  shrink: {
    x: 0,
    rotate: 0,
    transition,
  },

  expand: {
    x: OFFSET_EXPAND,
    rotate: 360,
    transition,
  },

  uploadMode: {
    x: 0,
    scale: 1,
    rotate: -360,
    transition,
  },
} as const satisfies Variants;

const uploadVariants = {
  hide: {
    x: OFFSET_EXPAND,
    scale: 0,
    opacity: 0,
    rotate: 380,
    transition,
  },

  uploadMode: {
    x: 0,
    opacity: 1,
    scale: 1,
    rotate: 0,
    transition,
  },
} as const satisfies Variants;

const toolVariants = {
  expand: {
    opacity: 1,
    rotate: 0,
    x: OFFSET_EXPAND,
    transition,
    pointerEvents: "auto",
  },

  shrink: {
    opacity: 0,
    rotate: -360,
    x: 0,
    transition,
    pointerEvents: "none",
  },
} as const satisfies Variants;

const ToolButton = ({
  animate,
  ...props
}: ButtonProps & { animate?: ToolAnimate }) => {
  return (
    <m.div
      variants={toolVariants}
      initial={"shrink"}
      animate={typeof animate === "function" ? animate() : animate}
      exit={"shrink"}
    >
      <Button variant={"outline"} size={"icon-sm"} {...props} />
    </m.div>
  );
};
type ToolVariant = keyof typeof toolVariants;
type ToolAnimate = ToolVariant | (() => ToolVariant);

const ToolContainer = ({
  animate,
  ...props
}: ButtonProps & { animate?: ToolAnimate }) => {
  return (
    <m.div
      variants={toolVariants}
      initial={"shrink"}
      animate={typeof animate === "function" ? animate() : animate}
      exit={"shrink"}
    >
      {props?.children}
    </m.div>
  );
};

const ButtonsContainer = () => {
  const {
    deleteImage,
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
  } = useAvatarPickerCtx();

  const offsetX = props?.offsets?.x ?? "0%";
  const offsetY = props?.offsets?.y ?? "0%";

  return (
    <div
      {...props?.buttonsContainerProps}
      className={cn(
        "absolute bottom-0 right-0 flex items-center justify-start gap-1",
        props?.buttonsContainerProps?.className,
      )}
      style={{
        translate: `${offsetX} ${offsetY}`,
      }}
    >
      <ToolContainer
        key={"tool-delete"}
        animate={isExpanded && !previewURL ? "expand" : "shrink"}
        className={"text-destructive not-disabled:hover:text-destructive"}
      >
        <IconProcessButton
          status={status}
          setStatus={setStatus}
          idleIcon={IconTrash}
          onClick={() => {
            deleteImage();
          }}
          disabled={isTotalSuspense || !myData?.image}
          className={"text-destructive"}
        />
      </ToolContainer>

      {/* Input Button */}
      <ToolButton
        key={"tool-input"}
        animate={isExpanded && !previewURL ? "expand" : "shrink"}
        onClick={handleClickInput}
        disabled={isTotalSuspense}
      >
        <IconFolder />
      </ToolButton>

      {/* Expand & Shrink Button */}
      <m.div
        key={"tool-expand-toggle"}
        variants={expandShrinkVariants}
        initial={"shrink"}
        animate={isExpanded ? (previewURL ? "uploadMode" : "expand") : "shrink"}
      >
        <Button
          variant={"outline"}
          disabled={isTotalSuspense}
          size={"icon-sm"}
          {...props}
          onClick={(e) => {
            if (e.defaultPrevented) return;

            if (previewURL) {
              setPreviewURL(null);
              return;
            }

            setIsExpanded(!isExpanded);
          }}
        >
          {isExpanded ? <IconX /> : <IconDots />}
        </Button>
      </m.div>

      {/* Upload Button */}
      <m.div
        key={"tool-upload"}
        variants={uploadVariants}
        initial={"shrink"}
        animate={isExpanded ? (previewURL ? "uploadMode" : "hide") : "hide"}
      >
        <IconProcessButton
          {...{ status, setStatus }}
          disabled={isTotalSuspense || !blob}
          idleIcon={IconUpload}
          onClick={handleUpload}
        />
      </m.div>
    </div>
  );
};
export default ButtonsContainer;
