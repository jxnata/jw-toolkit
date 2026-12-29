import Text from '@/components/text'
import { MAP_STATUS_LABELS, STATUS_NAME } from '@/constants/content'
import { getBadgeColor } from '@/utils/get-badge-color'
import { View } from 'react-native'

type BadgeProps = {
	children: string
	color: string
}

const Badge = ({ children, color }: BadgeProps) => (
	<View className={`self-start rounded-full px-3 py-1 ${color}`}>
		<Text maxFontSizeMultiplier={1.6} className="font-bold text-xs text-white">
			{children}
		</Text>
	</View>
)

export const AssignedBadge = ({ assigned }: { assigned: boolean }) => (
	<Badge color={assigned ? 'bg-primary-700' : 'bg-success-600'}>{assigned ? MAP_STATUS_LABELS.ASSIGNED : MAP_STATUS_LABELS.FREE}</Badge>
)

/** `count` is for groups, where the tag may not apply to every map. */
export const TagBadge = ({ tag, count }: { tag: string; count?: number }) => {
	const name = STATUS_NAME[tag as keyof typeof STATUS_NAME] ?? tag

	return <Badge color={getBadgeColor(tag)}>{count ? `${name} (${count})` : name}</Badge>
}

export default Badge
