import { countTags } from './count-tags'

jest.mock('expo-application', () => ({ nativeApplicationVersion: '1.0.0' }))

describe('countTags', () => {
	it('counts the maps of each tag, with "nao-visitar" first', () => {
		const maps = [{ tag: 'estudante' }, { tag: null }, { tag: 'nao-visitar' }, { tag: 'estudante' }]

		expect(countTags(maps)).toEqual([
			{ tag: 'nao-visitar', count: 1 },
			{ tag: 'estudante', count: 2 },
		])
	})

	it('ignores maps without a tag', () => {
		expect(countTags([{ tag: null }, { tag: '' }])).toEqual([])
	})
})
