import { describe, expect, it, vi } from "vitest";

import { ServerErrorType } from "~/libs/enums/enums";
import { type ThunkErrorPayload } from "~/libs/types/types";
import { submitWithReopen } from "~/modules/entitlement/libs/helpers/submit-with-reopen/submit-with-reopen.helper";

const RESULT = { score: 5 };

const STALE_TAB: ThunkErrorPayload = {
	errorType: ServerErrorType.LEVEL_NOT_OPENED_TODAY,
	message: "Open this level before submitting",
	status: 403,
};

const LIMIT_REACHED: ThunkErrorPayload = {
	details: {
		limit_kind: "completed",
		purchasing_enabled: true,
		resets_at: "2026-09-30T00:00:00Z",
	},
	errorType: ServerErrorType.LEVEL_LIMIT_REACHED,
	message: "You have already finished every level available today",
	status: 403,
};

const LIMIT_DETAILS = {
	limit_kind: "completed",
	purchasing_enabled: true,
	resets_at: "2026-09-30T00:00:00Z",
};

describe("submitWithReopen", () => {
	it("sends once and answers with the result", async () => {
		const reopen = vi.fn(() => Promise.resolve());
		const submit = vi.fn(() => Promise.resolve(RESULT));

		await expect(submitWithReopen({ reopen, submit })).resolves.toEqual({
			limitDetails: null,
			result: RESULT,
		});
		expect(reopen).not.toHaveBeenCalled();
	});

	// A tab left open overnight, which is the whole reason this helper exists:
	// the player did nothing wrong, so nothing is shown and nothing is re-solved.
	it("reopens the level and sends the same attempt again after a stale tab", async () => {
		const reopen = vi.fn(() => Promise.resolve());
		const submit = vi
			.fn<() => Promise<typeof RESULT>>()
			.mockRejectedValueOnce(STALE_TAB)
			.mockResolvedValueOnce(RESULT);

		await expect(submitWithReopen({ reopen, submit })).resolves.toEqual({
			limitDetails: null,
			result: RESULT,
		});
		expect(reopen).toHaveBeenCalledTimes(1);
		expect(submit).toHaveBeenCalledTimes(2);
	});

	// The reopen passes the start gate, and that gate is the one that can have
	// run out while the tab sat there.
	it("reports the limit when the reopen is itself refused", async () => {
		const reopen = vi.fn<() => Promise<void>>().mockRejectedValue(LIMIT_REACHED);
		const submit = vi.fn<() => Promise<typeof RESULT>>().mockRejectedValue(STALE_TAB);

		await expect(submitWithReopen({ reopen, submit })).resolves.toEqual({
			limitDetails: LIMIT_DETAILS,
			result: null,
		});
		expect(submit).toHaveBeenCalledTimes(1);
	});

	it("retries once only", async () => {
		const reopen = vi.fn(() => Promise.resolve());
		const submit = vi.fn<() => Promise<typeof RESULT>>().mockRejectedValue(STALE_TAB);

		await expect(submitWithReopen({ reopen, submit })).resolves.toEqual({
			limitDetails: null,
			result: null,
		});
		expect(reopen).toHaveBeenCalledTimes(1);
		expect(submit).toHaveBeenCalledTimes(2);
	});

	// The opposite of the stale tab: this refusal is the player's answer, and
	// sending it again would only spend the round trip.
	it("reports a spent allowance without retrying", async () => {
		const reopen = vi.fn(() => Promise.resolve());
		const submit = vi.fn<() => Promise<typeof RESULT>>().mockRejectedValue(LIMIT_REACHED);

		await expect(submitWithReopen({ reopen, submit })).resolves.toEqual({
			limitDetails: LIMIT_DETAILS,
			result: null,
		});
		expect(reopen).not.toHaveBeenCalled();
		expect(submit).toHaveBeenCalledTimes(1);
	});

	it("answers with neither for an ordinary failure", async () => {
		const reopen = vi.fn(() => Promise.resolve());
		const submit = vi
			.fn<() => Promise<typeof RESULT>>()
			.mockRejectedValue({ message: "Server error", status: 500 });

		await expect(submitWithReopen({ reopen, submit })).resolves.toEqual({
			limitDetails: null,
			result: null,
		});
		expect(reopen).not.toHaveBeenCalled();
	});
});
