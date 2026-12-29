import { InstaQLEntity } from '@instantdb/react-native'
import { AppSchema } from './schema'

type Congregation = InstaQLEntity<AppSchema, 'congregations'>
type City = InstaQLEntity<AppSchema, 'cities'> & {
	congregation: Congregation
}
type District = InstaQLEntity<AppSchema, 'districts'> & {
	city: City
}
type MapAssignment = InstaQLEntity<AppSchema, 'map_assignments'>
type Map = InstaQLEntity<AppSchema, 'maps'> & {
	assigned: Publisher | null
	congregation: Congregation
	city: City
	// Only loaded by useMyAssignments: the open history records of the user
	history?: MapAssignment[]
}
type Phone = InstaQLEntity<AppSchema, 'phones'> & {
	assigned: Publisher | null
	congregation: Congregation
}
type Publisher = InstaQLEntity<AppSchema, 'publishers'> & {
	congregation: Congregation
}
type User = InstaQLEntity<AppSchema, '$users'> & {
	congregation: Congregation
}

export type { City, Congregation, District, Map, MapAssignment, Phone, Publisher, User }

export interface BackupData {
	version: string
	congregation_id: string
	created_at: string
	cities: { id: string; name: string }[]
	// Added in v1.1 — absent in v1.0 files
	districts: { id: string; name: string; city_id: string }[]
	maps: {
		id: string
		name: string
		address: string
		details: string | null
		district: string
		lat: number | null
		lng: number | null
		tag: string | null
		group_code: string | null
		// Added in v1.1 — absent in v1.0 files
		found?: boolean | null
		found_info?: string | null
		visited?: string | number | null
		visited_by?: string | null
		city_id: string
		// Completed assignments (S-13). Added in v1.3 — absent in older files
		history?: {
			publisher_name: string
			assigned_at: string | number
			completed_at: string | number
			previous_visit: string | number | null
		}[]
	}[]
	// Added in v1.2 — absent in v1.0/v1.1 files, which leave the current phones untouched on restore
	phones?: {
		id: string
		number: string
		answered: boolean | null
		answered_info: string | null
		called: string | number | null
		called_by: string | null
	}[]
}

export interface RestoreResult {
	cities: number
	districts: number
	maps: number
	skippedMaps: number
	// null when the backup has no phones section (v1.0/v1.1)
	phones: number | null
}
