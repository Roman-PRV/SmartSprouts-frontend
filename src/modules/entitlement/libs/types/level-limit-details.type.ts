import { type ValueOf } from "~/libs/types/types";

import { type LimitKind } from "../enums/enums";

/**
 * The `details` a `LEVEL_LIMIT_REACHED` refusal carries.
 */
type LevelLimitDetails = {
	limit_kind: ValueOf<typeof LimitKind>;
	purchasing_enabled: boolean;
	/** UTC, ISO 8601. */
	resets_at: string;
};

export { type LevelLimitDetails };
