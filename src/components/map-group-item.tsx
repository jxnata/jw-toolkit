import { AssignedBadge, TagBadge } from '@/components/badge'
import { AssignedTo, TerritoryCard, VisitInfo } from '@/components/territory-card'
import Text from '@/components/text'
import { useDistance } from '@/hooks/use-distance'
import { useFontScale } from '@/hooks/use-font-scale'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { countTags } from '@/utils/count-tags'
import { firstName } from '@/utils/first-name'
import { MapGroup } from '@/utils/group-maps'
import { isValidCoordinate } from '@/utils/is-valid-coordinate'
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
	const tags = countTags(group.maps)
	const assignedMap = group.maps.find((m) => !!m.assigned)
	const assignedNames = uniq(group.maps.filter((m) => !!m.assigned).map((m) => firstName(m.assigned ? m.assigned.name : ''))).join(', ')

	const located = group.maps.filter((m) => isValidCoordinate(m.lat, m.lng))
	const center = getCenter(located.map((m) => ({ latitude: m.lat, longitude: m.lng })))

	const distance = useDistance(location, center ? center.latitude : null, center ? center.longitude : null)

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
			{tags.length > 0 && (
				<View className="mb-1 flex-row flex-wrap gap-2">
					{tags.map(({ tag, count }) => (
						<TagBadge key={tag} tag={tag} count={count} />
					))}
				</View>
			)}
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
