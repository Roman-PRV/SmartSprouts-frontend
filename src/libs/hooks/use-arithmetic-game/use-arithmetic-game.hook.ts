import { useCallback, useEffect, useState } from "react";

import {
	type ArithmeticAttemptResponseDto,
	actions as arithmeticGameActions,
	type ArithmeticLevelDto,
	ErrorKind,
} from "~/games/arithmetic/arithmetic";
import { type DataStatus } from "~/libs/enums/enums";
import { useAppDispatch } from "~/libs/hooks/use-app-dispatch/use-app-dispatch.hook";
import { useAppSelector } from "~/libs/hooks/use-app-selector/use-app-selector.hook";
import {
	useCardBoard,
	type UseCardBoardReturn,
} from "~/libs/hooks/use-card-board/use-card-board.hook";
import { useLanguageSync } from "~/libs/hooks/use-language-sync/use-language-sync.hook";
import { HTTPCode } from "~/libs/modules/http/http";
import { type GameDescriptionDto, type ValueOf } from "~/libs/types/types";
import {
	type LevelLimitDetails,
	submitWithReopen,
	toLevelLimitDetails,
} from "~/modules/entitlement/entitlement";

const EMPTY_EQUATIONS: ArithmeticLevelDto["equations"] = [];

type UseArithmeticGameProperties = {
	game: GameDescriptionDto;
	levelId: number;
};

type UseArithmeticGameReturn = {
	board: UseCardBoardReturn;
	errorKind: null | ValueOf<typeof ErrorKind>;
	handleReset: () => void;
	handleSubmit: () => Promise<void>;
	hasSubmitError: boolean;
	isSubmitting: boolean;
	level: ArithmeticLevelDto | null;
	limitDetails: LevelLimitDetails | null;
	status: ValueOf<typeof DataStatus>;
	submitResult: ArithmeticAttemptResponseDto | null;
};

/**
 * Generic player controller for the whole arithmetic game family. Reads the
 * level from the shared slice, composes the operation-agnostic drag board, and
 * keeps the submit result locally (mirrors useTrueFalseGame). The concrete game
 * is chosen purely by `game`/`levelId`, so multiplication and addition reuse it.
 */
const useArithmeticGame = ({
	game,
	levelId,
}: UseArithmeticGameProperties): UseArithmeticGameReturn => {
	const dispatch = useAppDispatch();

	const level = useAppSelector((state) => state.arithmeticLevels.currentLevel);
	const status = useAppSelector((state) => state.arithmeticLevels.currentStatus);
	const error = useAppSelector((state) => state.arithmeticLevels.error);

	const board = useCardBoard(level?.equations ?? EMPTY_EQUATIONS);

	const [submitResult, setSubmitResult] = useState<ArithmeticAttemptResponseDto | null>(null);
	const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
	const [hasSubmitError, setHasSubmitError] = useState<boolean>(false);
	const [submitLimitDetails, setSubmitLimitDetails] = useState<LevelLimitDetails | null>(null);

	const handleSubmit = useCallback(async (): Promise<void> => {
		if (!board.allMatched || isSubmitting || submitResult !== null) {
			return;
		}

		setIsSubmitting(true);
		setHasSubmitError(false);
		setSubmitLimitDetails(null);

		// Built once, so the retry after a reopen sends the same answers rather
		// than whatever the board happens to hold a moment later.
		const payload = { answers: board.buildAnswers() };

		const { limitDetails, result } = await submitWithReopen({
			reopen: () =>
				dispatch(
					arithmeticGameActions.recordLevelOpen({ gameId: game.id, levelId: String(levelId) })
				).unwrap(),
			submit: () =>
				dispatch(
					arithmeticGameActions.submitAttempt({
						gameId: game.id,
						levelId: String(levelId),
						payload,
					})
				).unwrap(),
		});

		setSubmitResult(result);
		setSubmitLimitDetails(limitDetails);
		setHasSubmitError(result === null && limitDetails === null);
		setIsSubmitting(false);
	}, [board, isSubmitting, submitResult, dispatch, game.id, levelId]);

	const handleReset = useCallback((): void => {
		board.reset();
		setSubmitResult(null);
		setHasSubmitError(false);
		setSubmitLimitDetails(null);
	}, [board]);

	useLanguageSync(
		useCallback(() => {
			void dispatch(
				arithmeticGameActions.getLevelById({ gameId: game.id, levelId: String(levelId) })
			);
		}, [dispatch, game.id, levelId])
	);

	useEffect(() => {
		void dispatch(
			arithmeticGameActions.getLevelById({ gameId: game.id, levelId: String(levelId) })
		);

		return (): void => {
			dispatch(arithmeticGameActions.clearCurrentLevel());
		};
	}, [dispatch, game.id, levelId]);

	// A spent allowance is not a load failure and has its own surface, so it is
	// kept away from the error kinds, whose only job is picking a fallback message.
	const limitDetails = submitLimitDetails ?? toLevelLimitDetails(error);

	let errorKind: null | ValueOf<typeof ErrorKind> = null;

	if (error && !limitDetails) {
		errorKind = error.status === HTTPCode.NOT_FOUND ? ErrorKind.NOT_FOUND : ErrorKind.GENERIC;
	}

	return {
		board,
		errorKind,
		handleReset,
		handleSubmit,
		hasSubmitError,
		isSubmitting,
		level,
		limitDetails,
		status,
		submitResult,
	};
};

export { useArithmeticGame };
