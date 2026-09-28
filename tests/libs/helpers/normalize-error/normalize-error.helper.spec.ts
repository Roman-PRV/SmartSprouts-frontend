import { describe, expect, it } from "vitest";

import { ServerErrorType } from "~/libs/enums/enums";
import { normalizeError } from "~/libs/helpers/normalize-error/normalize-error.helper";
import { HTTPCode, HTTPError } from "~/libs/modules/http/http";
import { type ThunkErrorPayload } from "~/libs/types/types";

const createRefusal = (): HTTPError =>
	new HTTPError({
		details: { limit_kind: "started", purchasing_enabled: true, resets_at: "2026-09-28T00:00:00Z" },
		errorType: ServerErrorType.LEVEL_LIMIT_REACHED,
		message: "You have already opened every level available today",
		status: HTTPCode.FORBIDDEN,
	});

const normalizeRefusalWith = (details: unknown): ThunkErrorPayload =>
	normalizeError(
		new HTTPError({
			details: details as Record<string, unknown>,
			errorType: ServerErrorType.LEVEL_LIMIT_REACHED,
			message: "refused",
			status: HTTPCode.FORBIDDEN,
		})
	);

describe("normalizeError", () => {
	// The point of the whole pipeline: a refusal has to arrive at the rejected
	// thunk still carrying which limit was reached, or the notice cannot name it.
	it("carries the cause and its details off an HTTPError", () => {
		expect(normalizeError(createRefusal())).toEqual({
			details: {
				limit_kind: "started",
				purchasing_enabled: true,
				resets_at: "2026-09-28T00:00:00Z",
			},
			errorType: ServerErrorType.LEVEL_LIMIT_REACHED,
			message: "You have already opened every level available today",
			status: HTTPCode.FORBIDDEN,
		});
	});

	it("omits details a refusal did not carry", () => {
		const payload = normalizeError(
			new HTTPError({
				errorType: ServerErrorType.LEVEL_NOT_OPENED_TODAY,
				message: "Open this level before submitting",
				status: HTTPCode.FORBIDDEN,
			})
		);

		expect(payload.errorType).toBe(ServerErrorType.LEVEL_NOT_OPENED_TODAY);
		expect(payload).not.toHaveProperty("details");
	});

	// Every real refusal comes down this branch carrying a body nothing
	// validated, so a `details` that is not an object would otherwise travel on
	// under a type promising that it is one.
	it("drops details that are not an object", () => {
		expect(normalizeRefusalWith("limit reached")).not.toHaveProperty("details");
		expect(normalizeRefusalWith(["started"])).not.toHaveProperty("details");
	});

	it("reconstructs both from an error-shaped object that crossed a boundary", () => {
		expect(
			normalizeError({
				details: { limit_kind: "completed" },
				errorType: "LEVEL_LIMIT_REACHED",
				message: "refused",
				status: HTTPCode.FORBIDDEN,
			})
		).toEqual({
			details: { limit_kind: "completed" },
			errorType: ServerErrorType.LEVEL_LIMIT_REACHED,
			message: "refused",
			status: HTTPCode.FORBIDDEN,
		});
	});

	it("does not invent a cause for an ordinary failure", () => {
		expect(normalizeError(new Error("Network down"))).toEqual({ message: "Network down" });
		expect(normalizeError({ message: "plain" })).toEqual({ message: "plain" });
	});
});
