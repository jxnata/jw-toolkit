import { useQuery } from '@tanstack/react-query'
import { LocationObjectCoords } from 'expo-location'
import { useDistance } from './use-distance'

// Runs the query right away, so the hook can be called as a plain function
jest.mock('@tanstack/react-query', () => ({
	useQuery: jest.fn(({ enabled, queryFn }) => ({ data: enabled ? queryFn() : undefined })),
}))

const location = { latitude: -23.56, longitude: -46.64 } as LocationObjectCoords

describe('useDistance', () => {
	it('returns the formatted distance', () => {
		expect(useDistance(location, -23.55, -46.64)).toBe('1.1km')
	})

	it.each([
		[undefined, undefined],
		[null, null],
		[-23.55, undefined],
		[NaN, NaN],
	])('returns nothing for the coordinates %s, %s', (latitude, longitude) => {
		expect(useDistance(location, latitude, longitude)).toBeUndefined()
		expect(useQuery).toHaveBeenLastCalledWith(expect.objectContaining({ enabled: false }))
	})

	it('returns nothing without the user location', () => {
		expect(useDistance(null, -23.55, -46.64)).toBeUndefined()
	})
})
