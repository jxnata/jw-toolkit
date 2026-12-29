// Docs: https://www.instantdb.com/docs/modeling-data

import { i } from '@instantdb/react-native'

const _schema = i.schema({
	entities: {
		$files: i.entity({
			path: i.string().unique().indexed(),
			url: i.string().optional(),
		}),
		$users: i.entity({
			email: i.string().unique().indexed().optional(),
			imageURL: i.string().optional(),
			type: i.string().optional(),
		}),
		cities: i.entity({
			name: i.string(),
		}),
		congregations: i.entity({
			enabled: i.boolean().optional(),
			name: i.string().indexed(),
		}),
		districts: i.entity({
			name: i.string(),
		}),
		extra_maps: i.entity({
			address: i.string(),
			details: i.string().optional(),
			lat: i.number(),
			lng: i.number(),
		}),
		maps: i.entity({
			address: i.string().indexed(),
			details: i.string().optional(),
			district: i.string().indexed().optional(),
			found: i.boolean().optional(),
			found_info: i.string().optional(),
			group_code: i.string().indexed().optional(),
			lat: i.number(),
			lng: i.number(),
			name: i.string().indexed(),
			tag: i.string().indexed().optional(),
			visited: i.date().indexed().optional(),
			visited_by: i.string().optional(),
		}),
		// Assignment history of the maps, used to fill the S-13 form. A record without `completed_at` is either the
		// current assignment of the map or one that was removed / returned without a visit
		map_assignments: i.entity({
			assigned_at: i.date().indexed(),
			completed_at: i.date().indexed().optional(),
			// Last visit of the map when it was assigned
			previous_visit: i.date().optional(),
			// Copied so the history survives the publisher being renamed or removed
			publisher_name: i.string(),
		}),
		// Phone territories: only the number, no name. Assigned and finished like maps
		phones: i.entity({
			number: i.string().indexed(),
			answered: i.boolean().optional(),
			answered_info: i.string().optional(),
			called: i.date().indexed().optional(),
			called_by: i.string().optional(),
		}),
		publishers: i.entity({
			approved: i.boolean().optional(),
			level: i.number(),
			name: i.string().indexed(),
		}),
		subscriptions: i.entity({
			subscribed: i.boolean().optional(),
		}),
	},
	links: {
		$usersLinkedPrimaryUser: {
			forward: {
				on: '$users',
				has: 'one',
				label: 'linkedPrimaryUser',
				onDelete: 'cascade',
			},
			reverse: {
				on: '$users',
				has: 'many',
				label: 'linkedGuestUsers',
			},
		},
		citiesCongregation: {
			forward: {
				on: 'cities',
				has: 'one',
				label: 'congregation',
				required: true,
				onDelete: 'cascade',
			},
			reverse: {
				on: 'congregations',
				has: 'many',
				label: 'cities',
			},
		},
		congregationsCreator: {
			forward: {
				on: 'congregations',
				has: 'one',
				label: 'creator',
			},
			reverse: {
				on: '$users',
				has: 'many',
				label: 'created_congregations',
			},
		},
		districtsCity: {
			forward: {
				on: 'districts',
				has: 'one',
				label: 'city',
				required: true,
				onDelete: 'cascade',
			},
			reverse: {
				on: 'cities',
				has: 'many',
				label: 'districts',
			},
		},
		mapAssignmentsCongregation: {
			forward: {
				on: 'map_assignments',
				has: 'one',
				label: 'congregation',
				required: true,
				onDelete: 'cascade',
			},
			reverse: {
				on: 'congregations',
				has: 'many',
				label: 'map_assignments',
			},
		},
		mapAssignmentsMap: {
			forward: {
				on: 'map_assignments',
				has: 'one',
				label: 'map',
				required: true,
				onDelete: 'cascade',
			},
			reverse: {
				on: 'maps',
				has: 'many',
				label: 'history',
			},
		},
		mapAssignmentsPublisher: {
			forward: {
				on: 'map_assignments',
				has: 'one',
				label: 'publisher',
			},
			reverse: {
				on: 'publishers',
				has: 'many',
				label: 'map_history',
			},
		},
		mapsAssigned: {
			forward: {
				on: 'maps',
				has: 'one',
				label: 'assigned',
			},
			reverse: {
				on: 'publishers',
				has: 'many',
				label: 'maps',
			},
		},
		mapsCity: {
			forward: {
				on: 'maps',
				has: 'one',
				label: 'city',
				required: true,
				onDelete: 'cascade',
			},
			reverse: {
				on: 'cities',
				has: 'many',
				label: 'maps',
			},
		},
		mapsCongregation: {
			forward: {
				on: 'maps',
				has: 'one',
				label: 'congregation',
				required: true,
				onDelete: 'cascade',
			},
			reverse: {
				on: 'congregations',
				has: 'many',
				label: 'maps',
			},
		},
		phonesAssigned: {
			forward: {
				on: 'phones',
				has: 'one',
				label: 'assigned',
			},
			reverse: {
				on: 'publishers',
				has: 'many',
				label: 'phones',
			},
		},
		phonesCongregation: {
			forward: {
				on: 'phones',
				has: 'one',
				label: 'congregation',
				required: true,
				onDelete: 'cascade',
			},
			reverse: {
				on: 'congregations',
				has: 'many',
				label: 'phones',
			},
		},
		publishersCongregation: {
			forward: {
				on: 'publishers',
				has: 'one',
				label: 'congregation',
				onDelete: 'cascade',
			},
			reverse: {
				on: 'congregations',
				has: 'many',
				label: 'publishers',
			},
		},
		publishersUser: {
			forward: {
				on: 'publishers',
				has: 'one',
				label: 'user',
				required: true,
				onDelete: 'cascade',
			},
			reverse: {
				on: '$users',
				has: 'one',
				label: 'publisher',
			},
		},
		subscriptionsCongregation: {
			forward: {
				on: 'subscriptions',
				has: 'one',
				label: 'congregation',
				required: true,
				onDelete: 'cascade',
			},
			reverse: {
				on: 'congregations',
				has: 'one',
				label: 'subscription',
			},
		},
		subscriptionsUser: {
			forward: {
				on: 'subscriptions',
				has: 'one',
				label: 'user',
			},
			reverse: {
				on: '$users',
				has: 'one',
				label: 'subscription',
			},
		},
	},
	rooms: {},
})

// This helps TypeScript display nicer intellisense
type _AppSchema = typeof _schema
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface AppSchema extends _AppSchema {}
const schema: AppSchema = _schema

export type { AppSchema }
export default schema
