import Text from '@/components/text'
import Button from '@/components/button'
import MenuItem from '@/components/menu-item'
import SectionTitle from '@/components/section-title'
import { APP_VERSION } from '@/constants/content'
import { useSession } from '@/contexts/session-provider'
import { storage } from '@/database/index'
import { useSubscription } from '@/hooks/use-subscription'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { Redirect, Stack, useRouter } from 'expo-router'
import { CircleAlert, Phone, UserCircle2 } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { Alert, ScrollView, TouchableOpacity, View } from 'react-native'
import Animated, { FadeInDown } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const Admin = () => {
	const router = useRouter()
	const insets = useSafeAreaInsets()
	const { expired } = useSubscription()
	const { congregation, logout } = useSession()
	const { colors } = useThemedColors()
	const [privacyAccepted] = useState<boolean>(() => storage.getBoolean('privacy.policy.accepted') ?? false)

	useEffect(() => {
		if (!privacyAccepted) {
			router.replace('/privacy-policy')
		}
	}, [privacyAccepted, router])

	const HeaderRight = () => (
		<TouchableOpacity activeOpacity={0.7} onPress={() => router.push('/admin/me')} className="p-2">
			<UserCircle2 size={24} color={colors.foreground} />
		</TouchableOpacity>
	)

	const confirmExport = () => {
		Alert.alert(
			'Exportar mapas',
			'Exportar os mapas é uma operação custosa, por favor, faça somente quando realmente necessário. Deseja continuar?',
			[
				{ text: 'Cancelar', style: 'cancel' },
				{ text: 'Exportar', onPress: () => router.push('/admin/export') },
			]
		)
	}

	if (!privacyAccepted) {
		return <Redirect href="/privacy-blocked" />
	}

	if (!congregation)
		return (
			<View className="flex-1 items-center justify-center">
				<Button onPress={logout}>Sair</Button>
			</View>
		)

	return (
		<Animated.View className="flex-1 bg-background" entering={FadeInDown}>
			<Stack.Screen options={{ title: congregation.name, headerRight: HeaderRight }} />
			<ScrollView
				className="flex-1"
				contentContainerClassName="grow gap-3 p-4"
				contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}>
				<SectionTitle>ADMINISTRADOR</SectionTitle>
				<MenuItem icon={'\ue699'} title="Publicadores" onPress={() => router.push('/admin/publishers')} />
				<MenuItem icon={'\ue6ec'} title="Mapas & Designações" onPress={() => router.push('/admin/maps')} />
				<MenuItem
					icon={<Phone size={28} color={colors.accent} />}
					title="Telefones & Designações"
					onPress={() => router.push('/admin/phones')}
				/>
				<MenuItem icon={'\ue65f'} title="Cidades/Territórios" onPress={() => router.push('/admin/cities')} />
				<MenuItem icon={'\ue644'} title="Exportar/Backup" onPress={confirmExport} />

				<SectionTitle>PUBLICADOR</SectionTitle>
				<MenuItem icon={'\ue6d6'} title="Minhas designações" onPress={() => router.push('/admin/my-assignments')} />

				{expired && (
					<MenuItem
						icon={<CircleAlert size={28} color={colors.negative} />}
						title="A assinatura da sua congregação está expirada, toque aqui para renová-la."
						className="mt-2 border border-danger"
						onPress={() => router.push('/subscription')}
					/>
				)}

				<Text className="mt-auto pt-4 text-center font-medium text-xs text-foreground">Versão: {APP_VERSION}</Text>
			</ScrollView>
		</Animated.View>
	)
}

export default Admin
