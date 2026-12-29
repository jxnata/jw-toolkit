import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

/** Scrollable form: with big fonts or the keyboard open the save button stays reachable. */
const FormScreen = ({ children }: { children: React.ReactNode }) => {
	const insets = useSafeAreaInsets()

	return (
		<KeyboardAvoidingView className="flex-1 bg-background" behavior={Platform.OS === 'ios' ? undefined : 'height'}>
			<ScrollView
				className="flex-1"
				automaticallyAdjustKeyboardInsets
				keyboardShouldPersistTaps="handled"
				showsVerticalScrollIndicator={false}
				contentContainerClassName="p-4"
				contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}>
				{children}
			</ScrollView>
		</KeyboardAvoidingView>
	)
}

export default FormScreen
