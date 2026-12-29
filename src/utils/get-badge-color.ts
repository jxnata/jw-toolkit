export const getBadgeColor = (tag: string) => {
	switch (tag) {
		case 'estudante':
			// Not the primary color: it sits next to the "DESIGNADO" badge, which uses it
			return 'bg-sky-700'
		case 'mudou-se':
			return 'bg-stone-600'
		case 'nao-visitar':
			return 'bg-danger-700'
		default:
			return 'bg-stone-600'
	}
}
