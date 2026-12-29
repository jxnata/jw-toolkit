import { mapNameRules } from './map-name-rules'

describe('mapNameRules', () => {
	it.each(['12', 'Mapa 12', '12A', 'Mapa 3 - Oliveira'])('accepts "%s"', (value) => {
		expect(mapNameRules.validate(value)).toBe(true)
	})

	it.each(['Mapa', 'Família Oliveira', '', undefined])('returns a message for "%s"', (value) => {
		expect(mapNameRules.validate(value)).toEqual(expect.any(String))
	})
})
