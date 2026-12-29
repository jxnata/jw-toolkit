import Text from '@/components/text'
import Button from '@/components/button'
import ButtonRow from '@/components/button-row'
import Dropdown from '@/components/dropdown'
import MapItem from '@/components/map-item'
import SheetModal from '@/components/sheet-modal'
import { useSession } from '@/contexts/session-provider'
import useGroupMaps from '@/hooks/use-group-maps'
import { useLocation } from '@/hooks/use-location'
import usePublishers from '@/hooks/use-publishers'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { Map } from '@/interfaces'
import db from '@/lib/db'
import { offline } from '@/messages/offline'
import { mapsService } from '@/services/instantdb/maps-service'
import { isOfflineError } from '@/utils/is-offline-error'
import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { Minus, PlusCircle } from 'lucide-react-native'
import { useState } from 'react'
import { Controller, SubmitHandler, useForm } from 'react-hook-form'
import { Alert, FlatList, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Toast from 'react-native-toast-message'

const GroupDetail = () => {
	const { group_code } = useLocalSearchParams<{ group_code: string }>()
	const router = useRouter()
	const { colors } = useThemedColors()
	const insets = useSafeAreaInsets()
	const { congregation } = useSession()
	const { location } = useLocation()
	const [modalVisible, setModalVisible] = useState(false)
	const [editMode, setEditMode] = useState(false)

	const { maps } = useGroupMaps(group_code)
	const { publishers } = usePublishers()
	const publisherList = publishers.map((p) => ({ label: p.name, value: p.id }))

	const { control, formState, handleSubmit, reset } = useForm<{ assigned: string }>({
		defaultValues: { assigned: '' },
	})

	const cityId = maps[0]?.city?.id

	const { data: ungroupedData } = db.useQuery(
		congregation && cityId && modalVisible
			? {
					maps: {
						$: {
							where: {
								congregation: congregation.id,
								city: cityId,
								group_code: { $isNull: true },
							},
						},
						city: {},
						assigned: {},
					},
				}
			: null
	)

	const ungroupedMaps = (ungroupedData?.maps as Map[]) || []
	const assignedMaps = maps.filter((m) => !!m.assigned)
	const hasAssigned = assignedMaps.length > 0

	const handleRemove = async (mapId: string) => {
		try {
			if (maps.length <= 2) {
				await mapsService.dissolveGroup(group_code)
				router.back()
			} else {
				await mapsService.removeFromGroup(mapId)
			}
		} catch (error) {
			if (isOfflineError(error)) return offline()
			Alert.alert('Erro', 'Não foi possível remover o mapa do grupo.')
		}
	}

	const handleUnassign = async () => {
		try {
			if (!assignedMaps.length) return
			const assignedMapsData = assignedMaps.map((m) => ({ id: m.id, assigned: m.assigned!.id }))

			await mapsService.unassignMaps(assignedMapsData)

			reset()

			Toast.show({
				type: 'success',
				text1: 'Sucesso',
				text2: 'Designações removidas com sucesso',
			})
		} catch {
			Toast.show({
				type: 'error',
				text1: 'Erro',
				text2: 'Não foi possível remover as designações.',
			})
		}
	}

	const handleAddMap = async (mapId: string) => {
		try {
			await mapsService.setGroupCode([mapId], group_code)
			setModalVisible(false)
		} catch {
			Alert.alert('Erro', 'Não foi possível adicionar o mapa ao grupo.')
		}
	}

	const assign: SubmitHandler<{ assigned: string }> = async (data) => {
		const publisher = publishers.find((p) => p.id === data.assigned)
		if (!publisher || !congregation) return

		try {
			await mapsService.assignMaps(maps, { publisher, congregationId: congregation.id })
			reset()
		} catch {
			Alert.alert('Erro', 'Não foi possível designar os mapas.')
		}
	}

	const enterEditMode = () => {
		setEditMode(true)
	}

	const exitEditMode = () => {
		setEditMode(false)
	}

	const HeaderRight = () =>
		editMode ? (
			<TouchableOpacity onPress={() => setModalVisible(true)} className="mx-2">
				<PlusCircle size={24} color={colors.foreground} />
			</TouchableOpacity>
		) : (
			<TouchableOpacity onPress={enterEditMode} className="mx-2">
				<Text maxFontSizeMultiplier={1.2} className="font-semibold text-base" style={{ color: colors.foreground }}>
					Editar
				</Text>
			</TouchableOpacity>
		)

	const HeaderLeft = () =>
		editMode ? (
			<TouchableOpacity onPress={exitEditMode} className="mx-2">
				<Text maxFontSizeMultiplier={1.2} className="font-semibold text-base" style={{ color: colors.foreground }}>
					Cancelar
				</Text>
			</TouchableOpacity>
		) : null

	return (
		<View className="flex-1">
			<Stack.Screen
				options={{
					title: `Grupo de mapas`,
					headerRight: HeaderRight,
					headerLeft: editMode ? HeaderLeft : undefined,
				}}
			/>
			<View className="flex-1 bg-background pt-4">
				<Text className="px-4 pb-3 font-bold text-accent">Mapas do grupo {group_code.toUpperCase()}:</Text>
				<FlatList
					ListFooterComponent={<View className="h-4" />}
					data={maps}
					keyExtractor={(item) => item.id}
					showsVerticalScrollIndicator={false}
					ListEmptyComponent={
						<View className="flex-1 items-center justify-center py-8">
							<Text className="font-regular text-foreground opacity-80">Nenhum mapa no grupo</Text>
						</View>
					}
					renderItem={({ item }) => (
						<View className="flex-row items-center">
							<View className="flex-1">
								<MapItem
									map={item}
									location={location}
									onPress={() =>
										router.push({
											pathname: `/admin/maps/${item.id}`,
											params: { data: JSON.stringify(item) },
										})
									}
								/>
							</View>
							{editMode && (
								<TouchableOpacity
									onPress={() => handleRemove(item.id)}
									accessibilityLabel="Remover do grupo"
									className="mb-3 mr-4 size-12 items-center justify-center rounded-full"
									style={{ backgroundColor: colors.danger[500] + '20' }}>
									<Minus size={22} color={colors.negative} />
								</TouchableOpacity>
							)}
						</View>
					)}
				/>
			</View>
			<View className="rounded-t-3xl border-t border-border bg-background px-4 pt-3" style={{ paddingBottom: insets.bottom + 12 }}>
				<Text className="mb-2 font-semibold text-foreground">Designar para:</Text>
				<Controller
					control={control}
					rules={{ required: true }}
					name="assigned"
					render={({ field: { onChange, value } }) => (
						<Dropdown
							placeholder="Selecione um publicador..."
							options={publisherList}
							selectedValue={value}
							onValueChange={onChange}
						/>
					)}
				/>
				<ButtonRow>
					<Button disabled={!formState.isValid} loading={formState.isSubmitting} onPress={handleSubmit(assign)}>
						Designar
					</Button>
					{hasAssigned && (
						<Button variant="danger" className="border border-danger-500" onPress={handleUnassign}>
							Remover designações
						</Button>
					)}
				</ButtonRow>
			</View>

			<SheetModal title="Adicionar mapa" visible={modalVisible} onClose={() => setModalVisible(false)}>
				<FlatList
					data={ungroupedMaps}
					keyExtractor={(item) => item.id}
					contentContainerStyle={{ padding: 16 }}
					ListEmptyComponent={
						<View className="flex-1 items-center justify-center py-8">
							<Text className="font-regular text-foreground opacity-80">Nenhum mapa disponível</Text>
						</View>
					}
					renderItem={({ item }) => (
						<TouchableOpacity
							activeOpacity={0.8}
							onPress={() => handleAddMap(item.id)}
							className="mb-2 rounded-xl border border-border bg-card p-3">
							<Text className="font-medium text-foreground">
								{item.city ? `${item.city.name} - ${item.name}` : item.name}
							</Text>
							<Text className="font-regular text-sm text-foreground opacity-80">{item.address}</Text>
						</TouchableOpacity>
					)}
				/>
			</SheetModal>
		</View>
	)
}

export default GroupDetail
