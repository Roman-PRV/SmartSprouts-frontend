import { Button } from "~/libs/components/components";
import { toastError } from "~/libs/helpers/helpers";
import {
	useAppDispatch,
	useAppSelector,
	useCallback,
	useEffect,
	useRef,
	useState,
	useTranslation,
} from "~/libs/hooks/hooks";
import { declineConsents } from "~/modules/auth/auth";

import { ConsentAcceptForm } from "./consent-accept-form";
import styles from "./styles.module.css";

type Properties = {
	/**
	 * Shown only once the account has declined: deleting it must not depend on
	 * accepting anything (FR-012a). Passed in rather than imported because the
	 * section lives in the profile module, which imports this one.
	 */
	accountDeletion: React.ReactNode;
};

/**
 * Blocks the protected app area for an authenticated user whose consent is not
 * current: Google signups (no consent captured at creation), legacy accounts,
 * and re-consent after a legal-document version bump. Rendered in place of the
 * protected route content — the public landing and the legal pages stay
 * reachable, since the affirmation links open Terms/Privacy in a new tab.
 *
 * Answering "no" leaves the account restricted rather than locked out: play
 * stays blocked, while the account can still be deleted, its data requested,
 * and the documents accepted later without losing anything.
 */
const ConsentGate: React.FC<Properties> = ({ accountDeletion }) => {
	const { t } = useTranslation();
	const dispatch = useAppDispatch();
	const headingReference = useRef<HTMLHeadingElement>(null);
	const isDeclined = useAppSelector(({ auth }) => auth.consentDeclined);
	const user = useAppSelector(({ auth }) => auth.user);
	const [isDeclining, setIsDeclining] = useState<boolean>(false);

	// Focus the heading when the gate replaces the content behind it, and again
	// when a decline swaps in the restricted heading (a11y).
	useEffect(() => {
		headingReference.current?.focus();
	}, [isDeclined]);

	const handleDecline = useCallback((): void => {
		const decline = async (): Promise<void> => {
			setIsDeclining(true);

			try {
				await dispatch(declineConsents()).unwrap();
			} catch (error) {
				toastError(error, t("auth.consentGate.declineError"));
			} finally {
				setIsDeclining(false);
			}
		};

		void decline();
	}, [dispatch, t]);

	return (
		<div className={styles["gate"]}>
			<div className={styles["gate__card"]}>
				<h1 className={styles["gate__title"]} ref={headingReference} tabIndex={-1}>
					{t(isDeclined ? "auth.consentGate.restricted.title" : "auth.consentGate.title")}
				</h1>

				{isDeclined ? (
					<>
						<p className={styles["gate__description"]}>
							{t("auth.consentGate.restricted.description")}
						</p>
						{user && (
							<p className={styles["gate__description"]}>
								{t("auth.consentGate.restricted.signedInAs", {
									email: user.email,
									name: user.name,
								})}
							</p>
						)}
						<p className={styles["gate__description"]}>
							{t("auth.consentGate.restricted.export")}
						</p>
					</>
				) : (
					<p className={styles["gate__description"]}>{t("auth.consentGate.description")}</p>
				)}

				<ConsentAcceptForm />

				{!isDeclined && (
					<Button
						fullWidth
						isLoading={isDeclining}
						onClick={handleDecline}
						size="lg"
						type="button"
						variant="ghost"
					>
						{t("auth.consentGate.decline")}
					</Button>
				)}
			</div>

			{isDeclined && accountDeletion}
		</div>
	);
};

export { ConsentGate };
