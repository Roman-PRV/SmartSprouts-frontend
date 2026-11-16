import { type ValueOf } from "~/libs/types/types";
import { TierKey } from "~/modules/entitlement/entitlement";

/**
 * Exhaustive on purpose. Building the key from `data.tier` instead would hide a
 * new tier until a player saw `billing.plan.tier.<key>` printed on the page —
 * i18next answers a missing key with the key itself.
 */
const TIER_LABEL_KEYS: Record<ValueOf<typeof TierKey>, string> = {
	[TierKey.FREE]: "billing.plan.tier.free",
	[TierKey.PLUS]: "billing.plan.tier.plus",
	[TierKey.PREMIUM]: "billing.plan.tier.premium",
	[TierKey.UNLIMITED]: "billing.plan.tier.unlimited",
};

export { TIER_LABEL_KEYS };
