/**
 * Which of the two daily counters a refusal spent, mirroring the backend's
 * `LimitKindEnum`. Renaming a value is a breaking API change.
 */
const LimitKind = {
	COMPLETED: "completed",
	STARTED: "started",
} as const;

export { LimitKind };
