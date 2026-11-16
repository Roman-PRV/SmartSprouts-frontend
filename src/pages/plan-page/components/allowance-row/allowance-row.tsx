import styles from "./styles.module.css";

type Properties = {
	label: string;
	value: string;
};

/** One daily counter, already worded by `getAllowanceRows`. */
const AllowanceRow: React.FC<Properties> = ({ label, value }) => (
	<div className={styles["allowance"]}>
		<span className={styles["allowance__label"]}>{label}</span>
		<span className={styles["allowance__value"]}>{value}</span>
	</div>
);

export { AllowanceRow };
