import { useCallback, useEffect, useState } from "react";

import { actions as trueFalseGameActions } from "~/games/true-false-game/api/true-false-game";
import { ErrorKind } from "~/games/true-false-game/libs/enums/enums";
import {
	type TrueFalseGameLevelDto,
	type TrueFalseGameResultDto,
} from "~/games/true-false-game/libs/types/types";
import { EMPTY_ARRAY_LENGTH } from "~/libs/constants/constants";
import { type DataStatus } from "~/libs/enums/enums";
import { useAppDispatch } from "~/libs/hooks/use-app-dispatch/use-app-dispatch.hook";
import { useAppSelector } from "~/libs/hooks/use-app-selector/use-app-selector.hook";
import { useLanguageSync } from "~/libs/hooks/use-language-sync/use-language-sync.hook";
import { HTTPCode } from "~/libs/modules/http/http";
import { type GameDescriptionDto, type ThunkErrorPayload, type ValueOf } from "~/libs/types/types";
import {
	type LevelLimitDetails,
	toLevelLimitDetails,
} from "~/modules/entitlement/entitlement";

type UseTrueFalseGameProperties = {
	game: GameDescriptionDto;
	levelId: number;
};

type UseTrueFalseGameReturn = {
	allAnswered: boolean;
	answers: Record<number, boolean>;
	error: null | ThunkErrorPayload;
	errorKind: null | ValueOf<typeof ErrorKind>;
	handleReset: () => void;
	handleSelect: (statementId: number, value: boolean) => void;
	handleSubmit: () => Promise<void>;
	hasSubmitError: boolean;
	isSubmitting: boolean;
	level: null | TrueFalseGameLevelDto;
	limitDetails: LevelLimitDetails | null;
	results: null | TrueFalseGameResultDto[];
	status: ValueOf<typeof DataStatus>;
};

const useTrueFalseGame = ({
	game,
	levelId,
}: UseTrueFalseGameProperties): UseTrueFalseGameReturn => {
	const storageKey = `tf-${game.id}-${String(levelId)}`;
	const dispatch = useAppDispatch();

	const level = useAppSelector((state) => state.trueFalseLevels.currentLevel);
	const status = useAppSelector((state) => state.trueFalseLevels.currentStatus);
	const error = useAppSelector((state) => state.trueFalseLevels.error);

	const [answers, setAnswers] = useState<Record<number, boolean>>({});
	const [results, setResults] = useState<null | TrueFalseGameResultDto[]>(null);
	const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
	const [hasSubmitError, setHasSubmitError] = useState<boolean>(false);

	const handleSubmit = useCallback(async (): Promise<void> => {
		if (!level || isSubmitting || results !== null) {
			return;
		}

		setIsSubmitting(true);
		setHasSubmitError(false);

		try {
			const answersArray = Object.entries(answers).map(([statementId, answer]) => ({
				answer,
				statement_id: Number(statementId),
			}));

			const result = await dispatch(
				trueFalseGameActions.submitAttempt({
					gameId: game.id,
					levelId: String(levelId),
					payload: {
						answers: answersArray,
						level_id: level.id,
					},
				})
			).unwrap();

			setResults(result.results);
		} catch {
			setHasSubmitError(true);
		} finally {
			setIsSubmitting(false);
		}
	}, [level, isSubmitting, results, answers, dispatch, game.id, levelId]);

	const handleReset = useCallback((): void => {
		setAnswers({});
		setResults(null);
		setHasSubmitError(false);
		localStorage.removeItem(storageKey);
	}, [storageKey]);

	const handleSelect = useCallback(
		(statementId: number, value: boolean): void => {
			if (results !== null) {
				return;
			}

			setAnswers((previous) => ({
				...previous,
				[statementId]: value,
			}));
		},
		[results]
	);

	useLanguageSync(
		useCallback(() => {
			void dispatch(
				trueFalseGameActions.getLevelById({ gameId: game.id, levelId: String(levelId) })
			);
		}, [dispatch, game.id, levelId])
	);

	useEffect(() => {
		void dispatch(trueFalseGameActions.getLevelById({ gameId: game.id, levelId: String(levelId) }));

		return (): void => {
			dispatch(trueFalseGameActions.clearCurrentLevel());
		};
	}, [dispatch, game.id, levelId]);

	useEffect(() => {
		const saved = localStorage.getItem(storageKey);

		if (saved) {
			try {
				const parsed = JSON.parse(saved) as Record<number, boolean>;
				setAnswers(parsed);
			} catch {
				// Invalid JSON, ignore
			}
		}
	}, [storageKey]);

	useEffect(() => {
		if (Object.keys(answers).length > EMPTY_ARRAY_LENGTH || results !== null) {
			localStorage.setItem(storageKey, JSON.stringify(answers));
		}
	}, [answers, storageKey, results]);

	const allAnswered: boolean =
		Boolean(level) &&
		(level?.statements.length ?? EMPTY_ARRAY_LENGTH) > EMPTY_ARRAY_LENGTH &&
		level?.statements.every((s) => s.id in answers) === true;

	// A spent allowance is not a load failure and has its own surface, so it is
	// kept away from the error kinds, whose only job is picking a fallback message.
	const limitDetails = toLevelLimitDetails(error);

	let errorKind: null | ValueOf<typeof ErrorKind> = null;

	if (error && !limitDetails) {
		errorKind = error.status === HTTPCode.NOT_FOUND ? ErrorKind.NOT_FOUND : ErrorKind.GENERIC;
	}

	return {
		allAnswered,
		answers,
		error,
		errorKind,
		handleReset,
		handleSelect,
		handleSubmit,
		hasSubmitError,
		isSubmitting,
		level,
		limitDetails,
		results,
		status,
	};
};

export { useTrueFalseGame };
