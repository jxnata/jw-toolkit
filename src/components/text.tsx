import { fontScaleLimit, hasSizeClass } from '@/utils/font-scale-limit'
import { Text as NativeText, TextProps } from 'react-native'

/**
 * Text of the app: follows the system font size up to a limit that keeps the layout usable.
 * Use it instead of the one from react-native.
 */
const Text = ({ className = '', maxFontSizeMultiplier, ...props }: TextProps) => (
	<NativeText
		{...props}
		maxFontSizeMultiplier={maxFontSizeMultiplier ?? fontScaleLimit(className)}
		className={hasSizeClass(className) ? className : `text-base ${className}`}
	/>
)

export default Text
