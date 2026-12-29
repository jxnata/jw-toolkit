import { foundOptions, NOT_VISITED, notFoundOptions, questionOptions } from '@/constants/visit-results'
import Button from '@/components/button'
import FinishStep from '@/components/finish-step'
import Text from '@/components/text'
import { useSession } from '@/contexts/session-provider'
import useMyAssignments from '@/hooks/use-my-assignments'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { error, success } from '@/messages/edit'
import { mapsService } from '@/services/instantdb'
import { latestRecord } from '@/utils/s13'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, View } from 'react-native'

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
				<ActivityIndicator size="large" color={colors.accent} />
				<Text className="mt-4 font-semibold text-base text-foreground">Salvando...</Text>
			</View>
		)
	}

	const { title, options } = steps[step]

	return (
		<FinishStep title={title} options={options} selected={selected} onSelect={setSelected}>
			<Button onPress={handleFinish} disabled={!selected}>
				{step !== 'question' ? 'Finalizar' : selected === NOT_VISITED ? 'Devolver mapa' : 'Continuar'}
			</Button>
			{step !== 'question' && (
				<Button
					variant="link"
					onPress={() => {
						setSelected(null)
						setStep('question')
					}}>
					Voltar
				</Button>
			)}
		</FinishStep>
	)
}

export default MapFinish
