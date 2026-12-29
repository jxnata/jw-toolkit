import Badge from '@/components/badge'
import Text from '@/components/text'
import { firstLetter } from '@/utils/first-letter'
import { Pressable, View } from 'react-native'

interface ListItemProps {
	id: string
	name: string
	onPress: () => void
	label?: {
		text: string
		color: string
	}
	count?: number
}

const ListItem = ({ id, name, onPress, label, count }: ListItemProps) => {
	return (
		<Pressable key={id} onPress={onPress} className="min-h-[65px] flex-row items-center gap-3 rounded-xl bg-card px-4 py-3">
			<View className="size-10 items-center justify-center rounded-full bg-border">
				<Text maxFontSizeMultiplier={1.2} className="font-bold text-lg text-foreground">
					{firstLetter(name)}
				</Text>
			</View>
			{/* The count goes to the line below when it does not fit next to the name */}
			<View className="flex-1 flex-row flex-wrap items-center justify-between gap-x-3 gap-y-1">
				<View className="shrink gap-1">
					<Text className="font-semibold text-foreground">{name}</Text>
					{label && <Badge color={label.color}>{label.text}</Badge>}
				</View>
				{typeof count === 'number' && (
					<Text className="font-medium text-sm text-foreground opacity-80">
						{count} {count === 1 ? 'mapa' : 'mapas'}
					</Text>
				)}
			</View>
		</Pressable>
	)
}

export default ListItem
