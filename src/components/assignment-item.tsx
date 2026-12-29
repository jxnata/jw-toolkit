import { AssignedBadge, TagBadge } from '@/components/badge'
import { AssignedTo, TerritoryCard, VisitInfo } from '@/components/territory-card'
import Text from '@/components/text'
import { useSession } from '@/contexts/session-provider'
import { useDistance } from '@/hooks/use-distance'
import { usePersonalAnnotations } from '@/hooks/use-personal-annotations'
import { Map } from '@/interfaces'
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

	const distance = useDistance(location, map.lat, map.lng)

	return (
		<TerritoryCard
			onPress={onPress}
			distance={distance}
			badges={
				<>
					<AssignedBadge assigned={!!map.assigned} />
					{!!map.tag && <TagBadge tag={map.tag} />}
				</>
			}>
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
