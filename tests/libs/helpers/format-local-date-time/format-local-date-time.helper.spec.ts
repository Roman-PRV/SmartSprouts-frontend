import { describe, expect, it } from "vitest";

import { formatLocalDateTime } from "~/libs/helpers/format-local-date-time/format-local-date-time.helper";

const MIDNIGHT_UTC = "2026-09-29T00:00:00Z";
const HOUR_DIGITS = 2;

describe("formatLocalDateTime", () => {
	// Asserted against the runner's own zone rather than a fixed string, so the
	// claim holds wherever the suite runs: the hour shown is the local one, not
	// the UTC one it was sent as.
	it("renders the instant in the viewer's zone", () => {
		const localHour = String(new Date(MIDNIGHT_UTC).getHours()).padStart(HOUR_DIGITS, "0");

		expect(formatLocalDateTime(MIDNIGHT_UTC, "uk")).toContain(`${localHour}:00`);
	});

	it("follows the viewer's locale", () => {
		expect(formatLocalDateTime(MIDNIGHT_UTC, "en-US")).not.toBe(
			formatLocalDateTime(MIDNIGHT_UTC, "uk")
		);
	});

	it("carries the date, because west of UTC the reset falls on the day before", () => {
		expect(formatLocalDateTime(MIDNIGHT_UTC, "uk")).toMatch(/\d{2}\.\d{2}\.\d{2}/);
	});
});
