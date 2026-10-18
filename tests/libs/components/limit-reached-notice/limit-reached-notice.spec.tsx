// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import "@testing-library/jest-dom/vitest";

import { LimitReachedNotice } from "~/libs/components/limit-reached-notice/limit-reached-notice";
import { i18n, Language } from "~/libs/modules/localization/localization";
import { type LevelLimitDetails } from "~/modules/entitlement/entitlement";

const RESETS_AT = "2026-09-29T00:00:00Z";

const renderNotice = (limitKind: LevelLimitDetails["limit_kind"]): void => {
	render(
		<LimitReachedNotice
			details={{ limit_kind: limitKind, purchasing_enabled: true, resets_at: RESETS_AT }}
		/>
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

	// Not an alert: a spent allowance is the product working as designed, and it
	// lands just as the child finishes playing.
	it("announces itself politely", () => {
		renderNotice("started");

		expect(screen.getByRole("status")).toBeInTheDocument();
		expect(screen.queryByRole("alert")).not.toBeInTheDocument();
	});
});
