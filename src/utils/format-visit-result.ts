import { foundOptions, notFoundOptions, questionOptions, VisitOption } from '@/constants/visit-results'

const notFoundReasons = new Set(notFoundOptions.map((option) => option.value))

/**
 * Label for the result of the last visit to a map.
 *
 * Visits saved as "not found" before the reasons existed may still carry an old
 * `found_info` from a previous "found" visit, so for not found visits only the
 * known reasons are shown.
 */
export const formatVisitResult = (found?: boolean | null, foundInfo?: string | null): string => {
	if (found) return foundInfo ? `Encontrado - ${foundInfo}` : 'Encontrado'
	if (foundInfo && notFoundReasons.has(foundInfo)) return `Não encontrado - ${foundInfo}`
	return 'Não encontrado'
}

/** Option picked when the visit was finished, to show its icon. Falls back to the plain "yes" or "no" one. */
export const getVisitOption = (found?: boolean | null, foundInfo?: string | null): VisitOption => {
	const options = found ? foundOptions : notFoundOptions
	const fallback = questionOptions.find((option) => option.value === (found ? 'yes' : 'no'))!

	return options.find((option) => option.value === foundInfo) ?? fallback
}
