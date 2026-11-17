import { ButtonLink } from "~/libs/components/components";
import { AppRoute } from "~/libs/enums/enums";
import { formatLocalDateTime } from "~/libs/helpers/helpers";
import { useTranslation } from "~/libs/hooks/hooks";
import { Language } from "~/libs/modules/localization/localization";
import { type LevelLimitDetails, LimitKind } from "~/modules/entitlement/entitlement";

import styles from "./styles.module.css";

type Properties = {
	backTo: string;
	details: LevelLimitDetails;
};

/**
 * What a player sees when the day's allowance is spent.
 *
 * The two counters get their own wording: an account stopped at the start
 * limit while completions remain would otherwise read a message contradicting
 * the numbers on its own profile.
 *
 * Announced politely rather than as an alert — a spent allowance is the
 * product working as designed, not a fault, and the child has usually just
 * finished playing when it appears.
 *
 * It replaces the whole card, so it carries the way out itself: without the
 * link the only exit from a refused submission is the browser's back button.
 * That link stays outside the announced region, which some screen readers
 * copy into a buffer where the copy can no longer be followed.
 *
 * The way to lift the limit appears only while the server says purchases are
 * open. With them closed the notice explains the limit and stops there: an
 * offer the player cannot accept is worse than no offer at all. The flag is
 * the server's, so the two states need no release of their own.
 */
const LimitReachedNotice: React.FC<Properties> = ({ backTo, details }) => {
	const { i18n, t } = useTranslation();

	const message =
		details.limit_kind === LimitKind.STARTED
			? t("billing.limitReached.started")
			: t("billing.limitReached.completed");

	return (
		<div className={styles["notice"]}>
			<div className={styles["notice__body"]} role="status">
				<h2 className={styles["notice__title"]}>{t("billing.limitReached.title")}</h2>
				<p className={styles["notice__message"]}>{message}</p>
				<p className={styles["notice__reset"]}>
					{t("billing.limitReached.resets", {
						// The resolved language, never the detected one: detection answers with
						// whatever the browser, the query string or storage holds, and a tag
						// Intl cannot parse would throw here instead of formatting.
						time: formatLocalDateTime(details.resets_at, i18n.resolvedLanguage ?? Language.EN),
					})}
				</p>
			</div>

			<div className={styles["notice__actions"]}>
				{details.purchasing_enabled && (
					<ButtonLink to={AppRoute.PLAN}>{t("billing.limitReached.seePlans")}</ButtonLink>
				)}

				<ButtonLink to={backTo} variant="secondary">
					{t("games.actions.back")}
				</ButtonLink>
			</div>
		</div>
	);
};

export { LimitReachedNotice };
