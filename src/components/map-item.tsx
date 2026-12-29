import { AssignedBadge, TagBadge } from '@/components/badge'
import { AssignedTo, TerritoryCard, VisitInfo } from '@/components/territory-card'
import Text from '@/components/text'
import { useSession } from '@/contexts/session-provider'
import { usePersonalAnnotations } from '@/hooks/use-personal-annotations'
import { Map } from '@/interfaces'
import { getLocationDistance } from '@/utils/get-location-distance'
import { useQuery } from '@tanstack/react-query'
import { LocationObjectCoords } from 'expo-location'
import { Check } from 'lucide-react-native'
import { View } from 'react-native'

interface MapProps {
	map: Map
	location: LocationObjectCoords | null
	onPress: () => void
	selectionMode?: boolean
	selected?: boolean
	onToggleSelect?: (id: string) => void
}

const MapItem = ({ map, location, onPress, selectionMode, selected, onToggleSelect }: MapProps) => {
	const { current } = useSession()
	const { hasAnnotation, annotation } = usePersonalAnnotations(map.id, current!.id)

	const { data: distance } = useQuery({
		queryKey: ['distance', location?.latitude.toFixed(4), location?.longitude.toFixed(4), map.lat.toFixed(4), map.lng.toFixed(4)],
		queryFn: () => getLocationDistance(location, [map.lat, map.lng]),
		enabled: !!location,
	})

	const handlePress = () => {
		if (selectionMode && !map.group_code) {
			onToggleSelect?.(map.id)
		} else if (!selectionMode) {
			onPress()
		}
	}

	return (
		<TerritoryCard
			onPress={handlePress}
			distance={distance}
			badges={
				<>
					<AssignedBadge assigned={!!map.assigned} />
					{!!map.tag && <TagBadge tag={map.tag} />}
				</>
			}
			leading={
				selectionMode && !map.group_code ? (
					<View
						className={`size-8 items-center justify-center rounded-full border-2 ${selected ? 'border-primary-700 bg-primary-700' : 'border-border'}`}>
						{selected && <Check size={18} strokeWidth={3} color="white" />}
					</View>
				) : undefined
			}>
			<Text className="font-bold text-foreground">{map.city ? `${map.city.name} - ${map.name}` : map.name}</Text>
			<Text className="font-medium text-foreground">{map.address}</Text>
			{!!map.district && <Text className="font-medium text-sm text-foreground">Bairro: {map.district}</Text>}
			{hasAnnotation && <Text className="font-semibold text-sm text-info">{annotation}</Text>}
			{map.assigned ? <AssignedTo name={map.assigned.name} /> : <VisitInfo visit={map} />}
		</TerritoryCard>
	)
}

export default MapItem
