import { getLocationDistance } from '@/utils/get-location-distance'
import { isValidCoordinate } from '@/utils/is-valid-coordinate'
import { useQuery } from '@tanstack/react-query'
import { LocationObjectCoords } from 'expo-location'

/** Formatted distance from the user to a point. Without a location or valid coordinates there is none, instead of an error. */
export const useDistance = (location: LocationObjectCoords | null, latitude?: number | null, longitude?: number | null) => {
	const valid = isValidCoordinate(latitude, longitude)
	const target: [number, number] = valid ? [latitude!, longitude!] : [0, 0]

	const { data } = useQuery({
		queryKey: [
			'distance',
			location?.latitude.toFixed(4),
			location?.longitude.toFixed(4),
			valid && target[0].toFixed(4),
			valid && target[1].toFixed(4),
		],
		queryFn: () => getLocationDistance(location, target),
		enabled: !!location && valid,
	})

	return data
}
