type ConsentRequiredHandler = () => void;

let handler: ConsentRequiredHandler | null = null;

/**
 * Registers what happens when a request is refused because the account has not
 * accepted the documents in force. Set once at the store composition root, like
 * the 401 handler, so the API layer stays store-agnostic.
 */
const setConsentRequiredHandler = (consentRequiredHandler: ConsentRequiredHandler): void => {
	handler = consentRequiredHandler;
};

/** Fires the registered handler; null-safe for the same reason as the 401 one. */
const notifyConsentRequired = (): void => {
	handler?.();
};

/** Test-only: clears the registered handler so cases don't leak state between them. */
const resetConsentRequiredHandler = (): void => {
	handler = null;
};

export { notifyConsentRequired, resetConsentRequiredHandler, setConsentRequiredHandler };
