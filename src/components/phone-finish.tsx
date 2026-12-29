import Button from '@/components/button'
import FinishStep from '@/components/finish-step'
import Text from '@/components/text'
import { useSession } from '@/contexts/session-provider'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { error, success } from '@/messages/edit'
import { phonesService } from '@/services/instantdb'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, View } from 'react-native'

type Step = 'question' | 'details'

const questionOptions = [
	{
		value: 'yes',
		icon: '\ue637',
		iconColor: '#719453',
		bgColor: 'bg-success/10',
		title: 'Sim',
		description: 'A pessoa atendeu ou respondeu',
	},
	{
		value: 'no',
		icon: '\ue6f1',
		iconColor: '#bf616a',
		bgColor: 'bg-danger/10',
		title: 'Não',
		description: 'Ninguém atendeu ou respondeu',
	},
]

// Icons are jw-icons glyphs, the same ones the map finish flow uses (src/constants/visit-results.ts)
const answeredOptions = [
	{
		value: 'Falei com o surdo',
		icon: '\ue6bd',
		title: 'Falei com o surdo',
		description: 'A pessoa surda atendeu ou respondeu',
	},
	{
		value: 'Falei com um familiar',
		icon: '\ue656',
		title: 'Falei com um familiar',
		description: 'Um familiar atendeu ou respondeu',
	},
	{
		value: 'Convidei para a Celebração',
		icon: '\ue6ed',
		title: 'Convidei para a Celebração',
		description: 'Enviou convite para a Celebração da Morte de Cristo',
	},
	{
		value: 'Convidei para o Congresso',
		icon: '\ue601',
		title: 'Convidei para o Congresso',
		description: 'Enviou convite para o Congresso',
	},
	{ value: 'Outro', icon: '\ue6d9', title: 'Outro', description: 'Outra situação ocorreu' },
].map((option) => ({ ...option, iconColor: '#bb7424', bgColor: 'bg-primary/10' }))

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

	const options = step === 'question' ? questionOptions : answeredOptions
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
