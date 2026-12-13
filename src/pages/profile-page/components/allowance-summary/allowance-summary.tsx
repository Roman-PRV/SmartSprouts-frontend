import { ButtonLink } from "~/libs/components/components";
import { AppRoute } from "~/libs/enums/enums";
import { useTranslation } from "~/libs/hooks/hooks";
import { AllowanceList } from "~/modules/entitlement/entitlement";

import styles from "./styles.module.css";

type Properties = {
	rows: { label: string; value: string }[];
	tierLabel: string;
};

/**
 * What is left of today, beside the tier that decides it.
 *
 * The reset time is left out on purpose. It answers "when can I play again",
 * which belongs to the screen a player is sent to after being stopped — here it
 * would be a date with no question attached. The link leads to where it lives,
 * together with the rest of the plan.
 *
 * Presentational like `UserAnalytics`: the page both fetches the entitlement and
 * decides what to do when it is missing, so this component cannot be the reason
 * a profile renders differently.
 */
const AllowanceSummary: React.FC<Properties> = ({ rows, tierLabel }) => {
	const { t } = useTranslation();

	return (
		<div className={styles["card"]}>
			<div className={styles["card__header"]}>
				<h2 className={styles["card__title"]}>{t("billing.profile.title")}</h2>
				<p className={styles["card__tier"]}>{tierLabel}</p>
			</div>

			<AllowanceList rows={rows} />

			<ButtonLink size="sm" to={AppRoute.PLAN} variant="secondary">
				{t("billing.profile.seePlan")}
			</ButtonLink>
		</div>
	);
};

export { AllowanceSummary };
