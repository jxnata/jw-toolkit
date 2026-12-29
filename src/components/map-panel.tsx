import { useFontScale } from '@/hooks/use-font-scale'
import { ScrollView, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

type Props = {
	children: React.ReactNode
	// Main actions: stay visible while the content scrolls
	footer?: React.ReactNode
}

/** Panel below a map. Its height is limited so the map is always visible, whatever the font size. */
const MapPanel = ({ children, footer }: Props) => {
	const { height } = useWindowDimensions()
	const { bottom } = useSafeAreaInsets()
	const { large } = useFontScale()

	return (
		<View
			className="overflow-hidden rounded-t-3xl border-t border-border bg-background"
			style={{ marginTop: -24, maxHeight: height * (large ? 0.66 : 0.6), paddingBottom: footer ? bottom + 12 : 0 }}>
			<ScrollView
				className="shrink grow-0"
				contentContainerClassName="px-4 pt-5"
				contentContainerStyle={{ paddingBottom: footer ? 12 : bottom + 16 }}>
				{children}
			</ScrollView>
			{!!footer && <View className="border-t border-border px-4 pt-3">{footer}</View>}
		</View>
	)
}

export default MapPanel
