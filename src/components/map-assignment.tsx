import AssignmentControls from '@/components/assignment-controls'
import { Loading } from '@/components/loading'
import TerritoryMap from '@/components/territory-map'
import useAssignment from '@/hooks/use-assignment'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { Map } from '@/interfaces'
import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { ArrowLeft } from 'lucide-react-native'
import { Pressable, View } from 'react-native'

type Props = {
	finishPathname: '/admin/my-assignments/finish' | '/publisher/assignment/finish'
}

// Assignment screen of a map, shared by the admin ("my assignments") and publisher stacks
const MapAssignment = ({ finishPathname }: Props) => {
	const { data } = useLocalSearchParams()
	const params = JSON.parse((data as string) || '{}') as Map
	const router = useRouter()
	const { colors } = useThemedColors()
	const { assignment } = useAssignment(params.id)

	if (!assignment) return <Loading />

	const onFinish = () => {
		router.push({
			pathname: finishPathname,
			params: { assignmentId: assignment.id, assignmentName: assignment.assigned?.name },
		})
	}

	const HeaderLeft = () => (
		<Pressable onPress={() => router.back()} accessibilityLabel="Voltar" className="p-2">
			<ArrowLeft color={colors.foreground} />
		</Pressable>
	)

	return (
		<View className="flex-1 bg-background">
			<Stack.Screen options={{ title: assignment.name || 'Designação', headerLeft: HeaderLeft }} />
			<TerritoryMap map={assignment} showsUserLocation />
			<AssignmentControls assignment={assignment} onFinish={onFinish} />
		</View>
	)
}

export default MapAssignment
