import { useThemedColors } from '@/hooks/use-themed-colors'
import { NativeStackNavigationOptions } from 'expo-router'
import { Platform, useWindowDimensions } from 'react-native'

const TITLE_SIZE = 19
const MAX_TITLE_SCALE = 1.2

/** Header and background shared by the stacks of the app. */
export function useStackOptions(): NativeStackNavigationOptions {
	const { colors } = useThemedColors()
	const { fontScale } = useWindowDimensions()

	// Android scales the native title without a limit, leaving no room next to the header buttons; iOS never scales it
	const scale = Math.min(fontScale, MAX_TITLE_SCALE)
	const fontSize = Platform.OS === 'android' ? (TITLE_SIZE * scale) / fontScale : TITLE_SIZE * scale

	return {
		headerStyle: { backgroundColor: colors.background },
		headerShadowVisible: false,
		headerTintColor: colors.foreground,
		headerTitleStyle: { fontFamily: 'urbanist-bold', fontSize },
		headerBackButtonDisplayMode: 'generic',
		headerTitleAlign: 'center',
		contentStyle: { backgroundColor: colors.background },
	}
}

/**
 * Header of the map screens. iOS blurs the map behind it; on Android a transparent header is
 * unreadable over the map and a long centered title covers the back button.
 */
export const mapHeaderOptions: NativeStackNavigationOptions =
	Platform.OS === 'ios' ? { headerTransparent: true, headerStyle: { backgroundColor: 'transparent' } } : { headerTitleAlign: 'left' }
