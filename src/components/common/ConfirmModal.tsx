"use client";

import { LuTriangleAlert, LuX, LuLoader } from "react-icons/lu";

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "destructive" | "warning" | "primary";
  isLoading?: boolean;
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Are you sure?",
  description = "This action cannot be undone.",
  confirmText = "Delete",
  cancelText = "Cancel",
  variant = "destructive",
  isLoading = false,
}: ConfirmModalProps) {
  if (!isOpen) return null;

  const getVariantStyles = () => {
    switch (variant) {
      case "destructive":
        return {
          iconBg: "bg-destructive/10 text-destructive",
          buttonBg:
            "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        };
      case "warning":
        return {
          iconBg: "bg-amber-500/10 text-amber-600",
          buttonBg: "bg-amber-600 text-white hover:bg-amber-700",
        };
      case "primary":
      default:
        return {
          iconBg: "bg-primary/10 text-primary",
          buttonBg: "bg-primary text-primary-foreground hover:bg-primary/90",
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="flex w-full max-w-md flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-2xl animate-in zoom-in-95 duration-150">
        {/* Header with icon */}
        <div className="flex items-start gap-4">
          <div
            className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ${styles.iconBg}`}
          >
            <LuTriangleAlert className="size-5" />
          </div>
          <div className="flex flex-col gap-1 flex-1">
            <h3 className="text-base font-semibold text-foreground leading-snug">
              {title}
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {description}
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="flex size-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
          >
            <LuX className="size-4" />
          </button>
        </div>

        {/* Buttons */}
        <div className="mt-2 flex items-center justify-end gap-3 border-t border-border pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="rounded-xl border border-border px-4 py-2.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors disabled:opacity-50"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold shadow-md transition-all disabled:opacity-50 ${styles.buttonBg}`}
          >
            {isLoading ? (
              <>
                <LuLoader className="size-4 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <span>{confirmText}</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
