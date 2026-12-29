import Text from '@/components/text'
import AssignmentItem from '@/components/assignment-item'
import MapGroupItem from '@/components/map-group-item'
import MyPhonesSection from '@/components/my-phones-section'
import SkeletonItem from '@/components/skeleton-item'
import { useLocation } from '@/hooks/use-location'
import useMyAssignments from '@/hooks/use-my-assignments'
import useMyPhones from '@/hooks/use-my-phones'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { MapGroup } from '@/utils/group-maps'
import { Stack, useRouter } from 'expo-router'
import { Map } from 'lucide-react-native'
import { FlatList, RefreshControl, View } from 'react-native'

const MyAssignments = () => {
	const router = useRouter()
	const { location } = useLocation()
	const { grouped, loading, mutate } = useMyAssignments()
	const { phones } = useMyPhones()
	const { colors } = useThemedColors()

	return (
		<View className="flex">
			<Stack.Screen options={{ title: 'Minhas designações' }} />
			<View className="flex h-full w-full bg-background">
				{loading && !grouped.length ? (
					<FlatList
						data={Array.from({ length: 8 }, (_, index) => index + 1)}
						keyExtractor={(item) => String(item)}
						renderItem={() => <SkeletonItem height={100} />}
					/>
				) : (
					<FlatList
						contentContainerClassName="pt-2 pb-10"
						data={grouped}
						keyExtractor={(item) => item.group_code}
						refreshControl={<RefreshControl onRefresh={mutate} refreshing={loading} />}
						ListHeaderComponent={
							<MyPhonesSection
								phones={phones}
								hasMaps={grouped.length > 0}
								onPress={(phone) => router.push(`/admin/my-assignments/phone/${phone.id}`)}
							/>
						}
						renderItem={({ item: group }: { item: MapGroup }) => {
							if (group.maps.length > 1) {
								return (
									<MapGroupItem
										group={group}
										location={location}
										onPress={() =>
											router.push({
												pathname: `/admin/my-assignments/group/${group.group_code}`,
											})
										}
									/>
								)
							}
							const assignment = group.maps[0]
							return (
								<AssignmentItem
									key={assignment.id}
									map={assignment}
									location={location}
									hidePublisher
									onPress={() =>
										router.push({
											pathname: `/admin/my-assignments/${assignment.id}`,
											params: { data: JSON.stringify({ ...assignment }) },
										})
									}
								/>
							)
						}}
						ListEmptyComponent={
							phones.length ? undefined : (
								<View className="flex flex-col items-center justify-center gap-3 pt-8">
									<Map size={48} color={colors.border} strokeWidth={1.5} />
									<Text className="px-3 text-center font-regular text-foreground opacity-80">
										Nenhuma designação até agora.{'\n'}Seus mapas serão exibidos aqui quando você receber uma
										designação.
									</Text>
								</View>
							)
						}
					/>
				)}
			</View>
		</View>
	)
}

export default MyAssignments
