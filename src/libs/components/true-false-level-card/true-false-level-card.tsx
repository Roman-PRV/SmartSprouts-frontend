import { ErrorKind } from "~/games/true-false-game/libs/enums/enums";
import {
	AudioPlayButton,
	Button,
	FallbackImage,
	FallbackMessage,
	LimitReachedNotice,
	Link,
	Loader,
} from "~/libs/components/components";
import { AppRoute, DataStatus, GameKey } from "~/libs/enums/enums";
import { configureString, getValidClassNames } from "~/libs/helpers/helpers";
import { useCallback, useMemo, useTranslation, useTrueFalseGame } from "~/libs/hooks/hooks";
import { type LevelCardProperties } from "~/libs/types/types";

import styles from "./styles.module.css";
import { TrueFalseStatement } from "./true-false-statement/true-false-statement";

const TrueFalseLevelCard: React.FC<LevelCardProperties> = ({ game, levelId }) => {
	const { t } = useTranslation();

	const {
		allAnswered,
		answers,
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
	} = useTrueFalseGame({ game, levelId });

	const levelsPath = configureString(AppRoute.GAME_CONTENT, { id: game.id });

	const handleSubmitClick = useCallback((): void => {
		void handleSubmit();
	}, [handleSubmit]);

	const resultsMap = useMemo(() => {
		if (!results) {
			return null;
		}

		const map: Record<number, (typeof results)[number]> = {};

		for (const result of results) {
			map[result.statement_id] = result;
		}

		return map;
	}, [results]);

	if (status === DataStatus.PENDING || status === DataStatus.IDLE) {
		return <Loader variant="overlay" />;
	}

	// Checked before the error kinds: a spent allowance arrives as a rejection
	// like any other, but it is the one the player can act on.
	if (limitDetails) {
		return <LimitReachedNotice backTo={levelsPath} details={limitDetails} />;
	}

	if (status === DataStatus.REJECTED) {
		const message =
			errorKind === ErrorKind.NOT_FOUND
				? t("games.trueFalse.error.notFound")
				: t("games.trueFalse.error.load");

		return <FallbackMessage message={message} />;
	}

	if (!level) {
		return <FallbackMessage message={t("games.trueFalse.error.notFound")} />;
	}

	const isTextMode = game.key === GameKey.TRUE_FALSE_TEXT;
	const cardModifierClass = isTextMode ? styles["level-card--text-mode"] : "";
	const imageModifierClass = isTextMode ? styles["level-card__image--small"] : "";

	const isLevelCompleted = results !== null;

	return (
		<div className={getValidClassNames(styles["level-card"], cardModifierClass)}>
			<div className={styles["level-card__title-container"]}>
				<h2 className={styles["level-card__title"]}>{level.title}</h2>
				<AudioPlayButton url={level.title_audio_url} />
			</div>

			{level.image_url && (
				<FallbackImage
					alt={level.title}
					className={getValidClassNames(styles["level-card__image"], imageModifierClass)}
					src={level.image_url}
				/>
			)}

			{level.text && (
				<div className={styles["level-card__text-container"]}>
					<p className={styles["level-card__text"]}>{level.text}</p>
					<AudioPlayButton url={level.text_audio_url} />
				</div>
			)}

			<div className={styles["level-card__statements"]}>
				{level.statements.map((s) => {
					const selected = answers[s.id];
					const result = resultsMap?.[s.id];

					return (
						<TrueFalseStatement
							disabled={isLevelCompleted}
							key={s.id}
							onSelect={handleSelect}
							result={result}
							selected={selected}
							statement={s}
						/>
					);
				})}
			</div>

			<Button
				disabled={!allAnswered || isLevelCompleted}
				fullWidth
				isLoading={isSubmitting}
				onClick={handleSubmitClick}
				size="lg"
			>
				{t("games.actions.submit")}
			</Button>

			{hasSubmitError && (
				<div className={styles["level-card__error"]} role="alert">
					{t("games.trueFalse.error.check")}
				</div>
			)}

			<div className={styles["level-card__actions"]}>
				<Link
					className={getValidClassNames(
						styles["level-card__action"],
						styles["level-card__back-link"]
					)}
					to={levelsPath}
				>
					{t("games.actions.back")}
				</Link>

				<Button className={styles["level-card__action"]} onClick={handleReset} variant="secondary">
					{t("games.actions.reset")}
				</Button>
			</div>
		</div>
	);
};

export { TrueFalseLevelCard };
