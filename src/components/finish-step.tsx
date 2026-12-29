import OptionIcon, { LucideIconName } from '@/components/option-icon'
import Text from '@/components/text'
import { Stack } from 'expo-router'
import { ScrollView, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

type Option = {
	value: string
	icon: string
	lucideIcon?: LucideIconName
	iconColor: string
	bgColor: string
	title: string
	description: string
}

type Props = {
	title: string
	options: Option[]
	selected: string | null
	onSelect: (value: string) => void
	// Buttons, always visible below the options
	children: React.ReactNode
}

/** Question of a finish flow (maps and phones): scrollable options with the buttons fixed below them. */
const FinishStep = ({ title, options, selected, onSelect, children }: Props) => {
	const insets = useSafeAreaInsets()

	return (
		<View className="flex-1 bg-background" style={{ paddingBottom: insets.bottom + 12 }}>
			<Stack.Screen options={{ title: 'Finalizar designação' }} />
			<ScrollView className="flex-1" contentContainerClassName="gap-3 p-4">
				<Text className="mb-2 font-bold text-2xl text-foreground">{title}</Text>
				{options.map((option) => {
					const isSelected = selected === option.value
					return (
						<TouchableOpacity
							key={option.value}
							activeOpacity={0.8}
							accessibilityRole="radio"
							accessibilityState={{ checked: isSelected }}
							onPress={() => onSelect(option.value)}
							className={`flex-row items-center gap-4 rounded-2xl border-2 bg-card p-4 ${
								isSelected ? 'border-primary' : 'border-border'
							}`}>
							<View className={`size-12 items-center justify-center rounded-full ${option.bgColor}`}>
								<OptionIcon icon={option.icon} lucideIcon={option.lucideIcon} color={option.iconColor} />
							</View>
							<View className="flex-1">
								<Text className="font-bold text-foreground">{option.title}</Text>
								<Text className="font-medium text-sm text-foreground opacity-80">{option.description}</Text>
							</View>
						</TouchableOpacity>
					)
				})}
			</ScrollView>
			<View className="gap-1 border-t border-border px-4 pt-3">{children}</View>
		</View>
	)
}

export default FinishStep
