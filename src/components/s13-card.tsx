import Text from '@/components/text'
import Button from '@/components/button'
import Dropdown from '@/components/dropdown'
import { useSession } from '@/contexts/session-provider'
import { offline } from '@/messages/offline'
import { mapAssignmentsService } from '@/services/instantdb'
import { isOfflineError } from '@/utils/is-offline-error'
import { buildS13Html, buildS13Rows, S13_PAGE, serviceYearOptions } from '@/utils/s13'
import * as Sharing from 'expo-sharing'
import { FileDown } from 'lucide-react-native'
import { useState } from 'react'
import { Platform, View } from 'react-native'
import { generatePDF } from 'react-native-html-to-pdf'
import Toast from 'react-native-toast-message'

// iOS prints web content at 0.8 points per CSS pixel; Android follows the standard 96 dpi
const PX_PER_POINT = Platform.OS === 'ios' ? 1.25 : 96 / 72

const S13Card = () => {
	const { congregation } = useSession()
	const years = serviceYearOptions()
	const [year, setYear] = useState(years[0])
	const [generating, setGenerating] = useState(false)

	const exportS13 = async () => {
		if (!congregation || generating) return

		setGenerating(true)
		try {
			const { maps, records } = await mapAssignmentsService.fetchS13Data(congregation.id, year)
			if (maps.length === 0) {
				Toast.show({ type: 'info', text1: 'S-13', text2: 'Não há mapas para exportar.' })
				return
			}

			const file = await generatePDF({
				html: buildS13Html(buildS13Rows(maps, records, year), year, PX_PER_POINT),
				fileName: `S-13 ${year}`,
				bgColor: '#FFFFFF',
				padding: 0,
				shouldPrintBackgrounds: true,
				...S13_PAGE,
			})

			await Sharing.shareAsync(`file://${file.filePath}`, {
				mimeType: 'application/pdf',
				dialogTitle: 'Compartilhar S-13',
				UTI: 'com.adobe.pdf',
			})
		} catch (err) {
			if (isOfflineError(err)) return offline()
			Toast.show({ type: 'error', text1: 'Erro', text2: 'Erro ao gerar o S-13' })
			console.error('Failed to export S-13:', err)
		} finally {
			setGenerating(false)
		}
	}

	return (
		<View className="mb-4 rounded-xl border border-border bg-card p-4">
			<Text className="mb-1 font-semibold text-foreground">Registro de designação (S-13)</Text>
			<Text className="mb-4 font-regular text-sm text-foreground opacity-80">
				Gera o S-13 preenchido com as designações dos mapas no ano de serviço
			</Text>
			<Dropdown
				label="Ano de serviço"
				placeholder="Selecione o ano..."
				options={years.map((value) => ({ label: String(value), value: String(value) }))}
				selectedValue={String(year)}
				onValueChange={(value: string) => setYear(Number(value))}
			/>
			<Button loading={generating} onPress={exportS13} left={!generating ? <FileDown size={20} color="white" /> : undefined}>
				Gerar S-13
			</Button>
		</View>
	)
}

export default S13Card
