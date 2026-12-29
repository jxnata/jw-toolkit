export const getBadgeColor = (tag: string) => {
	switch (tag) {
		case 'estudante':
			return 'bg-primary-700'
		case 'mudou-se':
			return 'bg-stone-600'
		case 'nao-visitar':
			return 'bg-danger-700'
		default:
			return 'bg-stone-600'
	}
}
