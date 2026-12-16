import type { LucideIconName } from '@/components/option-icon'

export interface VisitOption {
	value: string
	// jw-icons glyph, used when there is no lucideIcon
	icon: string
	lucideIcon?: LucideIconName
	iconColor: string
	bgColor: string
	title: string
	description: string
}

// Returns the map without recording a visit (keeps the last visit date)
export const NOT_VISITED = 'not_visited'

export const questionOptions: VisitOption[] = [
	{
		value: 'yes',
		icon: '',
		iconColor: '#719453',
		bgColor: 'bg-success/10',
		title: 'Sim',
		description: 'Encontrei alguém em casa',
	},
	{
		value: 'no',
		icon: '',
		iconColor: '#bf616a',
		bgColor: 'bg-danger/10',
		title: 'Não',
		description: 'Não encontrei o morador',
	},
	{
		value: NOT_VISITED,
		icon: '\ue609',
		iconColor: '#bb7424',
		bgColor: 'bg-primary/10',
		title: 'Não visitei',
		description: 'Só devolver o mapa, sem registrar visita',
	},
]

export const foundOptions: VisitOption[] = [
	{
		value: 'Encontrou o surdo',
		icon: '',
		iconColor: '#bb7424',
		bgColor: 'bg-primary/10',
		title: 'Encontrou o surdo',
		description: 'A pessoa surda estava em casa',
	},
	{
		value: 'Encontrou um familiar',
		icon: '',
		iconColor: '#bb7424',
		bgColor: 'bg-primary/10',
		title: 'Encontrou um familiar',
		description: 'Um familiar estava presente',
	},
	{
		value: 'Convidei para a Celebração',
		icon: '',
		iconColor: '#bb7424',
		bgColor: 'bg-primary/10',
		title: 'Convidei para a Celebração',
		description: 'Entregou convite para a Celebração da Morte de Cristo',
	},
	{
		value: 'Convidei para o Congresso',
		icon: '',
		iconColor: '#bb7424',
		bgColor: 'bg-primary/10',
		title: 'Convidei para o Congresso',
		description: 'Entregou convite para o Congresso',
	},
	{
		value: 'Outro',
		icon: '\ue6d9',
		iconColor: '#bb7424',
		bgColor: 'bg-primary/10',
		title: 'Outro',
		description: 'Outra situação ocorreu',
	},
]

export const notFoundOptions: VisitOption[] = [
	{
		value: 'Ninguém em casa',
		icon: '\ue665',
		lucideIcon: 'door-closed',
		iconColor: '#bf616a',
		bgColor: 'bg-danger/10',
		title: 'Ninguém em casa',
		description: 'Ninguém atendeu',
	},
	{
		value: 'Mudou-se',
		icon: '\ue6c7',
		lucideIcon: 'truck',
		iconColor: '#bf616a',
		bgColor: 'bg-danger/10',
		title: 'Mudou-se',
		description: 'O surdo não mora mais neste endereço',
	},
	{
		value: 'Faleceu',
		icon: '\ue6ee',
		lucideIcon: 'headstone',
		iconColor: '#bf616a',
		bgColor: 'bg-danger/10',
		title: 'Faleceu',
		description: 'Informaram que o surdo faleceu',
	},
	{
		value: 'Não mora surdo aqui',
		icon: '\ue699',
		lucideIcon: 'user-x',
		iconColor: '#bf616a',
		bgColor: 'bg-danger/10',
		title: 'Não mora surdo aqui',
		description: 'Os moradores disseram que não há surdo no endereço',
	},
	{
		value: 'Endereço não localizado',
		icon: '\ue67d',
		lucideIcon: 'map-pin-x',
		iconColor: '#bf616a',
		bgColor: 'bg-danger/10',
		title: 'Endereço não localizado',
		description: 'Não foi possível achar o endereço',
	},
	{
		value: 'Outro motivo',
		icon: '\ue6d9',
		iconColor: '#bf616a',
		bgColor: 'bg-danger/10',
		title: 'Outro motivo',
		description: 'Não encontrou por outro motivo',
	},
]
