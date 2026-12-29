import Text from '@/components/text'
import { View } from 'react-native'
import { ToastConfig, ToastConfigParams } from 'react-native-toast-message'

// The library's own toasts have a fixed height, which cuts the text when the system font is big
const renderToast = (color: string) => {
	const AppToast = ({ text1, text2 }: ToastConfigParams<unknown>) => (
		<View accessibilityRole="alert" className={`mx-4 self-stretch rounded-2xl px-5 py-4 ${color}`}>
			{!!text1 && <Text className="font-bold text-white">{text1}</Text>}
			{!!text2 && <Text className="font-medium text-sm text-white">{text2}</Text>}
		</View>
	)
	return AppToast
}

export const configToast = (): ToastConfig => ({
	success: renderToast('bg-success-700'),
	error: renderToast('bg-danger-700'),
	info: renderToast('bg-stone-700'),
})
