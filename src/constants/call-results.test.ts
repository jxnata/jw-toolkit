import { getCallOption } from './call-results'

describe('getCallOption', () => {
	it('returns the option picked when the call was finished', () => {
		expect(getCallOption(true, 'Falei com o surdo').value).toBe('Falei com o surdo')
	})

	it('falls back to yes or no', () => {
		expect(getCallOption(true, 'Texto antigo').value).toBe('yes')
		expect(getCallOption(true, null).value).toBe('yes')
		expect(getCallOption(false, 'Falei com o surdo').value).toBe('no')
		expect(getCallOption(null).value).toBe('no')
	})
})
