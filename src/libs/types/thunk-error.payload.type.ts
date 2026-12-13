import { type ServerErrorType } from "../enums/enums";
import { type ValueOf } from "./value-of.type";

type ThunkErrorPayload = {
	/** Whatever the refusal carries beyond its message — shaped by `errorType`. */
	details?: Record<string, unknown> | undefined;
	errors?: Record<string, string[]> | undefined;
	errorType?: undefined | ValueOf<typeof ServerErrorType>;
	message: string;
	/** True only for an authenticated request rejected with 401 (session expired). */
	sessionExpired?: boolean | undefined;
	status?: number | undefined;
};

export { type ThunkErrorPayload };
