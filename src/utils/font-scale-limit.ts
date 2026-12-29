const SIZE_CLASS = /(?:^|\s)text-(xs|sm|base|lg|xl|[2-9]xl|\[\d)/

export const hasSizeClass = (className = '') => SIZE_CLASS.test(className)

/**
 * How much a text may grow with the system font size. Body text goes up to 180%
 * (of 17px, so about 31px); titles start big, so they need less to be readable and would break words apart.
 */
export const fontScaleLimit = (className = '') => {
	const size = className.match(SIZE_CLASS)?.[1]

	if (size?.endsWith('xl')) return size === 'xl' ? 1.6 : 1.5
	return 1.8
}
