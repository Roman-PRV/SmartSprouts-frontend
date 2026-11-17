// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import "@testing-library/jest-dom/vitest";

import { LimitReachedNotice } from "~/libs/components/limit-reached-notice/limit-reached-notice";
import { i18n, Language } from "~/libs/modules/localization/localization";
import { type LevelLimitDetails } from "~/modules/entitlement/entitlement";

const RESETS_AT = "2026-09-29T00:00:00Z";
const BACK_TO = "/games/game-1";

const renderNotice = (
	limitKind: LevelLimitDetails["limit_kind"],
	purchasingEnabled = false
): void => {
	render(
		<MemoryRouter>
			<LimitReachedNotice
				backTo={BACK_TO}
				details={{
					limit_kind: limitKind,
					purchasing_enabled: purchasingEnabled,
					resets_at: RESETS_AT,
				}}
			/>
		</MemoryRouter>
	);
};

describe("LimitReachedNotice", () => {
	beforeEach(async () => {
		await i18n.changeLanguage(Language.EN);
	});

	afterEach(() => {
		cleanup();
	});

	// The two counters are the whole reason this component branches: an account
	// stopped at the start limit while completions remain would otherwise read a
	// message contradicting the numbers on its own profile.
	it("names opening when the start allowance is spent", () => {
		renderNotice("started");

		expect(screen.getByText(/opened every level/i)).toBeInTheDocument();
		expect(screen.queryByText(/finished every level/i)).not.toBeInTheDocument();
	});

	it("names finishing when the completion allowance is spent", () => {
		renderNotice("completed");

		expect(screen.getByText(/finished every level/i)).toBeInTheDocument();
		expect(screen.queryByText(/opened every level/i)).not.toBeInTheDocument();
	});

	// Built here rather than compared against the helper, so this asserts what
	// the component hands over — the UTC instant and the viewer's locale — and
	// not merely that it called something.
	it("shows the reset moment in the viewer's own zone", () => {
		const expected = new Intl.DateTimeFormat("en", {
			dateStyle: "short",
			timeStyle: "short",
		}).format(new Date(RESETS_AT));

		renderNotice("started");

		expect(screen.getByText((text) => text.includes(expected))).toBeInTheDocument();
	});

	// Language detection answers with whatever the browser, the query string or
	// storage holds, and none of those is checked against the three the app
	// speaks. A tag Intl cannot parse must not take the notice down with it.
	it("still shows the reset moment when the detected language is nonsense", async () => {
		await i18n.changeLanguage("not a language!");

		const expected = new Intl.DateTimeFormat(Language.EN, {
			dateStyle: "short",
			timeStyle: "short",
		}).format(new Date(RESETS_AT));

		expect(() => {
			renderNotice("started");
		}).not.toThrow();
		expect(screen.getByText((text) => text.includes(expected))).toBeInTheDocument();
	});

	// The notice replaces the whole card, so without this link a refused
	// submission leaves the browser's back button as the only way out.
	it("offers a way back to the level list", () => {
		renderNotice("started");

		expect(screen.getByRole("link", { name: /back to levels/i })).toHaveAttribute("href", BACK_TO);
	});

	// Some screen readers announce a live region from a copy of it, and the copy
	// cannot be followed — so no way out may live inside that region. Both states
	// are checked: they render different trees, so one says nothing about the other.
	it.each([false, true])(
		"keeps every way out outside the announced region (purchases open: %s)",
		(purchasingEnabled) => {
			renderNotice("started", purchasingEnabled);

			expect(within(screen.getByRole("status")).queryByRole("link")).not.toBeInTheDocument();
		}
	);

	// The flag is the server's answer to whether anything can be bought today.
	// An offer the player cannot accept is worse than no offer at all, so the
	// closed state says nothing about tiers.
	it("advertises nothing while purchases are closed", () => {
		renderNotice("started");

		expect(screen.queryByRole("link", { name: /see plans/i })).not.toBeInTheDocument();
		expect(screen.getByRole("link", { name: /back to levels/i })).toBeInTheDocument();
	});

	it("offers the plans once the server says purchases are open", () => {
		renderNotice("started", true);

		expect(screen.getByRole("link", { name: /see plans/i })).toHaveAttribute("href", "/plan");
	});

	// Not an alert: a spent allowance is the product working as designed, and it
	// lands just as the child finishes playing.
	it("announces itself politely", () => {
		renderNotice("started");

		expect(screen.getByRole("status")).toBeInTheDocument();
		expect(screen.queryByRole("alert")).not.toBeInTheDocument();
	});
});
