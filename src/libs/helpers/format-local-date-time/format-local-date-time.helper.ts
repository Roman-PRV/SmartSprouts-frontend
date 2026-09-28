/**
 * Renders a UTC instant in the viewer's own time zone.
 *
 * The backend sends every boundary in UTC. A player west of it sees the daily
 * reset land in the evening, so an unconverted time reads as arbitrary — and
 * the date has to come along, because in those zones the reset belongs to the
 * day before the one UTC calls it.
 */
const formatLocalDateTime = (isoUtc: string, locale: string): string => {
	return new Intl.DateTimeFormat(locale, {
		dateStyle: "short",
		timeStyle: "short",
	}).format(new Date(isoUtc));
};

export { formatLocalDateTime };
