import { mapHeaderOptions, useStackOptions } from '@/hooks/use-stack-options'
import { Stack } from 'expo-router'

export default function PublisherLayout() {
	const screenOptions = useStackOptions()

	return (
		<Stack screenOptions={screenOptions}>
			<Stack.Screen name="index" />
			<Stack.Screen name="me" options={{ presentation: 'modal' }} />
			<Stack.Screen name="assignment/[id]" options={{ presentation: 'modal', ...mapHeaderOptions }} />
			<Stack.Screen name="assignment/finish" options={{ presentation: 'modal' }} />
			<Stack.Screen name="phone/[id]" options={{ presentation: 'modal' }} />
			<Stack.Screen name="phone/finish" options={{ presentation: 'modal' }} />
		</Stack>
	)
}
