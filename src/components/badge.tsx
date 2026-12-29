import Text from '@/components/text'
import { MAP_STATUS_LABELS, STATUS_NAME } from '@/constants/content'
import { ASSIGNED_STYLE, FREE_STYLE, TAG_STYLES } from '@/constants/status-options'
import { useFontScale } from '@/hooks/use-font-scale'
import { getBadgeColor } from '@/utils/get-badge-color'
import { LucideIcon } from 'lucide-react-native'
import { View } from 'react-native'

type BadgeProps = {
	children: string
	color: string
	icon?: LucideIcon
}

const Badge = ({ children, color, icon: Icon }: BadgeProps) => {
	const { scaled } = useFontScale()

	return (
		<View className={`flex-row items-center gap-1.5 self-start rounded-full px-3 py-1 ${color}`}>
			{Icon && <Icon size={scaled(16)} strokeWidth={2.5} color="white" />}
			<Text maxFontSizeMultiplier={1.6} className="shrink font-bold text-xs text-white">
				{children}
			</Text>
		</View>
	)
}

export const AssignedBadge = ({ assigned }: { assigned: boolean }) => (
	<Badge {...(assigned ? ASSIGNED_STYLE : FREE_STYLE)}>{assigned ? MAP_STATUS_LABELS.ASSIGNED : MAP_STATUS_LABELS.FREE}</Badge>
)

/** `count` is for groups, where the tag may not apply to every map. */
export const TagBadge = ({ tag, count }: { tag: string; count?: number }) => {
	const name = STATUS_NAME[tag as keyof typeof STATUS_NAME] ?? tag

	return (
		<Badge color={getBadgeColor(tag)} icon={TAG_STYLES[tag]?.icon}>
			{count ? `${name} (${count})` : name}
		</Badge>
	)
}

export default Badge
