import { getBadgeColor } from './get-badge-color'

describe('getBadgeColor', () => {
	it('returns bg-primary-700 for estudante tag', () => {
		expect(getBadgeColor('estudante')).toBe('bg-primary-700')
	})

	it('returns bg-stone-600 for mudou-se tag', () => {
		expect(getBadgeColor('mudou-se')).toBe('bg-stone-600')
	})

	it('returns bg-danger-700 for nao-visitar tag', () => {
		expect(getBadgeColor('nao-visitar')).toBe('bg-danger-700')
	})

	it('returns bg-stone-600 as fallback for unknown tags', () => {
		expect(getBadgeColor('unknown-tag')).toBe('bg-stone-600')
	})

	it('returns bg-stone-600 as fallback for empty string', () => {
		expect(getBadgeColor('')).toBe('bg-stone-600')
	})
})
