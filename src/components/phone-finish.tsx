import Button from '@/components/button'
import FinishStep from '@/components/finish-step'
import Text from '@/components/text'
import { answeredOptions, callQuestionOptions } from '@/constants/call-results'
import { useSession } from '@/contexts/session-provider'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { error, success } from '@/messages/edit'
import { phonesService } from '@/services/instantdb'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, View } from 'react-native'

type Step = 'question' | 'details'

// Finish flow of a phone territory, shared by the admin ("my assignments") and publisher stacks
const PhoneFinish = () => {
	const { phoneId, calledBy } = useLocalSearchParams<{ phoneId: string; calledBy: string }>()
	const router = useRouter()
	const { publisher } = useSession()
	const { colors } = useThemedColors()
	const [step, setStep] = useState<Step>('question')
	const [selected, setSelected] = useState<string | null>(null)
	const [loading, setLoading] = useState(false)

	const save = async (answered: boolean, answeredInfo?: string) => {
		if (!publisher || !phoneId) return

		setLoading(true)
		try {
			await phonesService.finishPhone(phoneId, publisher.id, {
				answered,
				answered_info: answeredInfo,
				called_by: calledBy || publisher.name,
			})
			success('designação')
			router.dismiss(2)
		} catch (err) {
			error('designação')
			console.error('Failed to finish phone assignment:', err)
		} finally {
			setLoading(false)
		}
	}

	const handleFinish = () => {
		if (!selected) return

		if (step === 'question') {
			if (selected === 'yes') {
				setSelected(null)
				setStep('details')
			} else {
				save(false)
			}
		} else {
			save(true, selected)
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

	const options = step === 'question' ? callQuestionOptions : answeredOptions
	const title = step === 'question' ? 'Conseguiu falar com alguém?' : 'O que aconteceu?'

	return (
		<FinishStep title={title} options={options} selected={selected} onSelect={setSelected}>
			<Button onPress={handleFinish} disabled={!selected}>
				Finalizar
			</Button>
		</FinishStep>
	)
}

export default PhoneFinish
