import { ServerErrorType } from "~/libs/enums/enums";
import { isThunkErrorPayload } from "~/libs/helpers/helpers";

import { type LevelLimitDetails } from "../../types/types";
import { toLevelLimitDetails } from "../to-level-limit-details/to-level-limit-details.helper";

type Submission<T> = {
	limitDetails: LevelLimitDetails | null;
	result: null | T;
};

type SubmissionSteps<T> = {
	reopen: () => Promise<unknown>;
	submit: () => Promise<T>;
};

const isStaleTabRefusal = (error: unknown): boolean => {
	return isThunkErrorPayload(error) && error.errorType === ServerErrorType.LEVEL_NOT_OPENED_TODAY;
};

/**
 * Opens the level again and sends the same attempt once more. Whatever the
 * second try is refused with is the player's answer — the reopen itself passes
 * the start gate, and that gate can be the thing that has run out.
 */
const retryAfterReopen = async <T>({ reopen, submit }: SubmissionSteps<T>): Promise<Submission<T>> => {
	try {
		await reopen();

		return { limitDetails: null, result: await submit() };
	} catch (error) {
		return { limitDetails: toLevelLimitDetails(error), result: null };
	}
};

/**
 * Sends an attempt, absorbing the one refusal the player did nothing to earn.
 *
 * A tab left open overnight loses the day's recorded open, so the server turns
 * the submission down on a missing precondition. Nothing was counted and
 * nothing was scored, so the level is opened again and the same answers go out
 * once more with nothing shown to the child — the answers never left the
 * client, so nothing is re-solved. Once only: a second refusal is real.
 *
 * A spent allowance is the opposite and is reported rather than retried.
 * Both fields null means the attempt simply failed.
 *
 * Never throws: every outcome the caller can act on is in the answer.
 */
const submitWithReopen = async <T>({ reopen, submit }: SubmissionSteps<T>): Promise<Submission<T>> => {
	try {
		return { limitDetails: null, result: await submit() };
	} catch (error) {
		if (isStaleTabRefusal(error)) {
			return await retryAfterReopen({ reopen, submit });
		}

		return { limitDetails: toLevelLimitDetails(error), result: null };
	}
};

export { submitWithReopen };
