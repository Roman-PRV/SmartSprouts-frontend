import { describe, expect, it } from "vitest";

import { ServerErrorType } from "~/libs/enums/enums";
import { type ThunkErrorPayload } from "~/libs/types/types";
import { toLevelLimitDetails } from "~/modules/entitlement/libs/helpers/to-level-limit-details/to-level-limit-details.helper";

const DETAILS = {
	limit_kind: "started",
	purchasing_enabled: true,
	resets_at: "2026-09-29T00:00:00Z",
};

const refusal = (details: unknown): ThunkErrorPayload => ({
	details: details as Record<string, unknown>,
	errorType: ServerErrorType.LEVEL_LIMIT_REACHED,
	message: "refused",
	status: 403,
});

describe("toLevelLimitDetails", () => {
	it("reads a complete refusal", () => {
		expect(toLevelLimitDetails(refusal(DETAILS))).toEqual({
			limit_kind: "started",
			purchasing_enabled: true,
			resets_at: "2026-09-29T00:00:00Z",
		});
	});

	it("reads both counters", () => {
		expect(toLevelLimitDetails(refusal({ ...DETAILS, limit_kind: "completed" }))?.limit_kind).toBe(
			"completed"
		);
	});

	it("answers null for a refusal of another kind", () => {
		expect(
			toLevelLimitDetails({
				details: DETAILS,
				errorType: ServerErrorType.LEVEL_NOT_OPENED_TODAY,
				message: "not opened",
			})
		).toBeNull();
		expect(toLevelLimitDetails({ details: DETAILS, message: "no cause named" })).toBeNull();
	});

	// Half a body is worse than none: the notice names a limit and a reset
	// time, so anything it could only half-fill must not reach it at all.
	it("answers null for a body missing any field it needs", () => {
		const noBodyAtAll: unknown = undefined;

		expect(
			toLevelLimitDetails(refusal({ purchasing_enabled: true, resets_at: DETAILS.resets_at }))
		).toBeNull();
		expect(toLevelLimitDetails(refusal({ limit_kind: "started", purchasing_enabled: true }))).toBeNull();
		expect(toLevelLimitDetails(refusal(noBodyAtAll))).toBeNull();
	});

	// The notice already has all it needs; the purchase flag only decides whether
	// tiers get mentioned, and staying quiet is the safe answer to that.
	it("falls back to advertising nothing when the purchase flag is unusable", () => {
		expect(
			toLevelLimitDetails(refusal({ limit_kind: "started", resets_at: DETAILS.resets_at }))
		).toEqual({
			limit_kind: "started",
			purchasing_enabled: false,
			resets_at: DETAILS.resets_at,
		});
		expect(
			toLevelLimitDetails(refusal({ ...DETAILS, purchasing_enabled: "yes" }))?.purchasing_enabled
		).toBe(false);
	});

	it("answers null for a counter name it does not know", () => {
		expect(toLevelLimitDetails(refusal({ ...DETAILS, limit_kind: "abandoned" }))).toBeNull();
	});

	it("answers null for anything that is not an error payload", () => {
		expect(toLevelLimitDetails(null)).toBeNull();
		expect(toLevelLimitDetails("refused")).toBeNull();
	});
});
