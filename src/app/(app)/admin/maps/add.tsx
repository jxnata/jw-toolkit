import FormScreen from '@/components/form-screen'
import Button from '@/components/button'
import Dropdown from '@/components/dropdown'
import Input from '@/components/input'
import SelectLocation from '@/components/select-location'
import { TAG_OPTIONS } from '@/constants/status-options'
import { useSession } from '@/contexts/session-provider'
import useCities from '@/hooks/use-cities'
import { useLimitCheck } from '@/hooks/use-limit-check'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { AddMapReq } from '@/interfaces/api/maps'
import { error, success } from '@/messages/add'
import { mapsService } from '@/services/instantdb'
import { getCoordinates } from '@/utils/get-coordinates'
import { getMapRegion } from '@/utils/get-map-region'
import { mapNameRules } from '@/utils/map-name-rules'
import { setCoordinates } from '@/utils/set-coordinates'
import { Stack, router } from 'expo-router'
import { MapPinPlus, Save } from 'lucide-react-native'
import { useState } from 'react'
import { Controller, SubmitHandler, useForm, useWatch } from 'react-hook-form'
import { Modal, TouchableOpacity, View } from 'react-native'

const AddMap = () => {
	const [modalVisible, setModalVisible] = useState(false)
	const { cities } = useCities()
	const { congregation } = useSession()
	const { checkMapLimit } = useLimitCheck()
	const { control, formState, handleSubmit, setValue } = useForm<AddMapReq>({ mode: 'onTouched' })
	const { colors } = useThemedColors()

	const coordinates = useWatch({ control, name: 'coordinates' })

	const citiesList = cities.map((c) => ({ label: c.name, value: c.id }))

	const toggleMap = () => {
		setModalVisible((old) => !old)
	}

	const save: SubmitHandler<AddMapReq> = async (data) => {
		if (!congregation) return

		if (!checkMapLimit()) {
			return
		}

		const [lat, lng] = setCoordinates(data.coordinates)

		if (lat === 0 && lng === 0) {
			error('mapa, coordenadas inválidas')
			return
		}

		try {
			await mapsService.createMap({
				name: data.name,
				address: data.address,
				district: data.district,
				details: data.details,
				lat,
				lng,
				tag: data.tag,
				cityId: data.city,
				congregationId: congregation.id,
			})

			success('mapa')
			router.back()
		} catch (err) {
			error('mapa')
			console.error('Failed to create map:', err)
		}
	}

	return (
		<FormScreen>
			<Stack.Screen options={{ title: 'Novo Mapa' }} />
			<Controller
				control={control}
				rules={mapNameRules}
				name="name"
				render={({ field: { onChange, onBlur, value }, fieldState }) => (
					<Input
						label="Número do Mapa"
						placeholder="Ex: Mapa 12"
						onBlur={onBlur}
						onChangeText={onChange}
						value={value}
						error={fieldState.error}
						editable={!formState.isSubmitting}
					/>
				)}
			/>
			<Controller
				control={control}
				rules={{ required: true }}
				name="address"
				render={({ field: { onChange, onBlur, value } }) => (
					<Input
						label="Endereço"
						placeholder="Endereço"
						onBlur={onBlur}
						onChangeText={onChange}
						value={value}
						editable={!formState.isSubmitting}
					/>
				)}
			/>
			<Controller
				control={control}
				rules={{ required: false }}
				name="district"
				render={({ field: { onChange, onBlur, value } }) => (
					<Input
						label="Bairro"
						placeholder="Bairro"
						onBlur={onBlur}
						onChangeText={onChange}
						value={value}
						editable={!formState.isSubmitting}
					/>
				)}
			/>
			<Controller
				control={control}
				rules={{ required: false }}
				name="details"
				render={({ field: { onChange, onBlur, value } }) => (
					<Input
						label="Detalhes"
						placeholder="Detalhes ou observações"
						onBlur={onBlur}
						onChangeText={onChange}
						value={value}
						editable={!formState.isSubmitting}
					/>
				)}
			/>
			<View className="flex-row items-end gap-2">
				<View className="flex-1">
					<Controller
						control={control}
						rules={{ required: true }}
						name="coordinates"
						render={({ field: { onChange, onBlur, value } }) => (
							<Input
								label="Coordenadas"
								placeholder="Coordenadas"
								onBlur={onBlur}
								onChangeText={onChange}
								value={value}
								editable={!formState.isSubmitting}
							/>
						)}
					/>
				</View>
				<TouchableOpacity
					onPress={toggleMap}
					accessibilityLabel="Selecionar no mapa"
					className="mb-3 size-[54px] items-center justify-center rounded-xl border border-border bg-card">
					<MapPinPlus size={24} color={colors.accent} />
				</TouchableOpacity>
			</View>
			<Controller
				control={control}
				rules={{ required: true }}
				name="city"
				render={({ field: { onChange, onBlur, value } }) => (
					<Dropdown
						label="Cidade"
						placeholder="Selecione uma cidade..."
						options={citiesList}
						selectedValue={value}
						onValueChange={onChange}
					/>
				)}
			/>
			<Controller
				control={control}
				name="tag"
				render={({ field: { onChange, onBlur, value } }) => (
					<Dropdown
						label="Status"
						placeholder="Selecione um status..."
						options={TAG_OPTIONS}
						selectedValue={value}
						onValueChange={onChange}
					/>
				)}
			/>

			<Modal animationType="slide" transparent visible={modalVisible} onRequestClose={toggleMap}>
				<SelectLocation
					onSelect={(coord) => setValue('coordinates', getCoordinates(coord))}
					onClose={toggleMap}
					initial={coordinates ? { coordinates: getMapRegion(setCoordinates(coordinates)) } : undefined}
				/>
			</Modal>
			<Button
				disabled={!formState.isValid}
				loading={formState.isSubmitting}
				onPress={handleSubmit(save)}
				className="mt-4"
				left={<Save size={16} color="#ffffff" />}>
				Salvar
			</Button>
		</FormScreen>
	)
}

export default AddMap
