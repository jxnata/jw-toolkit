import { MAP_TAGS, STATUS_NAME } from '@/constants/content'
import { getBadgeColor } from '@/utils/get-badge-color'
import { Ban, BookOpen, LayoutGrid, LockOpen, LucideIcon, Minus, Truck, UserRound } from 'lucide-react-native'

export type StatusStyle = { icon: LucideIcon; color: string }
export type StatusOption = StatusStyle & { label: string; value: string }

// Many users are deaf and do not read Portuguese: each status needs its own icon, the same one in badges, filters and forms
export const ASSIGNED_STYLE: StatusStyle = { icon: UserRound, color: 'bg-primary-700' }
export const FREE_STYLE: StatusStyle = { icon: LockOpen, color: 'bg-success-600' }

export const TAG_STYLES: Record<string, StatusStyle> = {
	[MAP_TAGS.STUDENT]: { icon: BookOpen, color: getBadgeColor(MAP_TAGS.STUDENT) },
	[MAP_TAGS.MOVED]: { icon: Truck, color: getBadgeColor(MAP_TAGS.MOVED) },
	[MAP_TAGS.NO_VISIT]: { icon: Ban, color: getBadgeColor(MAP_TAGS.NO_VISIT) },
}

const tagOption = (tag: keyof typeof STATUS_NAME, value: string = tag): StatusOption => ({
	label: STATUS_NAME[tag],
	value,
	...TAG_STYLES[tag],
})

/** Tags of a map, in the map form. */
export const TAG_OPTIONS: StatusOption[] = [
	{ label: 'Nenhum', value: '', icon: Minus, color: 'bg-stone-500' },
	tagOption(MAP_TAGS.STUDENT),
	tagOption(MAP_TAGS.MOVED),
	tagOption(MAP_TAGS.NO_VISIT),
]

/** Filter of the phones list. */
export const PHONE_FILTERS: StatusOption[] = [
	{ label: 'Todos', value: '', icon: LayoutGrid, color: 'bg-stone-500' },
	{ label: 'Designados', value: 'assigned', ...ASSIGNED_STYLE },
	{ label: 'Livres', value: 'unassigned', ...FREE_STYLE },
]

/** Filter of the maps list. */
export const MAP_FILTERS: StatusOption[] = [
	...PHONE_FILTERS,
	tagOption(MAP_TAGS.NO_VISIT, 'no-visit'),
	tagOption(MAP_TAGS.STUDENT, 'student'),
]
