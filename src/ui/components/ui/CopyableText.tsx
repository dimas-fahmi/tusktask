import { IconAlertCircle, IconCheck, IconCopy } from "@tabler/icons-react";
import { useEffect, useRef, useState } from "react";

interface CopyableTextProps {
  text: string;
  label?: string;
  wrap?: boolean;
  mono?: boolean;
  onCopyError?: (error: unknown) => void;
  className?: string;
}

export function CopyableText({
  text,
  label,
  wrap = false,
  mono = true,
  onCopyError,
  className = "",
}: CopyableTextProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const resetAfterDelay = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setStatus("idle"), 2000);
  };

  const handleCopy = async () => {
    if (!text) return;

    if (!navigator.clipboard?.writeText) {
      const error = new Error("Clipboard API is unavailable in this context.");
      setStatus("error");
      onCopyError?.(error);
      resetAfterDelay();
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
      resetAfterDelay();
    } catch (error) {
      setStatus("error");
      onCopyError?.(error);
      resetAfterDelay();
    }
  };

  const buttonLabel =
    status === "copied"
      ? "Copied"
      : status === "error"
        ? "Copy failed"
        : "Copy to clipboard";

  return (
    <div className={`relative w-full space-y-1.5 ${className}`}>
      {label && (
        <span className="text-xs font-medium text-muted-foreground">
          {label}
        </span>
      )}

      <div
        className={`flex justify-between gap-2 rounded-lg border bg-card overflow-hidden text-card-foreground shadow-sm transition-colors focus-within:border-ring ${
          status === "error" ? "border-destructive" : "border-border"
        }`}
      >
        <span
          className={`min-w-0 flex-1 select-all text-sm px-4 py-2 ${
            mono ? "font-mono" : "font-sans"
          } ${wrap ? "break-all" : "truncate"}`}
        >
          {text}
        </span>

        <button
          type="button"
          onClick={handleCopy}
          disabled={!text}
          title={buttonLabel}
          aria-label={buttonLabel}
          aria-live="polite"
          className={`flex border-l items-center justify-center rounded-none p-2`}
        >
          {status === "copied" ? (
            <IconCheck className="w-4 h-4" />
          ) : status === "error" ? (
            <IconAlertCircle className="w-4 h-4" />
          ) : (
            <IconCopy className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );
}
