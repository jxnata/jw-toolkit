import Text from '@/components/text'
import Button from '@/components/button'
import { APP_VERSION } from '@/constants/content'
import { useSession } from '@/contexts/session-provider'
import { useSubscription } from '@/hooks/use-subscription'
import { useFontScale } from '@/hooks/use-font-scale'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { api } from '@/lib/api'
import { router, Stack } from 'expo-router'
import { CreditCard, File, HelpCircle, LogOut, Pencil, Shuffle, Trash } from 'lucide-react-native'
import { useState } from 'react'
import { Alert, Linking, Platform, Pressable, ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const UserDetails = () => {
	const { current, loading, congregation, logout } = useSession()
	const { isUserSubscribed, subscribed } = useSubscription()
	const { colors } = useThemedColors()
	const { large } = useFontScale()
	const insets = useSafeAreaInsets()
	const [loadingDelete, setLoadingDelete] = useState(false)

	const handleLogout = () => {
		Alert.alert('Sair', 'Tem certeza que deseja sair?', [
			{
				text: 'Cancelar',
				style: 'cancel',
			},
			{
				text: 'Sim',
				onPress: logout,
			},
		])
	}

	const deleteAccountConfirm = () => {
		if (isUserSubscribed) {
			Alert.alert('Deletar conta', 'Antes de deletar sua conta, você precisa cancelar sua assinatura.', [
				{ text: 'Ok', style: 'default' },
			])
			return
		}

		Alert.alert('Deletar conta', 'Tem certeza que deseja deletar sua conta? Esta ação é irreversível.', [
			{ text: 'Cancelar', style: 'cancel' },
			{ text: 'Deletar', style: 'destructive', onPress: deleteAccount },
		])
	}

	const deleteAccount = async () => {
		if (!current) return

		try {
			setLoadingDelete(true)

			await api.delete('/users/me', {
				headers: {
					token: current.refresh_token,
				},
			})

			logout()
		} catch (error) {
			console.error(error)
		} finally {
			setLoadingDelete(false)
		}
	}

	const goToSubscription = () => {
		if (!subscribed) {
			router.push('/subscription')
		} else {
			if (Platform.OS === 'ios') {
				Linking.openURL('itms-apps://apps.apple.com/account/subscriptions')
			} else if (Platform.OS === 'android') {
				Linking.openURL('market://details?id=com.android.vending')
			}
		}
	}

	const HeaderLeft = () => (
		<Pressable disabled={loadingDelete || loading} hitSlop={10} onPress={deleteAccountConfirm} className="p-2">
			<Trash size={20} color={colors.negative} />
		</Pressable>
	)

	if (!current) return null
	if (!congregation) return null

	return (
		<View className="flex-1 bg-background">
			<Stack.Screen options={{ title: 'Meu Perfil', presentation: 'modal', headerLeft: HeaderLeft }} />
			<ScrollView
				className="flex-1"
				contentContainerClassName="grow gap-3 p-4"
				contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}>
				<View className="items-center gap-2 pb-3">
					<Text allowFontScaling={false} className="font-icons text-[48px] text-foreground">
						{'\ue6bb'}
					</Text>
					<Pressable
						disabled={loading || loadingDelete}
						hitSlop={10}
						onPress={() => router.push('/edit-profile')}
						className="flex-row items-center gap-2 pt-2">
						<Text className="shrink text-center font-bold text-xl text-foreground">{current.name}</Text>
						<Pencil size={18} color={colors.accent} />
					</Pressable>
					<Text className="text-center font-medium text-accent">{current.email}</Text>
				</View>

				<View className={`rounded-2xl bg-card p-4 ${large ? 'gap-2' : 'flex-row items-center gap-2'}`}>
					<View className={large ? 'gap-1' : 'flex-1 gap-1'}>
						<Text className="font-medium text-sm text-foreground opacity-80">Congregação</Text>
						<Pressable
							disabled={loading || loadingDelete}
							hitSlop={10}
							onPress={() => router.push('/admin/congregation/edit')}
							className="flex-row items-center gap-2">
							<Text className="shrink font-semibold text-foreground">{congregation.name}</Text>
							<Pencil size={18} color={colors.accent} />
						</Pressable>
					</View>
					<Button
						right={<Shuffle size={18} color={colors.accent} />}
						variant="link"
						onPress={() => router.push('/select-congregation?initial=' + congregation.id)}
						disabled={loading || loadingDelete}>
						Alterar
					</Button>
				</View>

				<Button
					variant="outline"
					onPress={goToSubscription}
					disabled={loading || loadingDelete}
					left={<CreditCard size={18} color={colors.accent} />}>
					{!subscribed ? 'Assinar versão Pro' : 'Gerenciar assinatura'}
				</Button>
				<Button
					variant="outline"
					onPress={() => router.push('/privacy-policy?noButtons=true')}
					disabled={loading || loadingDelete}
					left={<File size={18} color={colors.accent} />}>
					Política de Privacidade
				</Button>
				<Button
					variant="outline"
					onPress={() => Linking.openURL('https://chat.whatsapp.com/DMEgphKAB5oKiBVG76DdXG')}
					disabled={loading || loadingDelete}
					left={<HelpCircle size={18} color={colors.accent} />}>
					Ajuda
				</Button>
				<Button
					variant="danger"
					onPress={handleLogout}
					disabled={loading || loadingDelete}
					left={<LogOut size={18} color={colors.negative} />}>
					Sair
				</Button>

				<Text className="mt-auto pt-4 text-center font-medium text-xs text-foreground">Versão: {APP_VERSION}</Text>
			</ScrollView>
		</View>
	)
}

export default UserDetails
