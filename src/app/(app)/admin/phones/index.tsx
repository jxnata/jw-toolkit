import Text from '@/components/text'
import Dropdown from '@/components/dropdown'
import FilterChip from '@/components/filter-chip'
import Input from '@/components/input'
import PhoneItem from '@/components/phone-item'
import SkeletonItem from '@/components/skeleton-item'
import usePhones, { PhoneStatus } from '@/hooks/use-phones'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { Stack, useRouter } from 'expo-router'
import { FilterIcon, PlusCircle } from 'lucide-react-native'
import { useState } from 'react'
import { FlatList, TouchableOpacity, View } from 'react-native'
import { useDebounce } from 'use-debounce'

const statusList = [
	{ label: 'Todos', value: '' },
	{ label: 'Designados', value: 'assigned' },
	{ label: 'Livres', value: 'unassigned' },
]

const Phones = () => {
	const router = useRouter()
	const { colors } = useThemedColors()
	const [searchInput, setSearchInput] = useState('')
	const [status, setStatus] = useState<PhoneStatus>('')
	const [search] = useDebounce(searchInput, 500)

	const { phones, loading, total } = usePhones({ search, status })

	const selectedStatus = statusList.find((s) => s.value === status)?.label

	const HeaderRight = () => (
		<TouchableOpacity onPress={() => router.push('/admin/phones/add')} className="mx-2">
			<PlusCircle size={24} color={colors.foreground} />
		</TouchableOpacity>
	)

	// Scrolls with the list: with big fonts the filters would take half of the screen
	const listHeader = (
		<>
			<View className="flex-row flex-wrap items-center justify-between gap-2 px-4 pb-3 pt-2">
				<Dropdown
					label="Status"
					placeholder="Todos"
					options={statusList}
					selectedValue={status}
					onValueChange={setStatus}
					TriggerComponent={<FilterChip icon={FilterIcon}>{selectedStatus}</FilterChip>}
				/>
				<Text className="font-medium text-sm text-foreground opacity-80">{total} telefones</Text>
			</View>
			<View className="px-4">
				<Input
					autoCorrect={false}
					placeholder="Buscar por número"
					keyboardType="phone-pad"
					onChangeText={setSearchInput}
					value={searchInput}
					clearButtonMode="always"
				/>
			</View>
		</>
	)

	return (
		<View className="flex-1 bg-background">
			<Stack.Screen options={{ title: 'Telefones', headerRight: HeaderRight }} />
			{/* A single list, so the search input keeps the focus while the results load */}
			<FlatList
				ListHeaderComponent={listHeader}
				data={phones}
				keyExtractor={(item) => item.id}
				showsVerticalScrollIndicator={false}
				keyboardShouldPersistTaps="handled"
				ListFooterComponent={<View className="h-14" />}
				ListEmptyComponent={
					loading ? (
						<>
							{Array.from({ length: 8 }, (_, index) => (
								<SkeletonItem key={index} height={100} />
							))}
						</>
					) : (
						<View className="items-center justify-center py-8">
							<Text className="font-regular text-foreground opacity-80">Nenhum telefone encontrado</Text>
						</View>
					)
				}
				renderItem={({ item }) => <PhoneItem phone={item} onPress={() => router.push(`/admin/phones/${item.id}`)} />}
			/>
		</View>
	)
}

export default Phones
