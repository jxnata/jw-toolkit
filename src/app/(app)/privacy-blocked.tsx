import Text from '@/components/text'
import Button from '@/components/button'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { Stack, useRouter } from 'expo-router'
import { ShieldCheck } from 'lucide-react-native'
import { ScrollView, View } from 'react-native'
import Animated, { FadeInDown } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const PrivacyBlocked = () => {
	const router = useRouter()
	const { colors } = useThemedColors()
	const insets = useSafeAreaInsets()

	const handleOpenPolicy = () => {
		router.replace('/privacy-policy')
	}

	return (
		<Animated.View className="flex-1 bg-background" entering={FadeInDown}>
			<Stack.Screen
				options={{
					title: 'Política de Privacidade',
					headerShown: false,
				}}
			/>
			<ScrollView
				contentContainerClassName="grow items-center justify-center gap-6 p-6"
				contentContainerStyle={{ paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }}>
				<ShieldCheck size={64} color={colors.accent} />
				<Text className="text-center font-bold text-xl text-foreground">Sua privacidade é importante</Text>
				<Text className="text-center font-regular text-base leading-6 text-foreground opacity-80">
					Antes de começar, veja quais informações o LS Maps usa e como elas são protegidas. Depois é só aceitar a política para
					acessar seus mapas.
				</Text>
				<View className="w-full" style={{ marginTop: 16 }}>
					<Button onPress={handleOpenPolicy} variant="primary">
						Ler e continuar
					</Button>
				</View>
			</ScrollView>
		</Animated.View>
	)
}

export default PrivacyBlocked
