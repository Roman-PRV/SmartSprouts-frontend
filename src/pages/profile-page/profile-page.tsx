import { FallbackMessage, Loader } from "~/libs/components/components";
import { useAppSelector, useProfileFetch, useTranslation } from "~/libs/hooks/hooks";
import {
	getAllowanceRows,
	TIER_LABEL_KEYS,
	useEntitlementFetch,
} from "~/modules/entitlement/entitlement";
import { DeleteAccountSection } from "~/modules/profile/components/components";

import {
	AllowanceSummary,
	ChangePasswordForm,
	UserAnalytics,
	UserProfileCard,
} from "./components/components";
import { getAnalyticsItems } from "./libs/helpers/helpers";
import styles from "./styles.module.css";

const ProfilePage: React.FC = () => {
	const { t } = useTranslation();
	const { data: profile, error, isError, isLoading } = useProfileFetch();
	const { data: entitlement } = useEntitlementFetch();
	const hasPassword = useAppSelector((state) => Boolean(state.auth.user?.has_password));

	if (isLoading) {
		return <Loader variant="page" />;
	}

	const analyticsItems = profile ? getAnalyticsItems({ stats: profile.stats, t }) : [];

	return (
		<div className={styles["page-container"]}>
			{isError || !profile ? (
				<FallbackMessage message={error || t("profile.error")} />
			) : (
				<>
					<h1 className={styles["page-title"]}>{t("profile.title")}</h1>
					<UserProfileCard user={profile} />
					<UserAnalytics items={analyticsItems} />

					{/* Absent rather than broken: changing a password and deleting an
					    account are why this page exists, and neither needs an allowance.
					    A failed entitlement hides one card instead of the whole screen. */}
					{entitlement && (
						<AllowanceSummary
							rows={getAllowanceRows({
								limits: entitlement.limits,
								remaining: entitlement.remaining,
								t,
							})}
							tierLabel={t(TIER_LABEL_KEYS[entitlement.tier])}
						/>
					)}

					{hasPassword && <ChangePasswordForm />}
					<DeleteAccountSection />
				</>
			)}
		</div>
	);
};

export { ProfilePage };
