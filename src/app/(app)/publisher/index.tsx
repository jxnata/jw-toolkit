import Text from '@/components/text'
import AssignmentItem from '@/components/assignment-item'
import MapGroupItem from '@/components/map-group-item'
import MyPhonesSection from '@/components/my-phones-section'
import SkeletonItem from '@/components/skeleton-item'
import { storage } from '@/database/index'
import { useLocation } from '@/hooks/use-location'
import useMyAssignments from '@/hooks/use-my-assignments'
import useMyPhones from '@/hooks/use-my-phones'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { MapGroup } from '@/utils/group-maps'
import { Redirect, Stack, useRouter } from 'expo-router'
import { Map, UserCircle2 } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { FlatList, Pressable, RefreshControl, View } from 'react-native'
import Animated, { FadeInDown } from 'react-native-reanimated'

const PublisherHome = () => {
	const router = useRouter()
	const { location } = useLocation()
	const { grouped, loading, mutate } = useMyAssignments()
	const { phones } = useMyPhones()
	const { colors } = useThemedColors()
	const [privacyAccepted] = useState<boolean>(() => storage.getBoolean('privacy.policy.accepted') ?? false)

	useEffect(() => {
		if (!privacyAccepted) {
			router.replace('/privacy-policy')
		}
	}, [privacyAccepted, router])

	const HeaderRight = () => (
		<View className="flex flex-row items-center justify-center gap-[15px]">
			<Pressable onPress={() => router.push('/publisher/me')}>
				<UserCircle2 size={24} color={colors.foreground} />
			</Pressable>
		</View>
	)

	if (!privacyAccepted) {
		return <Redirect href="/privacy-blocked" />
	}

	return (
		<Animated.View className="flex" entering={FadeInDown}>
			<Stack.Screen options={{ title: 'Minhas designações', headerRight: HeaderRight }} />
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
								onPress={(phone) => router.push(`/publisher/phone/${phone.id}`)}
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
												pathname: `/publisher/assignment/group/${group.group_code}`,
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
											pathname: `/publisher/assignment/${assignment.id}`,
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
		</Animated.View>
	)
}

export default PublisherHome
