import { escapeHtml } from '@/utils/escape-html'
import { groupBy, uniq } from 'lodash'

type DateValue = string | number

export interface S13Map {
	id: string
	name: string
	visited?: DateValue | null
	visited_by?: string | null
	city?: { name: string } | null
	assigned?: { id: string; name: string } | null
}

export interface S13Record {
	id: string
	publisher_name: string
	assigned_at: DateValue
	completed_at?: DateValue | null
	previous_visit?: DateValue | null
	map?: { id: string } | null
	publisher?: { id: string } | null
}

export interface S13Entry {
	name: string
	assigned: number | null
	completed: number | null
}

export interface S13Row {
	territory: string
	city: string | null
	lastCompleted: number | null
	entries: S13Entry[]
}

const ENTRIES_PER_ROW = 4
const ROWS_PER_PAGE = 20
// First service year with assignment history
const FIRST_SERVICE_YEAR = 2027

const time = (value?: DateValue | null) => (value == null ? null : new Date(value).getTime())

// The service year runs from September to August and is named after the year it ends in
export const currentServiceYear = (now = new Date()) => now.getFullYear() + (now.getMonth() >= 8 ? 1 : 0)

export const serviceYearRange = (year: number) => ({ start: new Date(year - 1, 8, 1), end: new Date(year, 8, 1) })

export const serviceYearOptions = (now = new Date()) => {
	const current = currentServiceYear(now)
	return Array.from({ length: Math.max(current - FIRST_SERVICE_YEAR, 0) + 1 }, (_, index) => current - index)
}

export const latestRecord = <T extends { assigned_at: DateValue }>(records: T[]): T | undefined =>
	records.reduce<T | undefined>(
		(latest, record) => (!latest || time(record.assigned_at)! > time(latest.assigned_at)! ? record : latest),
		undefined
	)

// Maps are usually named like "Mapa A12": only the code fits the narrow column of the form
const territoryNumber = (name: string) => name.trim().replace(/^mapa\s+/i, '')

const buildMapEntries = (map: S13Map, records: S13Record[], year: number, now: Date) => {
	const { start, end } = serviceYearRange(year)
	const inYear = (value: number | null) => value !== null && value >= start.getTime() && value < end.getTime()

	// An open record only counts while the map is still with that publisher: otherwise it was returned without a visit
	const latest = latestRecord(records)
	const current =
		latest && map.assigned && time(latest.completed_at) === null && latest.publisher?.id === map.assigned.id ? latest : undefined

	const valid = records
		.filter((record) => time(record.completed_at) !== null || record === current)
		.sort((a, b) => time(a.assigned_at)! - time(b.assigned_at)!)

	const entries: S13Entry[] = valid.map((record) => ({
		name: record.publisher_name,
		assigned: time(record.assigned_at),
		completed: time(record.completed_at),
	}))

	// Maps assigned before the history existed have no record: use what the map itself knows
	const visited = time(map.visited)
	const hasVisitRecord = valid.some((record) => time(record.completed_at) === visited)
	if (inYear(visited) && !hasVisitRecord) {
		entries.push({ name: map.visited_by ?? '', assigned: null, completed: visited })
	}
	entries.sort((a, b) => (a.assigned ?? a.completed)! - (b.assigned ?? b.completed)!)
	if (map.assigned && !current && year === currentServiceYear(now)) {
		entries.push({ name: map.assigned.name, assigned: null, completed: null })
	}

	const previous = [visited, ...valid.map((record) => time(record.previous_visit))].filter(
		(value): value is number => value !== null && value < start.getTime()
	)

	return { entries, lastCompleted: previous.length ? Math.max(...previous) : null }
}

export const buildS13Rows = (maps: S13Map[], records: S13Record[], year: number, now = new Date()): S13Row[] => {
	const recordsByMap = groupBy(records, (record) => record.map?.id)
	const citiesByName = groupBy(maps, (map) => map.name)
	const compare = (a = '', b = '') => a.localeCompare(b, 'pt-BR', { numeric: true })

	return [...maps]
		.sort((a, b) => compare(a.city?.name, b.city?.name) || compare(a.name, b.name))
		.flatMap((map) => {
			const { entries, lastCompleted } = buildMapEntries(map, recordsByMap[map.id] ?? [], year, now)
			// The city is only needed to tell apart maps with the same name
			const isAmbiguous = uniq(citiesByName[map.name].map((other) => other.city?.name)).length > 1

			// A map with more assignments than the form has columns continues on the next line
			return Array.from({ length: Math.max(Math.ceil(entries.length / ENTRIES_PER_ROW), 1) }, (_, index) => ({
				territory: territoryNumber(map.name),
				city: isAmbiguous ? (map.city?.name ?? null) : null,
				lastCompleted: index === 0 ? lastCompleted : null,
				entries: entries.slice(index * ENTRIES_PER_ROW, (index + 1) * ENTRIES_PER_ROW),
			}))
		})
}

const pad = (value: number) => String(value).padStart(2, '0')

