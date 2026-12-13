// @vitest-environment jsdom
import { configureStore } from "@reduxjs/toolkit";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DataStatus } from "~/libs/enums/enums";
import { i18n } from "~/libs/modules/localization/localization";
import { type AsyncThunkConfig } from "~/libs/types/types";
import { ConsentGate } from "~/modules/auth/auth";
import { reducer as authReducer } from "~/modules/auth/slices/auth.slice";
import { type ConsentStateResponseDto } from "~/modules/profile/profile";

type Setup = {
	acceptConsents: ReturnType<typeof vi.fn>;
	declineConsents: ReturnType<typeof vi.fn>;
};

type ThunkExtra = AsyncThunkConfig["extra"];

const USER = { email: "parent@example.com", has_password: true, id: 1, is_admin: false, name: "Parent" };

// Stands in for the profile module's section: what the gate owes it is a place
// on the screen at the right moment, not its insides.
const ACCOUNT_DELETION = "Account deletion";

const DECLINED: ConsentStateResponseDto = { consent_current: false, consent_declined: true };

const setup = ({
	declineConsents = vi.fn(() => Promise.resolve(DECLINED)),
	isDeclined = false,
}: {
	declineConsents?: ReturnType<typeof vi.fn>;
	isDeclined?: boolean;
} = {}): Setup => {
	const acceptConsents = vi.fn(() => Promise.resolve());

	const store = configureStore({
		middleware: (getDefaultMiddleware) =>
			getDefaultMiddleware({
				thunk: {
					extraArgument: { profileApi: { acceptConsents, declineConsents } } as unknown as ThunkExtra,
				},
			}),
		preloadedState: {
			auth: {
				consentCurrent: false,
				consentDeclined: isDeclined,
				dataStatus: DataStatus.FULFILLED,
				error: null,
				isAuthenticated: true,
				user: USER,
			},
		},
		reducer: { auth: authReducer },
	});

	render(
		<Provider store={store}>
			<MemoryRouter>
				<ConsentGate accountDeletion={<div>{ACCOUNT_DELETION}</div>} />
			</MemoryRouter>
		</Provider>
	);

	return { acceptConsents, declineConsents };
};

const declineButton = (): HTMLElement =>
	screen.getByRole("button", { name: i18n.t("auth.consentGate.decline") });

describe("ConsentGate", () => {
	afterEach(() => {
		cleanup();
	});

	it("offers to decline beside the acceptance, before anything is declined", () => {
		setup();

		expect(screen.getByRole("heading", { name: i18n.t("auth.consentGate.title") })).toBeInTheDocument();
		expect(declineButton()).toBeInTheDocument();
		expect(screen.queryByText(ACCOUNT_DELETION)).not.toBeInTheDocument();
	});

	it("records a decline and leaves the account restricted, not locked out", async () => {
		const { declineConsents } = setup();

		await userEvent.setup().click(declineButton());

		expect(
			await screen.findByRole("heading", { name: i18n.t("auth.consentGate.restricted.title") })
		).toBeInTheDocument();
		expect(declineConsents).toHaveBeenCalledOnce();
		expect(screen.getByText(ACCOUNT_DELETION)).toBeInTheDocument();
		// FR-012a: export runs by email, so this line is the only way the app
		// tells a restricted account how to get its data.
		expect(screen.getByText(i18n.t("auth.consentGate.restricted.export"))).toBeInTheDocument();
		expect(
			screen.getByText(
				i18n.t("auth.consentGate.restricted.signedInAs", { email: USER.email, name: USER.name })
			)
		).toBeInTheDocument();
		expect(
			screen.queryByRole("button", { name: i18n.t("auth.consentGate.decline") })
		).not.toBeInTheDocument();
	});

	// FR-012b: the way back must not need support — the same affirmation that
	// answers the gate the first time accepts it from the restricted state.
	it("lets a declined account accept later", async () => {
		const { acceptConsents } = setup({ isDeclined: true });
		const interaction = userEvent.setup();

		await interaction.click(screen.getByRole("checkbox"));
		await interaction.click(screen.getByRole("button", { name: i18n.t("auth.consentGate.button") }));

		await waitFor(() => {
			expect(acceptConsents).toHaveBeenCalledOnce();
		});
	});

	it("stays on the question when the decline cannot be saved", async () => {
		const declineConsents = vi.fn(() => Promise.reject(new Error("network")));
		setup({ declineConsents });

		await userEvent.setup().click(declineButton());

		await waitFor(() => {
			expect(declineConsents).toHaveBeenCalledOnce();
		});
		expect(screen.getByRole("heading", { name: i18n.t("auth.consentGate.title") })).toBeInTheDocument();
		expect(screen.queryByText(ACCOUNT_DELETION)).not.toBeInTheDocument();
	});
});
