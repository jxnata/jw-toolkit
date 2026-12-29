import Text from '@/components/text'
import Button from '@/components/button'
import Input from '@/components/input'
import { useSession } from '@/contexts/session-provider'
import { storage } from '@/database'
import useCongregations from '@/hooks/use-congregations'
import { useSubscription } from '@/hooks/use-subscription'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { congregationsService } from '@/services/instantdb/congregations-service'
import { publishersService } from '@/services/instantdb/publishers-service'
import { isOfflineError, OFFLINE_MESSAGE } from '@/utils/is-offline-error'
import { router, Stack, useLocalSearchParams } from 'expo-router'
import { CheckCircle2, Circle } from 'lucide-react-native'
import { useState } from 'react'
import { ActivityIndicator, Alert, FlatList, Pressable, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useDebouncedCallback } from 'use-debounce'

const SelectCongregation = () => {
	const { initial } = useLocalSearchParams()
	const { current } = useSession()
	const [search, setSearch] = useState('')
	const [debouncedSearch, setDebouncedSearch] = useState('')
	const [selectedCongregation, setSelectedCongregation] = useState<string | null>((initial as string) || null)
	const [loading, setLoading] = useState(false)
	const { congregations, loading: congregationsLoading } = useCongregations({ search: debouncedSearch })
	const { isUserSubscribed } = useSubscription()

	const changeCongregationDisabled = isUserSubscribed && !!initial

	const insets = useSafeAreaInsets()
	const { colors } = useThemedColors()

	// Debounce search input using use-debounce library
	const debouncedSetSearch = useDebouncedCallback(
		(value: string) => {
			setDebouncedSearch(value)
		},
		300 // 300ms delay
	)

	const handleSearchChange = (value: string) => {
		setSearch(value)
		debouncedSetSearch(value)
	}

	const handleSelectCongregation = async () => {
		if (!selectedCongregation) {
			Alert.alert('Erro', 'Selecione uma congregação')
			return
		}

		if (initial && initial === selectedCongregation) {
			router.back()
			return
		}

		setLoading(true)

		try {
			if (!current) {
				Alert.alert('Erro', 'Usuário não autenticado')
				return
			}

			const publisher = await publishersService.searchByUserId(current.id)

			const congregation = congregations.find((c) => c.id === selectedCongregation)
			if (!congregation) {
				Alert.alert('Erro', 'Congregação não encontrada')
				return
			}

			// Only the user who created the congregation becomes its admin; everyone else waits for approval
			const isCreator = await congregationsService.isCreator(selectedCongregation, current.id)

			const publisherId =
				publisher?.id ??
				(await publishersService.createPublisher({
					userId: current.id,
					name: current.name || current.email || '',
					level: 3,
					approved: false,
				}))

			await publishersService.joinCongregation(publisherId, selectedCongregation, isCreator)

			// Store congregation info
			storage.set('congregation.id', selectedCongregation)
			storage.set('congregation.name', congregation.name)
			storage.set('user.publisher', publisherId)

			const message = isCreator
				? 'Você é o administrador da nova congregação.'
				: 'Um administrador da congregação precisa aprovar seu acesso.'

			// The session updates in real time, so the home route redirects to the right area (or the pending screen)
			Alert.alert('Sucesso', `Congregação alterada com sucesso! ${message}`, [
				{
					text: 'OK',
					onPress: () => router.replace('/'),
				},
			])
		} catch (error) {
			if (isOfflineError(error)) {
				Alert.alert('Sem conexão', OFFLINE_MESSAGE)
				return
			}
			console.error('Error creating publisher profile:', error)
			Alert.alert('Erro', 'Ocorreu um erro ao criar o perfil')
		} finally {
			setLoading(false)
		}
	}

	const renderCongregation = ({ item }: { item: any }) => (
		<Pressable
			className={`mt-[5px] flex-row items-center justify-between gap-2 rounded-xl border bg-card px-4 py-4 ${
				selectedCongregation === item.id ? 'border-primary' : 'border-transparent'
			}`}
			onPress={() => setSelectedCongregation(item.id)}>
			<Text className={`flex-1 font-semibold text-base ${selectedCongregation === item.id ? 'text-accent' : 'text-foreground'}`}>
				{item.name}
			</Text>
			{selectedCongregation === item.id ? (
				<CheckCircle2 size={20} color={colors.accent} />
			) : (
				<Circle size={20} color={colors.foreground + '40'} />
			)}
		</Pressable>
	)

	return (
		<View className="flex-1">
			<Stack.Screen options={{ title: 'Selecionar Congregação', presentation: 'modal' }} />
			{!changeCongregationDisabled ? (
				<View className="flex-1 px-4">
					<Text className="mb-3 text-center font-medium text-base text-foreground">Selecione sua congregação para continuar</Text>

					<Input
						placeholder="Buscar congregação..."
						value={search}
						onChangeText={handleSearchChange}
						clearButtonMode="while-editing"
					/>

					{congregationsLoading || search !== debouncedSearch ? (
						<View className="flex-1 items-center justify-center">
							<ActivityIndicator size="large" />
						</View>
					) : congregations.length === 0 ? (
						<View className="flex-1 items-center justify-center">
							<Text className="text-center font-regular text-foreground opacity-80">
								{debouncedSearch ? 'Nenhuma congregação encontrada' : 'Carregando congregações...'}
							</Text>
						</View>
					) : (
						<FlatList
							data={congregations}
							renderItem={renderCongregation}
							keyExtractor={(item) => item.id}
							showsVerticalScrollIndicator={false}
							className="mt-3 flex-1"
							ListFooterComponent={() => <View className="h-12" />}
						/>
					)}

					<View className="gap-2 pt-3" style={{ paddingBottom: insets.bottom + 16 }}>
						{!initial && (
							<Button variant="link" onPress={() => router.push('/add-congregation')}>
								Criar nova congregação
							</Button>
						)}
						<Button onPress={handleSelectCongregation} disabled={!selectedCongregation || loading} loading={loading}>
							{loading ? 'Criando perfil...' : 'Continuar'}
						</Button>
					</View>
				</View>
			) : (
				<View className="flex-1 px-4">
					<Text className="my-3 text-center font-regular text-lg text-foreground">
						Você faz o pagamento da assinatura, por isso não é possível alterar a congregação.
					</Text>
				</View>
			)}
		</View>
	)
}

export default SelectCongregation
