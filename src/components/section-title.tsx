import Text from '@/components/text'
import { View } from 'react-native'

const SectionTitle = ({ children }: { children: string }) => (
	<View className="w-full flex-row items-center gap-3 py-2">
		<Text className="shrink font-bold text-sm text-foreground opacity-80" maxFontSizeMultiplier={1.5}>
			{children}
		</Text>
		<View className="h-px flex-1 bg-foreground opacity-20" />
	</View>
)

export default SectionTitle
