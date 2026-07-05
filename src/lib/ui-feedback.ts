export interface ConfirmationState {
  title: string;
  message: string;
  confirmLabel: string;
}

export function getApiKeyStatusConfirmation(isActive: boolean): ConfirmationState {
  if (isActive) {
    return {
      title: "Revoke API key?",
      message:
        "AI agents using this key will immediately be blocked from ingesting logs.",
      confirmLabel: "Revoke key",
    };
  }

  return {
    title: "Re-enable API key?",
    message: "Ingest operations using this key will resume immediately.",
    confirmLabel: "Re-enable key",
  };
}

export function getMutationErrorMessage(subject: string, action: string): string {
  return `Unable to ${action} ${subject}. Please try again.`;
}
