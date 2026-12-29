import type { VisitOption } from '@/constants/visit-results'

export const callQuestionOptions: VisitOption[] = [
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
export const answeredOptions: VisitOption[] = [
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

/** Option picked when the call was finished, to show its icon. Falls back to the plain "yes" or "no" one. */
export const getCallOption = (answered?: boolean | null, answeredInfo?: string | null): VisitOption => {
	const fallback = callQuestionOptions.find((option) => option.value === (answered ? 'yes' : 'no'))!
	if (!answered) return fallback

	return answeredOptions.find((option) => option.value === answeredInfo) ?? fallback
}
