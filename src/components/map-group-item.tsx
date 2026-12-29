import { AssignedBadge } from '@/components/badge'
import { AssignedTo, TerritoryCard, VisitInfo } from '@/components/territory-card'
import Text from '@/components/text'
import { useFontScale } from '@/hooks/use-font-scale'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { firstName } from '@/utils/first-name'
import { getLocationDistance } from '@/utils/get-location-distance'
import { MapGroup } from '@/utils/group-maps'
import { useQuery } from '@tanstack/react-query'
import { LocationObjectCoords } from 'expo-location'
import getCenter from 'geolib/es/getCenter'
import { compact, uniq, uniqBy } from 'lodash'
import { Layers } from 'lucide-react-native'
import { View } from 'react-native'

interface MapGroupItemProps {
	group: MapGroup
	location: LocationObjectCoords | null
	onPress: () => void
}

const MapGroupItem = ({ group, location, onPress }: MapGroupItemProps) => {
	const { colors } = useThemedColors()
	const { large, scaled } = useFontScale()
	const first = group.maps[0]

	const mapNames = group.maps.map((m) => m.name).join(', ')
	const mapDistricts = uniqBy(compact(group.maps.map((m) => m.district)), 'district').join(', ')
	const lastVisited = group.maps.sort((a, b) => (b.visited ? 1 : -1))[0]
	const assignedMap = group.maps.find((m) => !!m.assigned)
	const assignedNames = uniq(group.maps.filter((m) => !!m.assigned).map((m) => firstName(m.assigned ? m.assigned.name : ''))).join(', ')

	const center = getCenter(group.maps.map((m) => ({ latitude: m.lat, longitude: m.lng })))

	const { data: distance } = useQuery({
		queryKey: [
			'distance',
			location?.latitude.toFixed(4),
			location?.longitude.toFixed(4),
			center && center.latitude.toFixed(4),
			center && center.longitude.toFixed(4),
		],
		queryFn: () => (center ? getLocationDistance(location, [center.latitude, center.longitude]) : undefined),
		enabled: !!location && !!center,
	})

	return (
		<TerritoryCard
			onPress={onPress}
			distance={distance && `≈${distance}`}
			badges={
				<>
					<AssignedBadge assigned={!!assignedMap} />
					<View className="flex-row items-center gap-1">
						<Layers size={scaled(16)} color={colors.accent} />
						<Text className="font-bold text-sm text-accent">{group.maps.length} endereços</Text>
					</View>
				</>
			}>
			{/* Bigger fonts fit fewer names per line */}
			<Text numberOfLines={large ? 6 : 3} className="font-bold text-foreground">
				{mapNames}
			</Text>
			<Text numberOfLines={large ? 4 : 2} className="font-medium text-foreground">
				{mapDistricts || first.city?.name}
			</Text>
			{assignedMap ? <AssignedTo name={assignedNames} /> : <VisitInfo visit={lastVisited} />}
		</TerritoryCard>
	)
}

export default MapGroupItem
