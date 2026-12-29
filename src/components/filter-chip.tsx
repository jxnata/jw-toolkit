import Text from '@/components/text'
import { useFontScale } from '@/hooks/use-font-scale'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { LucideIcon } from 'lucide-react-native'
import { View } from 'react-native'

type Props = {
	icon: LucideIcon
	children?: string
}

const FilterChip = ({ icon: Icon, children }: Props) => {
	const { colors } = useThemedColors()
	const { scaled } = useFontScale()

	return (
		<View className="min-h-[48px] max-w-full flex-row items-center gap-2 rounded-2xl border border-border bg-card px-4 py-2">
			<Icon size={scaled(18)} color={colors.accent} />
			<Text maxFontSizeMultiplier={1.5} className="shrink font-bold text-accent">
				{children}
			</Text>
		</View>
	)
}

export default FilterChip
