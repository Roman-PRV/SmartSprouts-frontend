/**
 * @vitest-environment jsdom
 */
import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { DataStatus } from "~/libs/enums/enums";
import { type EntitlementResponseDto } from "~/modules/entitlement/libs/types/types";

const FETCH_ACTION = { type: "entitlement/getEntitlement" };

const { mockDispatch } = vi.hoisted(() => ({ mockDispatch: vi.fn() }));

vi.mock("~/libs/hooks/use-app-dispatch/use-app-dispatch.hook", () => ({
	useAppDispatch: (): typeof mockDispatch => mockDispatch,
}));

vi.mock("~/libs/hooks/use-app-selector/use-app-selector.hook", () => ({
	useAppSelector: vi.fn(),
}));

vi.mock("~/modules/entitlement/slices/actions", () => ({
	getEntitlement: vi.fn(() => FETCH_ACTION),
}));

import { useAppSelector } from "~/libs/hooks/use-app-selector/use-app-selector.hook";
import { useEntitlementFetch } from "~/modules/entitlement/hooks/use-entitlement-fetch/use-entitlement-fetch.hook";

const mockUseAppSelector = vi.mocked(useAppSelector);

const ENTITLEMENT = {
	currency: "EUR",
	is_exempt: false,
	limits: { completed: 3, started: 5 },
	purchasing_enabled: false,
	remaining: { completed: 1, started: 2 },
	resets_at: "2026-09-29T00:00:00Z",
	subscription: null,
	tier: "free",
	tiers: [],
} as EntitlementResponseDto;

const seedStore = (): void => {
	mockUseAppSelector.mockImplementation((selector: unknown) =>
		(selector as (root: unknown) => unknown)({
			auth: { user: { id: 1 } },
			entitlement: {
				dataStatus: DataStatus.FULFILLED,
				entitlement: ENTITLEMENT,
				error: null,
			},
		})
	);
};

describe("useEntitlementFetch", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		seedStore();
	});

	/**
	 * The whole reason this hook exists beside `useEntitlement`, whose own spec
	 * asserts the opposite — that reading costs no request.
	 */
	it("asks for a fresh copy the moment it is used", () => {
		renderHook(() => useEntitlementFetch());

		expect(mockDispatch).toHaveBeenCalledOnce();
		expect(mockDispatch).toHaveBeenCalledWith(FETCH_ACTION);
	});

	/**
	 * Once on entry, not once per render. A dependency list that named anything
	 * the request itself changes would turn this into an endless loop, and the
	 * screens it feed re-render on every keystroke elsewhere on the page.
	 */
	it("asks once however often the screen redraws", () => {
		const { rerender } = renderHook(() => useEntitlementFetch());

		rerender();
		rerender();

		expect(mockDispatch).toHaveBeenCalledOnce();
	});

	// Everything else is `useEntitlement`'s, and is asserted there. Checked here
	// only so a refactor cannot leave this hook answering with something of its own.
	it("answers with what the store holds", () => {
		const { result } = renderHook(() => useEntitlementFetch());

		expect(result.current).toEqual({
			data: ENTITLEMENT,
			error: null,
			isError: false,
			isLoading: false,
		});
	});
});
