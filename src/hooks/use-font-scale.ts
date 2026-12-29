import { useWindowDimensions } from 'react-native'

// From this scale on, content placed side by side no longer fits and is stacked
const LARGE_FONT_SCALE = 1.3
const MAX_ICON_SCALE = 1.5

/** System font size set by the user in the device settings (1 is the default size). */
export function useFontScale() {
	const { fontScale } = useWindowDimensions()

	return {
		large: fontScale >= LARGE_FONT_SCALE,
		// Icons follow the text next to them, up to a limit
		scaled: (size: number) => Math.round(size * Math.min(Math.max(fontScale, 1), MAX_ICON_SCALE)),
	}
}
