import { FallbackMessage, Loader } from "~/libs/components/components";
import { formatLocalDateTime } from "~/libs/helpers/helpers";
import { useAppDispatch, useEffect, useTranslation } from "~/libs/hooks/hooks";
import { Language } from "~/libs/modules/localization/localization";
import { getEntitlement, useEntitlement } from "~/modules/entitlement/entitlement";

import { AllowanceRow } from "./components/components";
import { TIER_LABEL_KEYS } from "./libs/constants/constants";
import { getAllowanceRows } from "./libs/helpers/helpers";
import styles from "./styles.module.css";

const PlanPage: React.FC = () => {
	const { i18n, t } = useTranslation();
	const dispatch = useAppDispatch();
	const { data, isError, isLoading } = useEntitlement();

	// The shell fetches once at start-up and `useEntitlement` only reads, so a
	// page built on counters has to ask for its own copy or it shows the numbers
	// as they stood when the session began.
	useEffect(() => {
		void dispatch(getEntitlement());
	}, [dispatch]);

	// The slice keeps the last snapshot through a refresh on purpose, so the
	// full-page loader belongs to the first load alone — once there are numbers
	// to show, blanking them out is worse than showing them a moment stale.
	if (isLoading && !data) {
		return <Loader variant="page" />;
	}

	if (isError || !data) {
		return <FallbackMessage message={t("billing.plan.error")} />;
	}

	// A reset time is only an answer to "when can I play again". An account with
	// no ceiling is never waiting for it, so it would read as an arbitrary date.
	const hasAnyLimit = data.limits.started !== null || data.limits.completed !== null;
	const allowanceRows = getAllowanceRows({ limits: data.limits, remaining: data.remaining, t });

	return (
		<div className={styles["page-container"]}>
			<h1 className={styles["page-title"]}>{t("billing.plan.title")}</h1>

			<div className={styles["card"]}>
				<p className={styles["card__tier"]}>{t(TIER_LABEL_KEYS[data.tier])}</p>

				{allowanceRows.map((row) => (
					<AllowanceRow key={row.label} label={row.label} value={row.value} />
				))}

				{hasAnyLimit && (
					<p className={styles["card__resets"]}>
						{t("billing.plan.resets", {
							time: formatLocalDateTime(data.resets_at, i18n.resolvedLanguage ?? Language.EN),
						})}
					</p>
				)}
			</div>
		</div>
	);
};

export { PlanPage };
