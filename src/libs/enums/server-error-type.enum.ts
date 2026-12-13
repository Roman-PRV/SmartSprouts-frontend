/**
 * Machine-readable refusal causes, mirroring the backend's `ErrorTypeEnum`.
 * Renaming one the backend sends is a breaking API change.
 *
 * `COMMON` covers every response that names no cause, and `NO_INTERNET` is the
 * one failure the client raises on its own behalf.
 */
const ServerErrorType = {
	COMMON: "COMMON",
	CONSENT_REQUIRED: "CONSENT_REQUIRED",
	LEVEL_LIMIT_REACHED: "LEVEL_LIMIT_REACHED",
	LEVEL_NOT_OPENED_TODAY: "LEVEL_NOT_OPENED_TODAY",
	NO_INTERNET: "NO_INTERNET",
	SUBSCRIPTION_STILL_GRANTS_TIER: "SUBSCRIPTION_STILL_GRANTS_TIER",
} as const;

export { ServerErrorType };
