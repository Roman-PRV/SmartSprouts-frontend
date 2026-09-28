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
/** @planned FE-15 renders the allowance indicator on top of this. */
export { useEntitlement } from "./hooks/hooks";
export { LimitKind } from "./libs/enums/enums";
export { submitWithReopen, toLevelLimitDetails } from "./libs/helpers/helpers";
export { type LevelLimitDetails } from "./libs/types/types";
export { getEntitlement } from "./slices/actions";
export { reducer } from "./slices/entitlement.slice";
