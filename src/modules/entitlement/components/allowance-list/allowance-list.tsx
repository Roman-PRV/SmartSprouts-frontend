import styles from "./styles.module.css";

type Properties = {
	rows: { label: string; value: string }[];
};

/**
 * The daily counters, already worded by `getAllowanceRows`.
 *
 * A definition list rather than a stack of plain rows: this is the same
 * label-and-value shape the profile page already publishes through
 * `UserAnalytics`, and the two now meet on one screen. A screen reader steps
 * from pair to pair in a `<dl>`; through a run of `<span>`s it reads a flat
 * sequence of words and leaves the listener to work out what belongs together.
 *
 * It owns the list rather than one row, so the separators can be stated as a
 * rule about the gaps between items. A row drawing its own bottom edge has no
 * way to know it is the last one, and asking `:last-child` from inside a row
 * would not answer that either — on the plan page the reset time follows the
 * counters, so the final row is not the final child of anything.
 */
const AllowanceList: React.FC<Properties> = ({ rows }) => (
	<dl className={styles["allowance"]}>
		{rows.map(({ label, value }) => (
			<div className={styles["allowance__item"]} key={label}>
				<dt className={styles["allowance__label"]}>{label}</dt>
				<dd className={styles["allowance__value"]}>{value}</dd>
			</div>
		))}
	</dl>
);

export { AllowanceList };
