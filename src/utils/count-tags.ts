import { MAP_TAGS } from '@/constants/content'
import { compact, countBy, sortBy } from 'lodash'

/** Tags of a group of maps and how many maps have each one, with "não visitar" first as it matters the most. */
export const countTags = (maps: { tag?: string | null }[]) => {
	const counts = countBy(compact(maps.map((map) => map.tag)))
	const tags = Object.entries(counts).map(([tag, count]) => ({ tag, count }))

	return sortBy(tags, ({ tag }) => (tag === MAP_TAGS.NO_VISIT ? 0 : 1))
}
