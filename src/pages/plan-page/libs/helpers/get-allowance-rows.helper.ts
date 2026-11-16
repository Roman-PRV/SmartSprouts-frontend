import { type TFunction } from "i18next";

import { type EntitlementLimits } from "~/modules/entitlement/entitlement";

type GetAllowanceRows = (arguments_: {
	limits: EntitlementLimits;
	remaining: EntitlementLimits;
	t: TFunction;
}) => { label: string; value: string }[];

/**
 * Turns the two daily counters into rows the page can render without deciding
 * anything itself. `null` is the unbounded case and gets words rather than a
 * number: an account with no ceiling reading "0 of 0 left" looks broken.
 *
 * Takes `t` the way `getAnalyticsItems` does, so every `billing` key stays in
 * one file instead of being split between the page and the row component.
 */
const getAllowanceRows: GetAllowanceRows = ({ limits, remaining, t }) => {
	const describe = (limit: null | number, left: null | number): string => {
		return limit === null || left === null
			? t("billing.plan.allowance.noLimit")
			: t("billing.plan.allowance.remaining", { limit, remaining: left });
	};

	return [
		{
			label: t("billing.plan.allowance.started"),
			value: describe(limits.started, remaining.started),
		},
		{
			label: t("billing.plan.allowance.completed"),
			value: describe(limits.completed, remaining.completed),
		},
	];
};

export { getAllowanceRows };
