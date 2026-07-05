"use client";

import React, { useEffect, useId, useRef } from "react";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  confirmTone?: "danger" | "default";
  isSubmitting?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = "Cancel",
  confirmTone = "danger",
  isSubmitting = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const titleId = useId();
  const confirmButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    confirmButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) {
        onCancel();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSubmitting, onCancel, open]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="drawer-backdrop modal-backdrop"
      onClick={() => {
        if (!isSubmitting) {
          onCancel();
        }
      }}
      role="presentation"
    >
      <div
        aria-labelledby={titleId}
        aria-modal="true"
        className="glass-card modal-content"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <h3 id={titleId} className="modal-title">
          {title}
        </h3>
        <p className="modal-copy">{message}</p>
        <div className="modal-actions">
          <button
            className="btn btn-secondary btn-sm"
            disabled={isSubmitting}
            onClick={onCancel}
            type="button"
          >
            <span>{cancelLabel}</span>
          </button>
          <button
            ref={confirmButtonRef}
            className={`btn btn-sm ${confirmTone === "danger" ? "btn-danger" : "btn-primary"}`}
            disabled={isSubmitting}
            onClick={onConfirm}
            type="button"
          >
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
