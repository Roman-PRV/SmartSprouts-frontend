/**
 * @vitest-environment jsdom
 */
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import "@testing-library/jest-dom/vitest";

import { AllowanceList } from "~/modules/entitlement/components/allowance-list/allowance-list";

const ROWS = [
	{ label: "Levels opened today", value: "2 of 5 left" },
	{ label: "Levels finished today", value: "No limit" },
];

describe("AllowanceList", () => {
	/**
	 * The point of the markup, and the one thing reading the rendered text can
	 * never show: that each number is tied to its own label rather than merely
	 * printed near it. Someone listening instead of looking gets the pairing
	 * only if the document states it.
	 */
	it("ties every value to its own label", () => {
		render(<AllowanceList rows={ROWS} />);

		const terms = screen.getAllByRole("term");
		const definitions = screen.getAllByRole("definition");

		expect(terms.map((node) => node.textContent)).toEqual([
			"Levels opened today",
			"Levels finished today",
		]);
		expect(definitions.map((node) => node.textContent)).toEqual(["2 of 5 left", "No limit"]);
	});
});
