import { getMapRegion } from '@/utils/get-map-region'
import { getMarkerCoordinate } from '@/utils/get-marker-coordinate'
import { Platform } from 'react-native'
import MapView, { Marker } from 'react-native-maps'

type Props = {
	map: { lat: number; lng: number; name: string; address?: string }
	showsUserLocation?: boolean
}

/** Map of a single territory, shown above a `MapPanel`. */
const TerritoryMap = ({ map, showsUserLocation }: Props) => {
	const region = getMapRegion([map.lat, map.lng])
	const marker = getMarkerCoordinate([map.lat, map.lng])

	return (
		<MapView
			style={{ flex: 1 }}
			// Keeps the provider's logo above the rounded corners of the panel
			mapPadding={{ top: 0, right: 0, bottom: 24, left: 0 }}
			initialRegion={{
				// Slightly to the north on iOS, so the marker is not hidden by the transparent header
				latitude: region.latitude + (Platform.OS === 'ios' ? 0.0015 : 0),
				longitude: region.longitude,
				latitudeDelta: 0.01,
				longitudeDelta: 0.01,
			}}
			showsUserLocation={showsUserLocation}>
			<Marker coordinate={{ latitude: marker.latitude, longitude: marker.longitude }} title={map.name} description={map.address} />
		</MapView>
	)
}

export default TerritoryMap
