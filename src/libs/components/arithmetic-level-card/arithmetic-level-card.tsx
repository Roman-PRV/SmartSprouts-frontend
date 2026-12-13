import { ErrorKind } from "~/games/arithmetic/arithmetic";
import {
	Button,
	FallbackMessage,
	LimitReachedNotice,
	Link,
	Loader,
} from "~/libs/components/components";
import { AppRoute, DataStatus } from "~/libs/enums/enums";
import { configureString, getValidClassNames } from "~/libs/helpers/helpers";
import { useArithmeticGame, useCallback, useTranslation } from "~/libs/hooks/hooks";
import { type LevelCardProperties } from "~/libs/types/types";

import { ArithmeticBoard } from "./arithmetic-board/arithmetic-board";
import { ArithmeticResultPanel } from "./arithmetic-result-panel/arithmetic-result-panel";
import styles from "./styles.module.css";

const ArithmeticLevelCard: React.FC<LevelCardProperties> = ({ game, levelId }) => {
	const { t } = useTranslation();

	const {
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
	} = useArithmeticGame({ game, levelId });

	const levelsPath = configureString(AppRoute.GAME_CONTENT, { id: game.id });

	const handleSubmitClick = useCallback((): void => {
		void handleSubmit();
	}, [handleSubmit]);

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
				? t("games.arithmetic.error.notFound")
				: t("games.arithmetic.error.load");

		return <FallbackMessage message={message} />;
	}

	if (!level) {
		return <FallbackMessage message={t("games.arithmetic.error.notFound")} />;
	}

	const isCompleted = submitResult !== null;

	return (
		<div className={styles["level-card"]}>
			<h2 className={styles["level-card__title"]}>{level.title}</h2>

			{isCompleted ? (
				<ArithmeticResultPanel
					onPlayAgain={handleReset}
					operator={level.operator}
					result={submitResult}
				/>
			) : (
				<>
					<ArithmeticBoard board={board} operator={level.operator} />

					<div className={styles["level-card__primary"]}>
						<Button
							disabled={!board.allMatched}
							fullWidth
							isLoading={isSubmitting}
							onClick={handleSubmitClick}
							size="lg"
						>
							{t("games.actions.submit")}
						</Button>
					</div>

					{hasSubmitError && (
						<div className={styles["level-card__error"]} role="alert">
							{t("games.arithmetic.error.submit")}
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

						<Button
							className={styles["level-card__action"]}
							onClick={handleReset}
							variant="secondary"
						>
							{t("games.actions.reset")}
						</Button>
					</div>
				</>
			)}
		</div>
	);
};

export { ArithmeticLevelCard };
