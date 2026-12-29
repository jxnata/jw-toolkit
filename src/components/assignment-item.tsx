import { AssignedBadge } from '@/components/badge'
import { AssignedTo, TerritoryCard, VisitInfo } from '@/components/territory-card'
import Text from '@/components/text'
import { useSession } from '@/contexts/session-provider'
import { usePersonalAnnotations } from '@/hooks/use-personal-annotations'
import { Map } from '@/interfaces'
import { getLocationDistance } from '@/utils/get-location-distance'
import { useQuery } from '@tanstack/react-query'
import { LocationObjectCoords } from 'expo-location'

interface AssignmentProps {
	map: Map
	location: LocationObjectCoords | null
	onPress?: () => void
	hidePublisher?: boolean
}

const AssignmentItem = ({ map, location, hidePublisher, onPress }: AssignmentProps) => {
	const { current } = useSession()
	const { hasAnnotation, annotation } = usePersonalAnnotations(map.id, current!.id)

	const { data: distance } = useQuery({
		queryKey: ['distance', location?.latitude.toFixed(4), location?.longitude.toFixed(4), map.lat.toFixed(4), map.lng.toFixed(4)],
		queryFn: () => getLocationDistance(location, [map.lat, map.lng]),
		enabled: !!location,
	})

	return (
		<TerritoryCard onPress={onPress} distance={distance} badges={<AssignedBadge assigned={!!map.assigned} />}>
			<Text className="font-bold text-foreground">{map.city ? `${map.city.name} - ${map.name}` : map.name}</Text>
			<Text className="font-medium text-foreground">{map.address}</Text>
			{!!map.district && <Text className="font-medium text-sm text-foreground">{map.district}</Text>}
			{hasAnnotation && <Text className="font-semibold text-sm text-info">{annotation}</Text>}
			{!!map.assigned && !hidePublisher && <AssignedTo name={map.assigned.name} />}
			<VisitInfo visit={map} />
		</TerritoryCard>
	)
}

export default AssignmentItem
