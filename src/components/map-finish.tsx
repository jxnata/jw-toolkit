import { foundOptions, NOT_VISITED, notFoundOptions, questionOptions } from '@/constants/visit-results'
import OptionIcon from '@/components/option-icon'
import { useSession } from '@/contexts/session-provider'
import useMyAssignments from '@/hooks/use-my-assignments'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { error, success } from '@/messages/edit'
import { mapsService } from '@/services/instantdb'
import { latestRecord } from '@/utils/s13'
import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

type Step = 'question' | 'found' | 'not_found'

const steps = {
	question: { title: 'Encontrou alguém em casa?', options: questionOptions },
	found: { title: 'O que aconteceu?', options: foundOptions },
	not_found: { title: 'Por que não encontrou?', options: notFoundOptions },
}

// Finish flow of a map assignment, shared by the admin ("my assignments") and publisher stacks
const MapFinish = () => {
	const { assignmentId, assignmentName } = useLocalSearchParams<{
		assignmentId: string
		assignmentName: string
	}>()
	const router = useRouter()
	const { publisher } = useSession()
	const { assignments, mutate } = useMyAssignments()
	const { colors } = useThemedColors()
	const insets = useSafeAreaInsets()
	const [step, setStep] = useState<Step>('question')
	const [selected, setSelected] = useState<string | null>(null)
	const [loading, setLoading] = useState(false)

	// Without a result the map is only returned: the last visit stays as it was
	const save = async (result?: { found: boolean; found_info: string }) => {
		setLoading(true)
		try {
			if (!publisher) return
			if (!assignmentId) return

			const history = assignments.find((map) => map.id === assignmentId)?.history ?? []

			await mapsService.finishMap(assignmentId, publisher.id, {
				visit: result && { ...result, visited_by: assignmentName || '' },
				recordId: latestRecord(history)?.id,
			})

			success('designação')
			mutate()
			router.dismiss(2)
		} catch (err) {
			error('designação')
			console.error('Failed to update assignment:', err)
		} finally {
			setLoading(false)
		}
	}

	const handleFinish = () => {
		if (!selected) return

		if (step === 'question' && selected === NOT_VISITED) {
			save()
		} else if (step === 'question') {
			setSelected(null)
			setStep(selected === 'yes' ? 'found' : 'not_found')
		} else {
			save({ found: step === 'found', found_info: selected })
		}
	}

	if (loading) {
		return (
			<View className="flex-1 items-center justify-center bg-background">
				<ActivityIndicator size="large" color={colors.primary[600]} />
				<Text className="mt-4 font-semibold text-base text-foreground">Salvando...</Text>
			</View>
		)
	}

	const { title, options } = steps[step]

	return (
		<View className="flex-1 bg-background" style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
			<Stack.Screen options={{ title: 'Finalizar designação' }} />
			<View className="flex-1 gap-3 px-6 py-4">
				<ScrollView className="flex-1" contentContainerClassName="gap-6 pb-2" showsVerticalScrollIndicator={false}>
					<Text className="font-bold text-2xl text-foreground">{title}</Text>

					<View className="gap-3">
						{options.map((option) => {
							const isSelected = selected === option.value
							return (
								<TouchableOpacity
									key={option.value}
									activeOpacity={0.8}
									onPress={() => setSelected(option.value)}
									className={`flex-row items-center gap-4 rounded-2xl border-2 p-4 ${
										isSelected ? 'border-primary bg-primary/5' : 'border-border bg-card'
									}`}>
									<View className={`size-12 items-center justify-center rounded-full p-2 ${option.bgColor}`}>
										<OptionIcon icon={option.icon} lucideIcon={option.lucideIcon} color={option.iconColor} />
									</View>
									<View className="flex-1">
										<Text className="font-bold text-base text-foreground">{option.title}</Text>
										<Text className="font-regular text-sm text-foreground opacity-60">{option.description}</Text>
									</View>
								</TouchableOpacity>
							)
						})}
					</View>
				</ScrollView>

				<View className="gap-3">
					<TouchableOpacity
						activeOpacity={0.8}
						onPress={handleFinish}
						disabled={!selected}
						className={`w-full items-center rounded-2xl py-4 ${selected ? 'bg-primary' : 'bg-border'}`}>
						<Text className="font-bold text-[15px] text-white">
							{step !== 'question' ? 'Finalizar' : selected === NOT_VISITED ? 'Devolver mapa' : 'Continuar'}
						</Text>
					</TouchableOpacity>
					{step !== 'question' && (
						<TouchableOpacity
							activeOpacity={0.8}
							onPress={() => {
								setSelected(null)
								setStep('question')
							}}
							className="w-full items-center py-2">
							<Text className="font-semibold text-[15px] text-foreground opacity-60">Voltar</Text>
						</TouchableOpacity>
					)}
				</View>
			</View>
		</View>
	)
}

export default MapFinish
