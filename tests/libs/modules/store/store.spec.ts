import { describe, expect, it } from "vitest";

import { notifyConsentRequired } from "~/libs/modules/api/consent-required-handler";
import { store } from "~/libs/modules/store/store";

// The only place the HTTP layer's signals meet the store. No other spec runs
// this module, so a registration lost here would leave every other test green.
describe("store composition root", () => {
	it("raises the consent gate when the server asks for consent", () => {
		expect(store.instance.getState().auth.consentCurrent).toBe(true);

		notifyConsentRequired();

		expect(store.instance.getState().auth.consentCurrent).toBe(false);
	});
});
