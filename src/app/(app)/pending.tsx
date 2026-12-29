import Text from '@/components/text'
import Button from '@/components/button'
import { useSession } from '@/contexts/session-provider'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { router, Stack } from 'expo-router'
import { Clock, LogOut, Shuffle } from 'lucide-react-native'
import { Alert, ScrollView, View } from 'react-native'
import Animated, { FadeInDown } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

// Shown while an admin has not approved the publisher yet. The session updates in real time,
// so the app leaves this screen by itself as soon as the request is approved.
const Pending = () => {
	const { current, congregation, logout } = useSession()
	const { colors } = useThemedColors()
	const insets = useSafeAreaInsets()

	const handleLogout = () => {
		Alert.alert('Sair', 'Tem certeza que deseja sair?', [
			{ text: 'Cancelar', style: 'cancel' },
			{ text: 'Sim', onPress: logout },
		])
	}

	return (
		<Animated.View className="flex-1 bg-background" entering={FadeInDown}>
			<Stack.Screen options={{ title: 'Aguardando aprovação', headerShown: false }} />
			<ScrollView
				contentContainerClassName="grow items-center justify-center gap-6 p-6"
				contentContainerStyle={{ paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }}>
				<Clock size={64} color={colors.accent} />
				<Text className="text-center font-bold text-xl text-foreground">Aguardando aprovação</Text>
				<Text className="text-center font-regular text-base leading-6 text-foreground opacity-80">
					Seu pedido para participar da congregação <Text className="font-semibold">{congregation?.name}</Text> foi enviado. Um
					administrador precisa aprovar seu acesso antes que você possa ver os mapas.
				</Text>
				<Text className="text-center font-regular text-sm text-foreground opacity-80">
					Esta tela será atualizada automaticamente assim que seu acesso for aprovado.
				</Text>
				{current?.email && <Text className="text-center font-medium text-sm text-accent">{current.email}</Text>}
				<View className="mt-4 w-full gap-3">
					<Button
						variant="link"
						onPress={() => router.push('/select-congregation?initial=' + congregation?.id)}
						right={<Shuffle size={16} color={colors.accent} />}>
						Trocar congregação
					</Button>
					<Button variant="danger" onPress={handleLogout} left={<LogOut size={16} color={colors.negative} />}>
						Sair
					</Button>
				</View>
			</ScrollView>
		</Animated.View>
	)
}

export default Pending