const formatCell = (value?: number | null) => {
	if (value == null) return ''
	const date = new Date(value)
	return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`
}

const columns = Array.from({ length: ENTRIES_PER_ROW }, (_, index) => index)

const headerHtml = `
	<tr class="head">
		<td class="terr" rowspan="2">Terr.<br />n.º</td>
		<td class="last" rowspan="2">Última data concluída*</td>
		${columns.map(() => '<td class="name" colspan="2">Designado para</td>').join('')}
	</tr>
	<tr class="head dates">
		${columns.map(() => '<td class="start">Data da designação</td><td class="end">Data da conclusão</td>').join('')}
	</tr>`

const rowHtml = (row?: S13Row) => `
	<tr>
		<td class="terr" rowspan="2"><div class="terr-name${(row?.territory.length ?? 0) > 6 ? ' small' : ''}">${escapeHtml(row?.territory)}</div>${
			row?.city ? `<div class="city">${escapeHtml(row.city)}</div>` : ''
		}</td>
		<td class="last" rowspan="2">${formatCell(row?.lastCompleted)}</td>
		${columns.map((index) => `<td class="name" colspan="2"><div${(row?.entries[index]?.name.length ?? 0) > 22 ? ' class="long"' : ''}>${escapeHtml(row?.entries[index]?.name)}</div></td>`).join('')}
	</tr>
	<tr class="dates">
		${columns
			.map(
				(index) =>
					`<td class="start">${formatCell(row?.entries[index]?.assigned)}</td><td class="end">${formatCell(row?.entries[index]?.completed)}</td>`
			)
			.join('')}
	</tr>`

// A4, in points
export const S13_PAGE = { width: 595, height: 842 }

// Same layout as the official S-13 form (S-13-T 01/22): 20 territories per page, 4 assignments per territory
// Sizes are in points; `pxPerPoint` is how many CSS pixels the platform prints in one point
export const buildS13Html = (rows: S13Row[], year: number, pxPerPoint = 1) => {
	const toPixels = (css: string) => css.replace(/([\d.]+)pt/g, (_, points) => `${Number((points * pxPerPoint).toFixed(3))}px`)
	const pages = Array.from({ length: Math.max(Math.ceil(rows.length / ROWS_PER_PAGE), 1) }, (_, page) =>
		Array.from({ length: ROWS_PER_PAGE }, (__, index) => rows[page * ROWS_PER_PAGE + index])
	)

	return `
		<html>
		<head>
			<meta charset="utf-8" />
			<style>${toPixels(`
				@page { size: A4; margin: 0; }
				* { box-sizing: border-box; }
				html, body { margin: 0; padding: 0; background: #fff; }
				body { font-family: Arial, Helvetica, sans-serif; color: #000; -webkit-text-size-adjust: 100%; -webkit-print-color-adjust: exact; }
				.page { position: relative; width: 594pt; height: 840pt; padding: 54pt 35pt 0; overflow: hidden; page-break-after: always; }
				.page:last-child { page-break-after: auto; }
				h1 { margin: 0 0 14pt; font-size: 14pt; line-height: 16pt; text-align: center; }
				.year { margin-bottom: 11pt; font-size: 12pt; line-height: 16pt; font-weight: bold; }
				.year span { display: inline-block; width: 55pt; border-bottom: 1pt solid #000; text-align: center; }
				table { width: 525pt; border-collapse: collapse; table-layout: fixed; border: 3pt solid #000; }
				.terr-col { width: 35pt; }
				.last-col { width: 64pt; }
				td { height: 15pt; padding: 0 1pt; border: 0.8pt solid #000; font-size: 8.5pt; line-height: 12pt; text-align: center; vertical-align: middle; overflow: hidden; }
				tr > td.name, tr > td.terr, tr > td.last { border-top-width: 1.5pt; }
				td.last { border-right-width: 3pt; }
				td.name, td.end { border-right-width: 1.5pt; }
				td.name div { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
				td.name div.long { font-size: 6.5pt; }
				.terr-name { max-height: 24pt; overflow: hidden; font-size: 10pt; overflow-wrap: anywhere; }
				.terr-name.small { font-size: 6.5pt; line-height: 8pt; }
				.city { overflow: hidden; font-size: 5pt; line-height: 6pt; white-space: nowrap; text-overflow: ellipsis; }
				.head td { height: 15pt; background: #d9d9d9; color: #404040; font-size: 9pt; }
				.head.dates td { height: 22pt; font-size: 8pt; line-height: 9pt; }
				.note { margin: 6pt 0 0; font-size: 10pt; line-height: 12pt; }
				.form { position: absolute; bottom: 34pt; left: 35pt; font-size: 9pt; }
			`)}</style>
		</head>
		<body>${pages
			.map(
				(page) => `
			<div class="page">
				<h1>REGISTRO DE DESIGNAÇÃO DE TERRITÓRIO</h1>
				<div class="year">Ano de Serviço: <span>${year}</span></div>
				<table>
					<colgroup><col class="terr-col" /><col class="last-col" />${columns.map(() => '<col /><col />').join('')}</colgroup>
					${headerHtml}
					${page.map(rowHtml).join('')}
				</table>
				<p class="note">*Ao iniciar uma nova folha, use esta coluna para registrar a data em que cada território foi concluído pela última vez.</p>
				<div class="form">S-13-T&nbsp;&nbsp;01/22</div>
			</div>`
			)
			.join('')}
		</body>
		</html>
	`
}
