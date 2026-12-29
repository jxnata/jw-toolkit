import { TagBadge } from '@/components/badge'
import Button from '@/components/button'
import ButtonRow from '@/components/button-row'
import MapPanel from '@/components/map-panel'
import Text from '@/components/text'
import { Map } from '@/interfaces'
import { useNavigation } from 'expo-router'
import { MapPin } from 'lucide-react-native'
import React from 'react'
import { Linking, Platform, View } from 'react-native'
import PersonalAnnotation from './personal-annotation'

interface AssignmentMap {
	id: string
	name: string
	lat: number
	lng: number
	address: string
	details?: string
	district?: string
	city?: { name: string }
	found?: boolean | null
	found_info?: string | null
	assigned?: unknown
	tag?: string | null
}

interface AssignmentProps {
	assignment: AssignmentMap
	onFinish: () => void
}

const AssignmentControls = ({ assignment, onFinish }: AssignmentProps) => {
	const navigation = useNavigation()

	React.useEffect(() => {
		navigation.setOptions({
			title: assignment.name,
		})
	}, [assignment.name, navigation])

	const navigate = async () => {
		const destination = `${assignment.lat},${assignment.lng}`

		if (Platform.OS === 'ios' || Platform.OS === 'macos') {
			Linking.openURL(`http://maps.apple.com/?t=r&daddr=${destination}&dirflg=d&t=m`)
		} else {
			Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${destination}&travelmode=driving&dir_action=navigate`)
		}
	}

	return (
		<MapPanel
			footer={
				<ButtonRow>
					<Button onPress={navigate} left={<MapPin size={22} color="white" />}>
						Ir para
					</Button>
					{!!assignment.assigned && (
						<Button variant="outline" onPress={onFinish}>
							Finalizar
						</Button>
					)}
				</ButtonRow>
			}>
			<View className="gap-1">
				{!!assignment.tag && (
					<View className="mb-1 flex-row">
						<TagBadge tag={assignment.tag} />
					</View>
				)}
				<Text className="font-semibold text-sm text-foreground opacity-80">Endereço</Text>
				<Text className="font-bold text-lg text-foreground">{assignment.address}</Text>
				{!!assignment.district && <Text className="font-medium text-foreground">{assignment.district}</Text>}
				<Text className="font-medium text-foreground">{assignment.city?.name}</Text>
				{!!assignment.details && <Text className="font-medium text-foreground">{assignment.details}</Text>}
				{!!assignment.found && (
					<Text className="font-bold text-sm text-positive">
						Encontrado {!!assignment.found_info && '- ' + assignment.found_info}
					</Text>
				)}
			</View>

			<PersonalAnnotation map={assignment as Map} />
		</MapPanel>
	)
}

export default AssignmentControls
