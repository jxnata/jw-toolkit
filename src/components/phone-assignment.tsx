import Text from '@/components/text'
import Button from '@/components/button'
import ButtonRow from '@/components/button-row'
import { PhoneCallInfo } from '@/components/phone-item'
import usePhone from '@/hooks/use-phone'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { formatPhone, getCallUrl, getWhatsAppUrl } from '@/utils/phone-number'
import { Href, Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { MessageCircle, PhoneCall } from 'lucide-react-native'
import { ActivityIndicator, Alert, Linking, ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

type Props = {
	finishPathname: '/admin/my-assignments/phone/finish' | '/publisher/phone/finish'
}

// Assignment screen of a phone territory, shared by the admin ("my assignments") and publisher stacks
const PhoneAssignment = ({ finishPathname }: Props) => {
	const { id } = useLocalSearchParams<{ id: string }>()
	const router = useRouter()
	const insets = useSafeAreaInsets()
	const { colors } = useThemedColors()
	const { phone, loading } = usePhone(id)

	const open = async (url: string) => {
		try {
			await Linking.openURL(url)
		} catch {
			Alert.alert('Erro', 'Não foi possível abrir este número.')
		}
	}

	const onFinish = () => {
		if (!phone) return
		router.push({ pathname: finishPathname, params: { phoneId: phone.id, calledBy: phone.assigned?.name ?? '' } } as Href)
	}

	if (!phone) {
		return (
			<View className="flex-1 items-center justify-center bg-background">
				<Stack.Screen options={{ title: 'Telefone' }} />
				{loading ? (
					<ActivityIndicator size="large" color={colors.accent} />
				) : (
					<Text className="font-regular text-foreground opacity-80">Esta designação não está mais disponível.</Text>
				)}
			</View>
		)
	}

	return (
		<View className="flex-1 bg-background" style={{ paddingBottom: insets.bottom + 16 }}>
			<Stack.Screen options={{ title: 'Telefone' }} />
			<ScrollView className="flex-1" contentContainerClassName="gap-4 p-4">
				<View className="items-center gap-2 rounded-3xl bg-card px-4 py-8">
					<Text numberOfLines={1} adjustsFontSizeToFit className="font-bold text-3xl text-foreground">
						{formatPhone(phone.number)}
					</Text>
					<PhoneCallInfo phone={phone} />
				</View>

				<ButtonRow>
					<Button onPress={() => open(getCallUrl(phone.number))} left={<PhoneCall size={20} color="white" />}>
						Ligar
					</Button>
					<Button
						variant="outline"
						onPress={() => open(getWhatsAppUrl(phone.number))}
						left={<MessageCircle size={20} color={colors.accent} />}>
						WhatsApp
					</Button>
				</ButtonRow>
			</ScrollView>

			{!!phone.assigned && (
				<View className="border-t border-border px-4 pt-3">
					<Button onPress={onFinish}>Finalizar</Button>
				</View>
			)}
		</View>
	)
}

export default PhoneAssignment
