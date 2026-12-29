import Text from '@/components/text'
import Button from '@/components/button'
import S13Card from '@/components/s13-card'
import { FEATURES } from '@/constants/env'
import { useSession } from '@/contexts/session-provider'
import useAllMaps from '@/hooks/use-all-maps'
import { ConfirmRestore, useBackupRestore } from '@/hooks/use-backup-restore'
import usePhones from '@/hooks/use-phones'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { Map } from '@/interfaces'
import { formatPhone } from '@/utils/phone-number'
import * as Sharing from 'expo-sharing'
import { Stack } from 'expo-router'
import { Download, RotateCcw, Save } from 'lucide-react-native'
import { useState } from 'react'
import { ActivityIndicator, Alert, ScrollView, View } from 'react-native'
import { generatePDF } from 'react-native-html-to-pdf'

const ExportMaps = () => {
	const [generating, setGenerating] = useState(false)
	const { maps, loading: mapsLoading } = useAllMaps()
	const { phones, loading: phonesLoading } = usePhones()
	const loading = mapsLoading || phonesLoading
	const hasData = maps.length > 0 || phones.length > 0
	const { congregation } = useSession()
	const { colors } = useThemedColors()
	const { loading: backupLoading, operation, progress, error, createBackup, restoreBackup } = useBackupRestore()

	const createPDF = async () => {
		if (!congregation) return

		setGenerating(true)

		const groupedMaps: Record<string, Map[]> = maps.reduce(
			(acc, map) => {
				const city = map.city?.name || 'Sem cidade'
				if (!acc[city]) acc[city] = []
				acc[city].push(map as Map)
				return acc
			},
			{} as Record<string, Map[]>
		)

		let mapIndex = 1

		const htmlContent = `
			<html>
			<head>
				<style>
					body {
						font-family: Arial, sans-serif;
						padding: 16px;
					}
					h1, h2 {
						text-align: center;
						color: #333;
					}
					.section {
						margin-bottom: 20px;
						page-break-after: always;
					}
					.card {
						position: relative;
						border: 1px solid #ddd;
						padding: 10px;
						margin-bottom: 10px;
						border-radius: 5px;
						page-break-inside: avoid;
					}
					.card h2 {
						margin: 0;
						color: #333;
					}
					.card h3 {
						margin: 0;
						color: #333;
					}
					.card p {
						margin: 5px 0 0;
						color: #666;
					}
					.card .index {
						position: absolute;
						top: 5px;
						right: 10px;
						font-size: 12px;
						color: #666;
					}
					.card a {
						color: #1a73e8;
						text-decoration: none;
						font-size: 14px;
						margin-top: 5px;
						display: inline-block;
					}
				</style>
			</head>
			<body>
				<h1>Lista de mapas</h1>
				${Object.entries(groupedMaps)
					.map(
						([city, cityMaps]) => `
						<div class="section">
							<h2>${city}</h2>
							${cityMaps
								.map((map) => {
									const googleMapsLink = map.lat && map.lng ? `https://www.google.com/maps?q=${map.lat},${map.lng}` : null
									return `
								<div class="card">
									<span class="index">${mapIndex++}</span> <!-- Número do mapa -->
									<h3>${map.name || ''}</h3>
									<p>Endereço: ${map.address || ''}</p>
									<p>Bairro: ${map.district || ''}</p>
									<p>Observações: ${map.details || ''}</p>
									${googleMapsLink ? `<a href="${googleMapsLink}" target="_blank">${googleMapsLink}</a>` : ''}
								</div>
							`
								})
								.join('')}
						</div>
					`
					)
					.join('')}
				${
					phones.length > 0
						? `
						<div class="section">
							<h2>Telefones</h2>
							${phones
								.map(
									(phone, index) => `
								<div class="card">
									<span class="index">${index + 1}</span>
									<h3>${formatPhone(phone.number)}</h3>
								</div>
							`
								)
								.join('')}
						</div>
					`
						: ''
				}
			</body>
			</html>
		`

		try {
			const file = await generatePDF({
				html: htmlContent,
				fileName: `Mapas da congregação ${congregation.name}`,
				base64: true,
			})

			await Sharing.shareAsync(`file://${file.filePath}`, {
				mimeType: 'application/pdf',
				dialogTitle: 'Compartilhar PDF',
				UTI: 'com.adobe.pdf',
			})
		} catch (error) {
			console.error('Erro ao gerar PDF:', error)
		} finally {
			setGenerating(false)
		}
	}

	const confirmRestore: ConfirmRestore = (backup) =>
		new Promise((resolve) => {
			const historyWarning = backup.maps.some((map) => map.history)
				? ''
				: '\n\nEste backup não inclui o histórico de designações: o histórico atual, usado no S-13, será perdido.'
			Alert.alert(
				'Confirmar restauração',
				(backup.phones
					? `O backup contém ${backup.cities.length} cidade(s), ${backup.districts.length} bairro(s), ${backup.maps.length} mapa(s) e ${backup.phones.length} telefone(s). Todas as cidades, bairros, mapas e telefones atuais serão substituídos e as designações atuais serão perdidas. Esta ação não pode ser desfeita. Deseja continuar?`
					: `O backup contém ${backup.cities.length} cidade(s), ${backup.districts.length} bairro(s) e ${backup.maps.length} mapa(s). Todas as cidades, bairros e mapas atuais serão substituídos e as designações atuais serão perdidas. Os telefones atuais serão mantidos, pois este backup não inclui telefones. Esta ação não pode ser desfeita. Deseja continuar?`) +
					historyWarning,
				[
					{ text: 'Cancelar', style: 'cancel', onPress: () => resolve(false) },
					{ text: 'Restaurar', style: 'destructive', onPress: () => resolve(true) },
				],
				{ cancelable: true, onDismiss: () => resolve(false) }
			)
		})

	return (
		<View className="flex-1 bg-background">
			<Stack.Screen options={{ title: 'Exportar Mapas' }} />
			<ScrollView contentContainerStyle={{ padding: 16 }}>
				{/* Card 1 - Export PDF */}
				<View className="mb-4 rounded-xl border border-border bg-card p-4">
					<Text className="mb-1 font-semibold text-foreground">Exportar PDF</Text>
					<Text className="mb-4 font-regular text-sm text-foreground opacity-80">
						Exporta todos os mapas e telefones da congregação em formato PDF
					</Text>
					{loading && (
						<View className="items-center py-2">
							<ActivityIndicator size="small" color={colors.accent} />
							<Text className="mt-1 font-medium text-sm text-foreground">Carregando dados...</Text>
						</View>
					)}
					{!loading && !hasData && <Text className="text-sm text-foreground opacity-80">Não há mapas para exportar.</Text>}
					{!loading && hasData && (
						<Button
							loading={generating}
							onPress={createPDF}
							left={!generating ? <Download size={20} color="white" /> : undefined}>
							Exportar
						</Button>
					)}
				</View>

				<S13Card />

				{FEATURES.backup && (
					<>
						{/* Card 2 - Backup */}
						<View className="mb-4 rounded-xl border border-border bg-card p-4">
							<Text className="mb-1 font-semibold text-foreground">Backup</Text>
							<Text className="mb-4 text-sm text-foreground opacity-80">
								Salva todas as cidades, bairros, mapas e telefones em um arquivo .json que pode ser restaurado
								posteriormente
							</Text>
							<Button
								loading={operation === 'backup'}
								disabled={backupLoading}
								onPress={createBackup}
								left={!backupLoading ? <Save size={20} color="white" /> : undefined}>
								Fazer Backup
							</Button>
							{error?.operation === 'backup' && <Text className="mt-2 text-sm text-negative">{error.message}</Text>}
						</View>

						{/* Card 3 - Restore */}
						<View className="mb-4 rounded-xl border border-border bg-card p-4">
							<Text className="mb-1 font-semibold text-foreground">Restaurar Backup</Text>
							<Text className="mb-3 text-sm text-negative">
								Atenção: esta ação não pode ser desfeita. Todos os dados atuais serão substituídos pelo backup.
							</Text>
							{operation === 'restore' && progress && (
								<View className="mb-3 flex-row items-center gap-2">
									<ActivityIndicator size="small" color={colors.accent} />
									<Text className="text-sm text-foreground">{progress}</Text>
								</View>
							)}
							<Button
								variant="danger"
								loading={operation === 'restore' && !progress}
								disabled={backupLoading}
								onPress={() => restoreBackup(confirmRestore)}
								left={!backupLoading ? <RotateCcw size={20} color={colors.negative} /> : undefined}>
								Restaurar
							</Button>
							{error?.operation === 'restore' && <Text className="mt-2 text-sm text-negative">{error.message}</Text>}
						</View>
					</>
				)}
			</ScrollView>
		</View>
	)
}

export default ExportMaps
