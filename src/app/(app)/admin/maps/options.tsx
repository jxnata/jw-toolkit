import Text from '@/components/text'
import Button from '@/components/button'
import { useSession } from '@/contexts/session-provider'
import useMaps from '@/hooks/use-maps'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { offline } from '@/messages/offline'
import { mapsService } from '@/services/instantdb/maps-service'
import { isOfflineError } from '@/utils/is-offline-error'
import { router, Stack } from 'expo-router'
import { Trash2, X } from 'lucide-react-native'
import { Alert, ScrollView, TouchableOpacity, View } from 'react-native'
import Toast from 'react-native-toast-message'

const MapsOptions = () => {
	const { congregation } = useSession()
	const { colors } = useThemedColors()

	const { maps } = useMaps()
	const totalMaps = maps.length
	const assignedMaps = maps.filter((m) => m.assigned).length
	const unassignedMaps = maps.filter((m) => !m.assigned).length

	const unassignAll = async () => {
		try {
			if (!congregation) return
			await mapsService.unassignAllMaps(congregation.id)
			Toast.show({
				type: 'success',
				text1: 'Sucesso',
				text2: 'Todas as designações foram removidas',
			})
		} catch (error) {
			if (isOfflineError(error)) return offline()
			Toast.show({
				type: 'error',
				text1: 'Erro',
				text2: 'Erro ao remover designações',
			})
		}
	}

	const confirmUnassignAll = () => {
		Alert.alert('Remover todas as designações', 'Tem certeza que deseja remover todas as designações?', [
			{ text: 'Cancelar', style: 'cancel' },
			{ text: 'Remover', style: 'destructive', onPress: unassignAll },
		])
	}

	const goBack = () => {
		router.back()
	}

	const HeaderRight = () => (
		<View className="flex-row">
			<TouchableOpacity hitSlop={10} onPress={goBack}>
				<X size={20} color={colors.foreground} />
			</TouchableOpacity>
		</View>
	)

	return (
		<View className="flex-1 bg-background">
			<Stack.Screen options={{ title: 'Opções', headerRight: HeaderRight }} />
			<ScrollView contentContainerClassName="p-4 pb-8">
				<View className="mb-6 flex-col gap-3">
					<Text className="font-semibold text-base text-foreground opacity-80">Resumo</Text>
					<View className="flex-col gap-2 rounded-xl bg-card p-4">
						<View className="flex-row items-center justify-between gap-3 py-1">
							<Text className="flex-1 font-medium text-foreground">Total de mapas</Text>
							<Text className="font-bold text-foreground">{totalMaps}</Text>
						</View>
						<View className="h-px bg-border" />
						<View className="flex-row items-center justify-between gap-3 py-1">
							<Text className="flex-1 font-medium text-foreground">Designados</Text>
							<Text className="font-bold text-accent">{assignedMaps}</Text>
						</View>
						<View className="h-px bg-border" />
						<View className="flex-row items-center justify-between gap-3 py-1">
							<Text className="flex-1 font-medium text-foreground">Livres</Text>
							<Text className="font-bold text-foreground">{unassignedMaps}</Text>
						</View>
					</View>
				</View>

				<View className="flex-col gap-3">
					<Text className="font-semibold text-base text-foreground opacity-80">Ações</Text>
					<Button
						variant="danger"
						onPress={confirmUnassignAll}
						disabled={assignedMaps === 0}
						left={<Trash2 size={16} color={colors.negative} />}>
						Remover todas as designações
					</Button>
				</View>
			</ScrollView>
		</View>
	)
}

export default MapsOptions
