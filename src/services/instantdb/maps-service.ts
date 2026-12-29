import { Map } from '@/interfaces'
import db from '@/lib/db'
import { id } from '@instantdb/react-native'

export interface CreateMapInput {
	name: string
	address: string
	lat: number
	lng: number
	details?: string
	district?: string
	found?: boolean
	visited?: Date
	visited_by?: string
	cityId: string
	congregationId: string
	tag?: string
}

export interface AssignInput {
	publisher: { id: string; name: string }
	congregationId: string
}

export interface FinishMapInput {
	// Omitted when the map is returned without a visit: the last visit stays as it was
	visit?: { found: boolean; found_info: string; visited_by: string }
	// Open history record of this assignment; absent for maps assigned before the history existed
	recordId?: string
}

const ASSIGN_BATCH_LIMIT = 25
const UNASSIGN_BATCH_LIMIT = 25

class MapsService {
	async createMap(input: CreateMapInput): Promise<string> {
		const mapId = id()
		const mapData: Omit<Map, 'id' | 'congregation' | 'city' | 'assigned'> = {
			name: input.name,
			address: input.address,
			lat: input.lat,
			lng: input.lng,
			details: input.details,
			district: input.district,
			found: input.found,
			visited: input.visited?.toISOString(),
			visited_by: input.visited_by,
			tag: input.tag,
		}

		const links = { city: input.cityId, congregation: input.congregationId }

		await db.transact(db.tx.maps[mapId].update(mapData).link(links))
		return mapId
	}

	async updateMap(mapId: string, updates: Partial<Map>, links?: Record<string, string>): Promise<void> {
		await db.transact(db.tx.maps[mapId].update(updates).link(links || {}))
	}

	// Assigns the maps and opens a history record for each one. Maps the publisher already has are skipped,
	// so assigning a group again does not restart their dates
	async assignMaps(maps: Pick<Map, 'id' | 'visited' | 'assigned'>[], { publisher, congregationId }: AssignInput): Promise<void> {
		const pending = maps.filter((map) => map.assigned?.id !== publisher.id)
		const assignedAt = new Date().toISOString()

		for (let i = 0; i < pending.length; i += ASSIGN_BATCH_LIMIT) {
			await db.transact(
				pending.slice(i, i + ASSIGN_BATCH_LIMIT).flatMap((map) => [
					db.tx.maps[map.id].link({ assigned: publisher.id }),
					db.tx.map_assignments[id()]
						.update({
							assigned_at: assignedAt,
							publisher_name: publisher.name,
							previous_visit: map.visited ?? undefined,
						})
						.link({ map: map.id, publisher: publisher.id, congregation: congregationId }),
				])
			)
		}
	}

	// Records the visit (map and history), then releases the map
	async finishMap(mapId: string, publisherId: string, { visit, recordId }: FinishMapInput): Promise<void> {
		if (visit) {
			const visited = new Date().toISOString()
			await db.transact([
				db.tx.maps[mapId].update({ ...visit, visited }),
				...(recordId ? [db.tx.map_assignments[recordId].update({ completed_at: visited })] : []),
			])
		}

		await this.unassignMap(mapId, publisherId)
	}

	async unassignMap(mapId: string, publisherId: string): Promise<void> {
		await db.transact(db.tx.maps[mapId].unlink({ assigned: publisherId }))
	}

	async unassignMaps(maps: { id: string; assigned: string }[]): Promise<void> {
		await db.transact(maps.map((map) => db.tx.maps[map.id].unlink({ assigned: map.assigned })))
	}

	async unassignAllMaps(congregationId: string): Promise<void> {
		const { data } = await db.queryOnce({
			maps: {
				$: {
					where: {
						congregation: congregationId,
						assigned: { $isNull: false },
					},
				},
				assigned: {},
			},
		})

		const assignedMaps = data.maps || []

		if (assignedMaps.length === 0) {
			return
		}

		const batches = []

		for (let i = 0; i < assignedMaps.length; i += UNASSIGN_BATCH_LIMIT) {
			const batch = assignedMaps.slice(i, i + UNASSIGN_BATCH_LIMIT).map((map) => {
				return db.tx.maps[map.id].unlink({ assigned: map.assigned!.id })
			})
			batches.push(batch)
		}

		for (const batch of batches) {
			await db.transact(batch)
		}
	}

	async getMap(mapId: string): Promise<Map | null> {
		const { data } = await db.queryOnce({
			maps: {
				$: {
					where: { id: mapId },
				},
			},
		})
		return (data.maps?.[0] as Map) ?? null
	}

	async deleteMap(mapId: string): Promise<void> {
		await db.transact(db.tx.maps[mapId].delete())
	}

	async setGroupCode(mapIds: string[], groupCode: string): Promise<void> {
		await db.transact(mapIds.map((mapId) => db.tx.maps[mapId].update({ group_code: groupCode })))
	}

	async removeFromGroup(mapId: string): Promise<void> {
		await db.transact(db.tx.maps[mapId].update({ group_code: null }))
	}

	async dissolveGroup(groupCode: string): Promise<void> {
		const { data } = await db.queryOnce({
			maps: {
				$: {
					where: { group_code: groupCode },
				},
			},
		})

		const maps = data.maps || []
		if (maps.length === 0) return

		await db.transact(maps.map((map) => db.tx.maps[map.id].update({ group_code: null })))
	}
}

export const mapsService = new MapsService()
