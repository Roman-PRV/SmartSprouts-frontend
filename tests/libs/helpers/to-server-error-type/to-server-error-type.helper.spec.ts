import { describe, expect, it } from "vitest";

import { ServerErrorType } from "~/libs/enums/enums";
import { toServerErrorType } from "~/libs/helpers/to-server-error-type/to-server-error-type.helper";

describe("toServerErrorType", () => {
	it("keeps a cause this build knows", () => {
		expect(toServerErrorType("LEVEL_LIMIT_REACHED")).toBe(ServerErrorType.LEVEL_LIMIT_REACHED);
		expect(toServerErrorType("CONSENT_REQUIRED")).toBe(ServerErrorType.CONSENT_REQUIRED);
	});

	// A backend newer than the client is the expected case here: the refusal
	// still renders as a plain error rather than reaching a component as a
	// string every branch misses.
	it("degrades an unknown cause to COMMON", () => {
		expect(toServerErrorType("SOME_FUTURE_REFUSAL")).toBe(ServerErrorType.COMMON);
		expect(toServerErrorType("level_limit_reached")).toBe(ServerErrorType.COMMON);
	});

	it("degrades anything that is not a string", () => {
		// The commonest case by far: a response that named no cause at all.
		const absentField: unknown = undefined;

		expect(toServerErrorType(absentField)).toBe(ServerErrorType.COMMON);
		expect(toServerErrorType(null)).toBe(ServerErrorType.COMMON);
		expect(toServerErrorType({ error_type: "LEVEL_LIMIT_REACHED" })).toBe(ServerErrorType.COMMON);
	});
});
