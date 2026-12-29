import Text from '@/components/text'
import Button from '@/components/button'
import { useLocation } from '@/hooks/use-location'
import { Linking, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

const LocationRequest = () => {
	const { canAskAgain, getLocation } = useLocation()

	const requestLocationPermission = async () => {
		if (!canAskAgain) {
			Linking.openSettings()
			return
		}

		await getLocation()
	}

	return (
		<SafeAreaView className="flex-1 bg-background">
			<ScrollView contentContainerClassName="grow justify-center gap-6 p-6">
				<Text className="text-center font-bold text-2xl text-foreground">Localização</Text>
				<Text className="text-center font-medium text-foreground">
					É preciso permitir a leitura da sua localização para usar o aplicativo. Essa informação não é salva fora desse
					dispositivo.
				</Text>
				<Button onPress={requestLocationPermission}>Continuar</Button>
			</ScrollView>
		</SafeAreaView>
	)
}

export default LocationRequest
