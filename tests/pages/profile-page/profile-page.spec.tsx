// @vitest-environment jsdom
import { configureStore } from "@reduxjs/toolkit";
import { cleanup, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DataStatus } from "~/libs/enums/enums";
import { i18n } from "~/libs/modules/localization/localization";
import { reducer as authReducer } from "~/modules/auth/slices/auth.slice";
import { type EntitlementResponseDto } from "~/modules/entitlement/libs/types/types";
import { reducer as entitlementReducer } from "~/modules/entitlement/slices/entitlement.slice";
import { type UserProfileDto } from "~/modules/profile/profile";
import { reducer as profileReducer } from "~/modules/profile/slices/profile.slice";
import { ProfilePage } from "~/pages/pages";

const PROFILE: UserProfileDto = {
	email: "parent@example.com",
	name: "Parent",
	stats: {
		completedLevels: 2,
		correctAnswersPercentage: 90,
		totalLevels: 10,
		totalScore: 150,
	},
};

const ENTITLEMENT: EntitlementResponseDto = {
	currency: "EUR",
	is_exempt: false,
	limits: { completed: 3, started: 5 },
	purchasing_enabled: false,
	remaining: { completed: 1, started: 2 },
	resets_at: "2026-09-29T00:00:00Z",
	subscription: null,
	tier: "free",
	tiers: [],
};

const mockGetEntitlement = vi.fn((): Promise<EntitlementResponseDto> => Promise.resolve(ENTITLEMENT));

const setup = (
	hasPassword: boolean,
	entitlement: EntitlementResponseDto | null = ENTITLEMENT
): void => {
	const mockProfileApi = { getProfile: vi.fn(() => Promise.resolve(PROFILE)) };

	// The page asks for a fresh copy on mount, so a request that answered anyway
	// would refill a store seeded empty and the absent case could not be tested.
	mockGetEntitlement.mockImplementation(() =>
		entitlement === null
			? Promise.reject(new Error("entitlement unavailable"))
			: Promise.resolve(entitlement)
	);

	const store = configureStore({
		middleware: (getDefaultMiddleware) =>
			getDefaultMiddleware({
				thunk: {
					extraArgument: {
						entitlementApi: { getEntitlement: mockGetEntitlement },
						profileApi: mockProfileApi,
					},
				},
			}),
		preloadedState: {
			auth: {
				consentCurrent: true,
				consentDeclined: false,
				dataStatus: DataStatus.FULFILLED,
				error: null,
				isAuthenticated: true,
				user: {
					email: PROFILE.email,
					has_password: hasPassword,
					id: 1,
					is_admin: false,
					name: PROFILE.name,
				},
			},
			entitlement: {
				dataStatus: entitlement === null ? DataStatus.IDLE : DataStatus.FULFILLED,
				entitlement,
				error: null,
			},
		},
		reducer: { auth: authReducer, entitlement: entitlementReducer, profile: profileReducer },
	});

	render(
		<Provider store={store}>
			<MemoryRouter>
				<ProfilePage />
			</MemoryRouter>
		</Provider>
	);
};

describe("ProfilePage", () => {
	afterEach(() => {
		cleanup();
		vi.clearAllMocks();
	});

	it("reports what is left of the day under the tier that decides it", async () => {
		setup(true);

		expect(
			await screen.findByRole("heading", { name: i18n.t("billing.profile.title") })
		).toBeInTheDocument();
		expect(screen.getByText(i18n.t("billing.plan.tier.free"))).toBeInTheDocument();

		// Every definition on the page, the analytics tiles included — they are a
		// definition list too. What matters here is that the card was handed the
		// right numbers; which label each one sits under is the list's own spec.
		const definitions = screen.getAllByRole("definition").map((node) => node.textContent);

		expect(definitions).toContain(i18n.t("billing.plan.allowance.remaining", { limit: 5, remaining: 2 }));
		expect(definitions).toContain(i18n.t("billing.plan.allowance.remaining", { limit: 3, remaining: 1 }));
	});

	// The shell asks once at start-up, so a profile opened later in the session
	// would otherwise print the counters as they stood when it began.
	it("asks for a fresh entitlement of its own", async () => {
		setup(true);

		await screen.findByRole("heading", { name: i18n.t("billing.profile.title") });

		expect(mockGetEntitlement).toHaveBeenCalledOnce();
	});

	// Changing a password and deleting an account are why this page exists, and
	// neither needs an allowance — so a missing entitlement costs one card, not
	// the screen.
	it("stays usable when the allowance cannot be loaded", async () => {
		setup(true, null);

		expect(
			await screen.findByRole("heading", { name: i18n.t("profile.changePassword.title") })
		).toBeInTheDocument();
		expect(
			screen.queryByRole("heading", { name: i18n.t("billing.profile.title") })
		).not.toBeInTheDocument();
		expect(
			screen.queryByRole("link", { name: i18n.t("billing.profile.seePlan") })
		).not.toBeInTheDocument();
	});

	it("shows the change-password form for password accounts", async () => {
		setup(true);

		expect(
			await screen.findByRole("heading", { name: i18n.t("profile.changePassword.title") })
		).toBeInTheDocument();
	});

	it("hides the change-password form for password-less accounts", async () => {
		setup(false);

		// Wait until the page content is rendered before asserting the absence.
		expect(
			await screen.findByRole("heading", { name: i18n.t("profile.deleteAccount.title") })
		).toBeInTheDocument();
		expect(
			screen.queryByRole("heading", { name: i18n.t("profile.changePassword.title") })
		).not.toBeInTheDocument();
	});
});
