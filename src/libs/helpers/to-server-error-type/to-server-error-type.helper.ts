import { ServerErrorType } from "~/libs/enums/enums";
import { type ValueOf } from "~/libs/types/types";

const KNOWN_ERROR_TYPES = new Set<string>(Object.values(ServerErrorType));

/**
 * Narrows the server's `error_type` to the vocabulary the client knows. A cause
 * this build has never heard of degrades to `COMMON` instead of travelling on
 * as a string no component branches on.
 */
const toServerErrorType = (value: unknown): ValueOf<typeof ServerErrorType> => {
	return typeof value === "string" && KNOWN_ERROR_TYPES.has(value)
		? (value as ValueOf<typeof ServerErrorType>)
		: ServerErrorType.COMMON;
};

export { toServerErrorType };
