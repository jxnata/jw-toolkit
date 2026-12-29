import { MapAssignment } from '@/interfaces'
import db from '@/lib/db'
import { S13Map, S13Record, serviceYearRange } from '@/utils/s13'

// Pages are fetched one at a time to keep each query light on the database
const MAPS_PAGE = 200
const RECORDS_PAGE = 500

async function fetchAll<T>(pageSize: number, fetchPage: (page: { limit: number; offset: number }) => Promise<T[]>): Promise<T[]> {
	const all: T[] = []
	while (true) {
		const page = await fetchPage({ limit: pageSize, offset: all.length })
		all.push(...page)
		if (page.length < pageSize) return all
	}
}

class MapAssignmentsService {
	// Everything the S-13 of a service year needs: every map and only the records that touch that year
	async fetchS13Data(congregationId: string, serviceYear: number): Promise<{ maps: S13Map[]; records: S13Record[] }> {
		const { start, end } = serviceYearRange(serviceYear)

		const maps = await fetchAll<S13Map>(MAPS_PAGE, async (page) => {
			const { data } = await db.queryOnce({
				maps: {
					$: { where: { congregation: congregationId }, fields: ['name', 'visited', 'visited_by'], ...page },
					city: { $: { fields: ['name'] } },
					assigned: { $: { fields: ['name'] } },
				},
			})
			return (data.maps ?? []) as S13Map[]
		})

		const records = await fetchAll<S13Record>(RECORDS_PAGE, async (page) => {
			const { data } = await db.queryOnce({
				map_assignments: {
					$: {
						where: {
							congregation: congregationId,
							assigned_at: { $lt: end },
							or: [{ completed_at: { $gte: start } }, { completed_at: { $isNull: true } }],
						},
						...page,
					},
					map: { $: { fields: ['id'] } },
					publisher: { $: { fields: ['id'] } },
				},
			})
			return (data.map_assignments ?? []) as S13Record[]
		})

		return { maps, records }
	}

	async fetchCompleted(congregationId: string): Promise<(MapAssignment & { map?: { id: string } })[]> {
		return fetchAll(RECORDS_PAGE, async (page) => {
			const { data } = await db.queryOnce({
				map_assignments: {
					$: { where: { congregation: congregationId, completed_at: { $isNull: false } }, ...page },
					map: { $: { fields: ['id'] } },
				},
			})
			return data.map_assignments ?? []
		})
	}
}

export const mapAssignmentsService = new MapAssignmentsService()
