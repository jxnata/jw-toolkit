import Text from '@/components/text'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { ChevronRight } from 'lucide-react-native'
import { TouchableOpacity, View } from 'react-native'

type Props = {
	// jw-icons glyph or an icon element
	icon: React.ReactNode
	title: string
	onPress: () => void
	className?: string
}

const MenuItem = ({ icon, title, onPress, className = '' }: Props) => {
	const { colors } = useThemedColors()

	return (
		<TouchableOpacity
			activeOpacity={0.7}
			accessibilityRole="button"
			onPress={onPress}
			className={`min-h-[72px] w-full flex-row items-center gap-3 rounded-2xl bg-card p-4 ${className}`}>
			<View className="size-10 items-center justify-center">
				{typeof icon === 'string' ? (
					<Text allowFontScaling={false} className="font-icons text-4xl text-accent">
						{icon}
					</Text>
				) : (
					icon
				)}
			</View>
			<Text className="flex-1 font-semibold text-foreground">{title}</Text>
			<ChevronRight size={20} color={colors.foreground + '80'} />
		</TouchableOpacity>
	)
}

export default MenuItem
