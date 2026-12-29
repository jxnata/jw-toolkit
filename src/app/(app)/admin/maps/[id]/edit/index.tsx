import FormScreen from '@/components/form-screen'
import Button from '@/components/button'
import Dropdown from '@/components/dropdown'
import Input from '@/components/input'
import SelectLocation from '@/components/select-location'
import { TAG_OPTIONS } from '@/constants/status-options'
import useCities from '@/hooks/use-cities'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { Map } from '@/interfaces'
import { EditMapReq } from '@/interfaces/api/maps'
import { error, success } from '@/messages/edit'
import { mapsService } from '@/services/instantdb'
import { getCoordinates } from '@/utils/get-coordinates'
import { getMapRegion } from '@/utils/get-map-region'
import { mapNameRules } from '@/utils/map-name-rules'
import { setCoordinates } from '@/utils/set-coordinates'
import { Stack, router, useLocalSearchParams } from 'expo-router'
import { MapPinPlus } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { Controller, SubmitHandler, useForm, useWatch } from 'react-hook-form'
import { Modal, TouchableOpacity, View } from 'react-native'

const EditMap = () => {
	const [modalVisible, setModalVisible] = useState(false)
	const { data } = useLocalSearchParams()
	const params = JSON.parse((data as string) || '{}') as Map
	const { cities } = useCities()
	const citiesList = cities.map((c) => ({ label: c.name, value: c.id }))
	const { colors } = useThemedColors()
	const defaultValues: EditMapReq | undefined = params
		? {
				name: params.name,
				address: params.address,
				district: params.district,
				details: params.details,
				city: params.city.id,
				coordinates: getCoordinates([params.lat, params.lng]),
				tag: params.tag,
			}
		: undefined

	const { control, formState, handleSubmit, setValue, trigger } = useForm<EditMapReq>({ mode: 'onChange', defaultValues })

	// Maps saved before the rule may have no number: show why the save button is disabled
	useEffect(() => {
		trigger('name')
	}, [trigger])

	const coordinates = useWatch({ control, name: 'coordinates' })

	const toggleMap = () => {
		setModalVisible((old) => !old)
	}

	const save: SubmitHandler<EditMapReq> = async (data) => {
		const [lat, lng] = setCoordinates(data.coordinates)

		if (lat === 0 || lng === 0) {
			error('mapa, coordenadas inválidas')
			return
		}

		try {
			await mapsService.updateMap(
				params.id,
				{
					name: data.name,
					address: data.address,
					district: data.district,
					details: data.details,
					lat,
					lng,
					tag: data.tag,
				},
				data.city ? { city: data.city } : undefined
			)

			success('mapa')

			router.back()
		} catch (err) {
			error('mapa')
			console.error('Failed to update map:', err)
		}
	}

	return (
		<FormScreen>
			<Stack.Screen options={{ title: 'Editar Mapa' }} />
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
								defaultValue={value}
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
				rules={{ required: false }}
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
			<Button disabled={!formState.isValid} loading={formState.isSubmitting} onPress={handleSubmit(save)} className="mt-4">
				Salvar
			</Button>
		</FormScreen>
	)
}

export default EditMap
