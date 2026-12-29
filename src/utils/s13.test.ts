import { buildS13Html, buildS13Rows, currentServiceYear, S13Map, S13Record, serviceYearOptions } from './s13'

const NOW = new Date(2026, 11, 28)
const day = (year: number, month: number, date: number) => new Date(year, month - 1, date, 12).getTime()

const makeMap = (overrides: Partial<S13Map> = {}): S13Map => ({ id: 'm1', name: '1', city: { name: 'Campinas' }, ...overrides })
const makeRecord = (overrides: Partial<S13Record> = {}): S13Record => ({
	id: 'r1',
	publisher_name: 'Ana',
	assigned_at: day(2026, 10, 1),
	map: { id: 'm1' },
	publisher: { id: 'p1' },
	...overrides,
})
const rowsOf = (maps: S13Map[], records: S13Record[] = [], year = 2027) => buildS13Rows(maps, records, year, NOW)

describe('service year', () => {
	it('starts in September and is named after the year it ends in', () => {
		expect(currentServiceYear(new Date(2026, 7, 31))).toBe(2026)
		expect(currentServiceYear(new Date(2026, 8, 1))).toBe(2027)
	})

	it('offers every year since the history exists, newest first', () => {
		expect(serviceYearOptions(NOW)).toEqual([2027])
		expect(serviceYearOptions(new Date(2028, 9, 1))).toEqual([2029, 2028, 2027])
	})
})

describe('buildS13Rows', () => {
	it('lists completed and current assignments in order, with the last date before the year', () => {
		const map = makeMap({ visited: day(2026, 10, 20), assigned: { id: 'p2', name: 'Bia' } })
		const [row] = rowsOf(
			[map],
			[
				makeRecord({
					id: 'r2',
					publisher_name: 'Bia',
					publisher: { id: 'p2' },
					assigned_at: day(2026, 11, 1),
					previous_visit: day(2026, 10, 20),
				}),
				makeRecord({ completed_at: day(2026, 10, 20), previous_visit: day(2026, 5, 5) }),
			]
		)
		expect(row.lastCompleted).toBe(day(2026, 5, 5))
		expect(row.entries).toEqual([
			{ name: 'Ana', assigned: day(2026, 10, 1), completed: day(2026, 10, 20) },
			{ name: 'Bia', assigned: day(2026, 11, 1), completed: null },
		])
	})

	it('ignores assignments that were removed or returned without a visit', () => {
		expect(rowsOf([makeMap()], [makeRecord()])[0].entries).toEqual([])
		expect(rowsOf([makeMap()], [makeRecord({ publisher: undefined })])[0].entries).toEqual([])
	})

	it('uses the last visit and the current publisher of maps without records', () => {
		const assigned = { id: 'p1', name: 'Ana' }
		expect(rowsOf([makeMap({ visited: day(2026, 3, 1), visited_by: 'Caio', assigned })])[0]).toMatchObject({
			lastCompleted: day(2026, 3, 1),
			entries: [{ name: 'Ana', assigned: null, completed: null }],
		})
		expect(rowsOf([makeMap({ visited: day(2026, 9, 10), visited_by: 'Caio' })])[0]).toMatchObject({
			lastCompleted: null,
			entries: [{ name: 'Caio', assigned: null, completed: day(2026, 9, 10) }],
		})
	})

	it('continues on another line after 4 assignments', () => {
		const records = [1, 2, 3, 4, 5].map((n) =>
			makeRecord({ id: `r${n}`, assigned_at: day(2026, 10, n), completed_at: day(2026, 10, n + 1), previous_visit: day(2026, 1, 1) })
		)
		const rows = rowsOf([makeMap()], records)
		expect(rows.map((row) => row.entries.length)).toEqual([4, 1])
		expect(rows.map((row) => row.lastCompleted)).toEqual([day(2026, 1, 1), null])
	})

	it('sorts naturally and shows the city only for repeated names', () => {
		const rows = rowsOf([
			makeMap({ id: 'a', name: '10' }),
			makeMap({ id: 'b', name: '2' }),
			makeMap({ id: 'c', name: '2', city: { name: 'Valinhos' } }),
		])
		expect(rows.map((row) => [row.territory, row.city])).toEqual([
			['2', 'Campinas'],
			['10', null],
			['2', 'Valinhos'],
		])
	})
})

describe('territory number', () => {
	it('drops the "Mapa" prefix and sorts the codes naturally', () => {
		const names = ['Mapa C04', 'Mapa A12', 'Mapa A2', 'mapa B1', 'Mapa']
		const rows = rowsOf(names.map((name) => makeMap({ id: name, name })))
		expect(rows.map((row) => row.territory)).toEqual(['Mapa', 'A2', 'A12', 'B1', 'C04'])
	})
})

describe('buildS13Html', () => {
	it('fills pages of 20 territories and escapes user content', () => {
		const maps = Array.from({ length: 21 }, (_, index) => makeMap({ id: `m${index}`, name: index ? String(index) : '<b>' }))
		const html = buildS13Html(rowsOf(maps), 2027)
		expect(html.match(/class="page"/g)).toHaveLength(2)
		expect(html.match(/class="terr" rowspan/g)).toHaveLength(2 + 40)
		expect(html).toContain('&lt;b&gt;')
		expect(html).toContain('<span>2027</span>')
	})
})
