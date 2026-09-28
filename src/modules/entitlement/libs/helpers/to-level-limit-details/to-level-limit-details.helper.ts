import { ServerErrorType } from "~/libs/enums/enums";
import { isThunkErrorPayload } from "~/libs/helpers/helpers";

import { LimitKind } from "../../enums/enums";
import { type LevelLimitDetails } from "../../types/types";

const isLimitKind = (value: unknown): value is LevelLimitDetails["limit_kind"] => {
	return value === LimitKind.STARTED || value === LimitKind.COMPLETED;
};

/**
 * Reads the shape a spent-allowance refusal carries, or `null` for any other
 * failure. The only place the refusal body is checked — the notice takes the
 * answer as a prop, so nothing downstream casts the transport's plain record.
 *
 * Takes `unknown` because the game hooks meet the error twice: from the store
 * as a normalized payload, and from a rejected `unwrap()` as an unknown throw.
 *
 * A half-filled body counts as no refusal at all: the notice names a limit and
 * a reset time, and it has nothing to say without both.
 */
const toLevelLimitDetails = (error: unknown): LevelLimitDetails | null => {
	if (!isThunkErrorPayload(error) || error.errorType !== ServerErrorType.LEVEL_LIMIT_REACHED) {
		return null;
	}

	const details = error.details;

	if (
		!details ||
		!isLimitKind(details["limit_kind"]) ||
		typeof details["resets_at"] !== "string" ||
		typeof details["purchasing_enabled"] !== "boolean"
	) {
		return null;
	}

	return {
		limit_kind: details["limit_kind"],
		purchasing_enabled: details["purchasing_enabled"],
		resets_at: details["resets_at"],
	};
};

export { toLevelLimitDetails };
