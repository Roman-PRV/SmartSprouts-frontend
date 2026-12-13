import { config } from "~/libs/modules/config/config";
import { http } from "~/libs/modules/http/http";
import { storage } from "~/libs/modules/storage/storage";

import { EntitlementApi } from "./entitlement.api";

const entitlementApi = new EntitlementApi({
	baseUrl: config.ENV.API.ORIGIN_URL,
	http,
	storage,
});

export { entitlementApi };
export { AllowanceList } from "./components/components";
export { useEntitlement, useEntitlementFetch } from "./hooks/hooks";
export { TIER_LABEL_KEYS } from "./libs/constants/constants";
export { LimitKind, TierKey } from "./libs/enums/enums";
export { getAllowanceRows, submitWithReopen, toLevelLimitDetails } from "./libs/helpers/helpers";
export { type EntitlementLimits, type LevelLimitDetails } from "./libs/types/types";
export { getEntitlement } from "./slices/actions";
export { reducer } from "./slices/entitlement.slice";
