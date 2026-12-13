import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "~/libs/components/components";
import { toastError } from "~/libs/helpers/helpers";
import { useAppDispatch, useForm, useTranslation } from "~/libs/hooks/hooks";
import {
	acceptConsents,
	type ConsentGateFormValues,
	consentGateSchema,
} from "~/modules/auth/auth";

import { ConsentCheckbox } from "../consent-checkbox/consent-checkbox";
import styles from "./styles.module.css";

/**
 * The affirmation and its submit. Both gate states end in it: answering for the
 * first time, and accepting later from the restricted state (FR-012b).
 */
const ConsentAcceptForm: React.FC = () => {
	const { t } = useTranslation();
	const dispatch = useAppDispatch();

	const {
		formState: { errors, isSubmitting },
		handleSubmit,
		register,
	} = useForm<ConsentGateFormValues>({
		defaultValues: { accepted_terms: false },
		resolver: zodResolver(consentGateSchema),
	});

	const handleFormSubmit = async (): Promise<void> => {
		try {
			await dispatch(acceptConsents()).unwrap();
		} catch (error) {
			toastError(error, t("auth.consentGate.error"));
		}
	};

	return (
		<form className={styles["gate__form"]} noValidate onSubmit={handleSubmit(handleFormSubmit)}>
			<ConsentCheckbox
				error={errors.accepted_terms?.message && t(errors.accepted_terms.message)}
				registration={register("accepted_terms")}
			/>

			<Button fullWidth isLoading={isSubmitting} size="lg" type="submit" variant="primary">
				{t("auth.consentGate.button")}
			</Button>
		</form>
	);
};

export { ConsentAcceptForm };
