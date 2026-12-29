/** Validation of the map name field, shown to the user as the map number (e.g. "12" or "Mapa 12"). */
export const mapNameRules = {
	required: 'Informe o número do mapa',
	validate: (value?: string) => /\d/.test(value ?? '') || 'Inclua pelo menos um número, por exemplo: Mapa 12',
}
