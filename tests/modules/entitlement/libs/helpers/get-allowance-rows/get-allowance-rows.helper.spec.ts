import { type TFunction } from "i18next";
import { describe, expect, it } from "vitest";

import { getAllowanceRows } from "~/modules/entitlement/libs/helpers/get-allowance-rows/get-allowance-rows.helper";

const REMAINING_KEY = "billing.plan.allowance.remaining";
const NO_LIMIT_KEY = "billing.plan.allowance.noLimit";

/**
 * Answers with the key it was asked for, and with the numbers handed to it, so
 * a row is readable here without a locale file. Whether those keys have real
 * translations is the page's question; which key each counter reaches, and with
 * which numbers, is this one.
 */
const t = ((key: string, options?: { limit: number; remaining: number }): string =>
	options
		? `${key}(${String(options.remaining)}/${String(options.limit)})`
		: key) as unknown as TFunction;

describe("getAllowanceRows", () => {
	/**
	 * The page renders a label and its value as two separate elements, so a test
	 * that looks them up one at a time stays green even when the numbers sit
	 * under the wrong label. Asserting the whole pair is the only place that
	 * mistake can be caught — and it is the mistake a player would notice first.
	 */
	it("keeps each counter under its own label", () => {
		expect(
			getAllowanceRows({
				limits: { completed: 3, started: 5 },
				remaining: { completed: 1, started: 2 },
				t,
			})
		).toEqual([
			{ label: "billing.plan.allowance.started", value: `${REMAINING_KEY}(2/5)` },
			{ label: "billing.plan.allowance.completed", value: `${REMAINING_KEY}(1/3)` },
		]);
	});

	/**
	 * `null` is the unbounded case, not zero. The server sends no remainder for a
	 * counter it does not enforce, so arithmetic on it would print "0 of 0 left"
	 * to exactly the accounts that have no ceiling at all.
	 *
	 * Each counter is unbounded on its own: a tier may cap how many levels are
	 * opened and leave finishing them free, so the two rows are checked apart.
	 */
	it.each([
		["the first", { completed: 3, started: null }, { completed: 1, started: null }],
		["the second", { completed: null, started: 5 }, { completed: null, started: 2 }],
	])("gives %s counter words when it is not enforced", (_name, limits, remaining) => {
		const values = getAllowanceRows({ limits, remaining, t }).map(({ value }) => value);

		expect(values).toContain(NO_LIMIT_KEY);
		expect(values).toContainEqual(expect.stringContaining(REMAINING_KEY));
	});

	it("says nothing about numbers on an unlimited account", () => {
		const rows = getAllowanceRows({
			limits: { completed: null, started: null },
			remaining: { completed: null, started: null },
			t,
		});

		expect(rows.map(({ value }) => value)).toEqual([NO_LIMIT_KEY, NO_LIMIT_KEY]);
	});
});
