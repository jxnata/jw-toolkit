import OptionIcon from '@/components/option-icon'
import Text from '@/components/text'
import { useFontScale } from '@/hooks/use-font-scale'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { formatDate } from '@/utils/date-format'
import { firstName } from '@/utils/first-name'
import { formatVisitResult, getVisitOption } from '@/utils/format-visit-result'
import { CalendarDays, Clock, MessageCircle } from 'lucide-react-native'
import { TouchableOpacity, View } from 'react-native'

type TerritoryCardProps = {
	// Status, tag and distance: wrap to the next line when they do not fit
	badges: React.ReactNode
	distance?: string
	leading?: React.ReactNode
	onPress?: () => void
	children: React.ReactNode
}

/** List card shared by maps, groups and phones. Everything is stacked, so any font size fits. */
export const TerritoryCard = ({ badges, distance, leading, onPress, children }: TerritoryCardProps) => (
	<TouchableOpacity activeOpacity={0.8} onPress={onPress} className="mx-4 mb-3 flex-row items-center gap-3 rounded-2xl bg-card p-4">
		{leading}
		<View className="flex-1 gap-1">
			<View className="mb-1 flex-row flex-wrap items-center gap-2">
				{badges}
				{!!distance && <Text className="ml-auto font-bold text-sm text-foreground">{distance}</Text>}
			</View>
			{children}
		</View>
	</TouchableOpacity>
)

export const AssignedTo = ({ name }: { name: string }) => (
	<Text className="font-medium text-sm text-foreground">
		Designado para: <Text className="font-bold text-sm text-accent">{name}</Text>
	</Text>
)

/** Line of a card with an icon before the text, aligned to its first line. */
export const IconLine = ({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) => (
	<View className="flex-row gap-2">
		<View className="flex-row items-center self-start">
			{/* Zero width character: gives this view the height of a line in any font size, to center the icon on it */}
			<Text className="text-sm">{'\u200B'}</Text>
			{icon}
		</View>
		<View className="shrink">{children}</View>
	</View>
)

/** Personal annotation of the user. The icon tells it apart from the data of the map. */
export const AnnotationNote = ({ children }: { children: string }) => {
	const { colors } = useThemedColors()
	const { scaled } = useFontScale()

	return (
		<IconLine icon={<MessageCircle size={scaled(20)} color={colors.info} accessibilityLabel="Anotação pessoal" />}>
			<Text className="font-semibold text-sm text-info">{children}</Text>
		</IconLine>
	)
}

type VisitInfoProps = {
	visit: { visited?: string | number | null; visited_by?: string | null; found?: boolean | null; found_info?: string | null }
}

export const VisitInfo = ({ visit }: VisitInfoProps) => {
	const { colors } = useThemedColors()
	const { scaled } = useFontScale()
	const size = scaled(20)

	if (!visit.visited) {
		return (
			<IconLine icon={<Clock size={size} color={colors.positive} />}>
				<Text className="font-semibold text-sm text-positive">Ainda não visitado</Text>
			</IconLine>
		)
	}

	const found = !!visit.found
	const { icon, lucideIcon } = getVisitOption(found, visit.found_info)

	return (
		<View className="gap-1">
			<IconLine icon={<CalendarDays size={size} color={colors.foreground} opacity={0.8} />}>
				<Text className="font-medium text-sm text-foreground opacity-80">
					Visitado {visit.visited_by ? `por ${firstName(visit.visited_by)} ` : ''}em {formatDate(visit.visited)}
				</Text>
			</IconLine>
			<IconLine icon={<OptionIcon icon={icon} lucideIcon={lucideIcon} size={size} color={found ? colors.positive : colors.accent} />}>
				<Text className={`font-bold text-sm ${found ? 'text-positive' : 'text-accent'}`}>
					{formatVisitResult(found, visit.found_info)}
				</Text>
			</IconLine>
		</View>
	)
}
