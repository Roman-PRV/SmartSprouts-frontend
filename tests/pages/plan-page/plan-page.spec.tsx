/**
 * @vitest-environment jsdom
 */
import { cleanup, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom/vitest";

import type * as entitlementModule from "~/modules/entitlement/entitlement";

import { TierKey } from "~/modules/entitlement/libs/enums/enums";
import { type EntitlementResponseDto } from "~/modules/entitlement/libs/types/types";

const { mockDispatch, mockGetEntitlement, mockUseEntitlement } = vi.hoisted(() => ({
	mockDispatch: vi.fn(),
	mockGetEntitlement: vi.fn().mockReturnValue({ type: "entitlement/get" }),
	mockUseEntitlement: vi.fn(),
}));

vi.mock("~/libs/hooks/use-app-dispatch/use-app-dispatch.hook", () => ({
	useAppDispatch: (): typeof mockDispatch => mockDispatch,
}));

// Stubbed: what the store answers, and the dispatch the page makes. Everything
// else is the real thing — the label map, the wording of the counters and the
// row component moved into this module, so replacing the whole barrel would
// swap them for stand-ins and leave the tests below checking fixtures written
// in this file rather than what a player reads.
vi.mock("~/modules/entitlement/entitlement", async (importOriginal) => {
	const actual = await importOriginal<typeof entitlementModule>();

	return {
		...actual,
		getEntitlement: mockGetEntitlement,
		useEntitlement: mockUseEntitlement,
	};
});

import { PlanPage } from "~/pages/plan-page/plan-page";

const RESETS_AT = "2026-09-29T00:00:00Z";

const makeEntitlement = (
	overrides: Partial<EntitlementResponseDto> = {}
): EntitlementResponseDto => ({
	currency: "EUR",
	is_exempt: false,
	limits: { completed: 3, started: 5 },
	purchasing_enabled: false,
	remaining: { completed: 1, started: 2 },
	resets_at: RESETS_AT,
	subscription: null,
	tier: "free",
	tiers: [],
	...overrides,
});

const setEntitlement = (
	state: Partial<{ data: EntitlementResponseDto | null; isError: boolean; isLoading: boolean }>
): void => {
	mockUseEntitlement.mockReturnValue({
		data: null,
		error: null,
		isError: false,
		isLoading: false,
		...state,
	});
};

describe("PlanPage", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		cleanup();
		setEntitlement({ data: makeEntitlement() });
	});

	it("names the tier the account is on", () => {
		render(<PlanPage />);

		expect(screen.getByText("Free")).toBeInTheDocument();
	});

	it("reports what is left of both counters", () => {
		render(<PlanPage />);

		expect(screen.getByText("2 of 5 left")).toBeInTheDocument();
		expect(screen.getByText("1 of 3 left")).toBeInTheDocument();
	});

	// `null` is the unbounded case, not zero: an account with no ceiling that read
	// "0 of 0 left" would look broken rather than unlimited.
	it("spells out a counter that is not enforced", () => {
		setEntitlement({
			data: makeEntitlement({
				limits: { completed: null, started: 5 },
				remaining: { completed: null, started: 2 },
			}),
		});

		render(<PlanPage />);

		expect(screen.getByText("No limit")).toBeInTheDocument();
		expect(screen.getByText("2 of 5 left")).toBeInTheDocument();
	});

	// The reset time answers "when can I play again". Nobody unbounded is waiting
	// for it, so it would read as an arbitrary date on their screen.
	it("hides the reset time when neither counter is enforced", () => {
		setEntitlement({
			data: makeEntitlement({
				limits: { completed: null, started: null },
				remaining: { completed: null, started: null },
				tier: "unlimited",
			}),
		});

		render(<PlanPage />);

		expect(screen.getByText("Unlimited")).toBeInTheDocument();
		expect(screen.queryByText(/allowances reset/i)).not.toBeInTheDocument();
	});

	it("shows the reset moment in the viewer's own zone while a limit applies", () => {
		const expected = new Intl.DateTimeFormat("en", {
			dateStyle: "short",
			timeStyle: "short",
		}).format(new Date(RESETS_AT));

		render(<PlanPage />);

		expect(screen.getByText((text) => text.includes(expected))).toBeInTheDocument();
	});

	// The shell fetches once at start-up and the hook only reads, so without this
	// the page would show the counters as they stood when the session began.
	it("asks for a fresh entitlement of its own", () => {
		render(<PlanPage />);

		expect(mockGetEntitlement).toHaveBeenCalledOnce();
		expect(mockDispatch).toHaveBeenCalledWith({ type: "entitlement/get" });
	});

	// The label map guarantees a key exists for every tier, but not that the key
	// has a translation — and i18next answers a missing one with the key itself,
	// which is what a player would end up reading.
	it("has a real label for every tier the client knows", () => {
		for (const tier of Object.values(TierKey)) {
			cleanup();
			setEntitlement({ data: makeEntitlement({ tier }) });

			render(<PlanPage />);

			expect(screen.queryByText(`billing.plan.tier.${tier}`)).not.toBeInTheDocument();
		}
	});

	it("waits with a loader on the very first load", () => {
		setEntitlement({ data: null, isLoading: true });

		render(<PlanPage />);

		expect(screen.getByRole("status")).toBeInTheDocument();
	});

	// The slice keeps the previous snapshot through a refresh deliberately. The
	// page asks for a fresh one on every visit, so blanking the screen each time
	// would make a second visit flash for no reason.
	it("keeps the numbers on screen while they refresh", () => {
		setEntitlement({ data: makeEntitlement(), isLoading: true });

		render(<PlanPage />);

		expect(screen.getByText("Free")).toBeInTheDocument();
		expect(screen.getByText("2 of 5 left")).toBeInTheDocument();
		expect(screen.queryByRole("status")).not.toBeInTheDocument();
	});

	it("offers a retry when there is nothing to show", () => {
		setEntitlement({ data: null, isError: true });

		render(<PlanPage />);

		expect(screen.getByRole("alert")).toHaveTextContent(/could not load your plan/i);
	});
});
