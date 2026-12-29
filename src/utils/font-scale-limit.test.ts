import { fontScaleLimit, hasSizeClass } from './font-scale-limit'

describe('hasSizeClass', () => {
	it('finds the size among other classes', () => {
		expect(hasSizeClass('font-bold text-sm text-foreground')).toBe(true)
		expect(hasSizeClass('text-[15px]')).toBe(true)
	})

	it('does not mistake colors and alignment for a size', () => {
		expect(hasSizeClass('text-center text-foreground text-success')).toBe(false)
		expect(hasSizeClass()).toBe(false)
	})
})

describe('fontScaleLimit', () => {
	it('lets body text grow up to 180%', () => {
		expect(fontScaleLimit('text-foreground')).toBe(1.8)
		expect(fontScaleLimit('text-xs')).toBe(1.8)
		expect(fontScaleLimit('text-lg')).toBe(1.8)
	})

	it('limits titles, which are already big', () => {
		expect(fontScaleLimit('font-bold text-xl')).toBe(1.6)
		expect(fontScaleLimit('text-2xl')).toBe(1.5)
		expect(fontScaleLimit('text-3xl')).toBe(1.5)
	})
})
