import { useFontScale } from '@/hooks/use-font-scale'
import { Children } from 'react'
import { View } from 'react-native'

/** Buttons side by side, stacked when the system font is too big for them to fit. */
const ButtonRow = ({ children }: { children: React.ReactNode }) => {
	const { large } = useFontScale()

	return (
		<View className={large ? 'gap-2' : 'flex-row gap-2'}>
			{Children.toArray(children).map((child, index) => (
				<View key={index} className={large ? '' : 'flex-1'}>
					{child}
				</View>
			))}
		</View>
	)
}

export default ButtonRow
