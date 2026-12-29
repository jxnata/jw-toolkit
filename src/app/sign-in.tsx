import GoogleButton from '@/components/google-button'
import Text from '@/components/text'
import { APP_VERSION } from '@/constants/content'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { isOfflineError, OFFLINE_MESSAGE } from '@/utils/is-offline-error'
import { GoogleSignin } from '@react-native-google-signin/google-signin'
import {
	AppleAuthenticationButton,
	AppleAuthenticationButtonStyle,
	AppleAuthenticationButtonType,
	AppleAuthenticationScope,
	signInAsync,
} from 'expo-apple-authentication'
import { Stack } from 'expo-router/stack'
import { ActivityIndicator, Alert, ImageBackground, Platform, useColorScheme, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useSession } from '@/contexts/session-provider'
import { StatusBar } from 'expo-status-bar'

const Login = () => {
	const { appleAuthentication, googleAuthentication, loading } = useSession()
	const insets = useSafeAreaInsets()
	const scheme = useColorScheme()
	const { colors } = useThemedColors()

	const appleAuth = async () => {
		try {
			const credential = await signInAsync({
				requestedScopes: [AppleAuthenticationScope.FULL_NAME, AppleAuthenticationScope.EMAIL],
			})

			await appleAuthentication(credential)
		} catch (e: unknown) {
			if ((e as { code?: string }).code === 'ERR_REQUEST_CANCELED') {
				// nothing to-do
			} else {
				Alert.alert('Erro', isOfflineError(e) ? OFFLINE_MESSAGE : 'Ocorreu um erro ao fazer login...')
			}
		}
	}

	const googleSign = async () => {
		try {
			if (Platform.OS === 'android') {
				await GoogleSignin.hasPlayServices()
			}
			const userInfo = await GoogleSignin.signIn()

			if (!userInfo.data) throw new Error('login failed: no user data')

			await googleAuthentication(userInfo.data)
		} catch (e) {
			console.log(e)
			Alert.alert('Erro', isOfflineError(e) ? OFFLINE_MESSAGE : 'Ocorreu um erro ao fazer login...')
		}
	}

	return (
		<View className="flex">
			<StatusBar style="dark" />
			<Stack.Screen options={{ headerShown: false }} />
			<ImageBackground source={require('../assets/images/login-bg.jpg')} resizeMode="cover" className="flex h-full w-full">
				<View className="absolute left-0 top-0 h-full w-full flex-1 opacity-70" style={{ backgroundColor: colors.background }} />
				<View className="flex h-full justify-end">
					<View
						className="flex rounded-t-3xl px-6 pt-6 opacity-95"
						style={{
							backgroundColor: colors.background,
							paddingBottom: insets.bottom + 10,
						}}>
						<View className="mb-6 flex-col items-center gap-2.5 text-center">
							<Text className="text-center font-bold text-xl text-foreground">Bem vindo!</Text>
							<Text className="text-center font-medium text-base text-foreground">
								Faça login usando sua conta ou crie uma nova conta com {Platform.OS === 'ios' ? 'a Apple' : 'o Google'}
							</Text>
						</View>

						{loading ? (
							<View className="h-[100px] items-center justify-center">
								<ActivityIndicator size="large" />
							</View>
						) : (
							<View className="my-2">
								{Platform.OS === 'ios' ? (
									<AppleAuthenticationButton
										buttonType={AppleAuthenticationButtonType.SIGN_IN}
										buttonStyle={
											scheme === 'dark' ? AppleAuthenticationButtonStyle.WHITE : AppleAuthenticationButtonStyle.BLACK
										}
										cornerRadius={5}
										style={{ width: 'auto', height: 50 }}
										onPress={appleAuth}
									/>
								) : (
									<GoogleButton onPress={googleSign} />
								)}
							</View>
						)}
						<Text className="mt-5 self-center text-center font-medium text-sm text-foreground">Versão: {APP_VERSION}</Text>
					</View>
				</View>
			</ImageBackground>
		</View>
	)
}

export default Login
