import Text from '@/components/text'
import { useSession } from '@/contexts/session-provider'
import { useLimitCheck } from '@/hooks/use-limit-check'
import usePublishers from '@/hooks/use-publishers'
import useRequestPublishers from '@/hooks/use-request-publishers'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { publishersService } from '@/services/instantdb'
import { firstLetter } from '@/utils/first-letter'
import { Stack, useRouter } from 'expo-router'
import { CheckCircle, XCircle } from 'lucide-react-native'
import { useEffect, useMemo, useState } from 'react'
import { FlatList, RefreshControl, TouchableOpacity, View } from 'react-native'

const Publishers = () => {
	const router = useRouter()
	const { requestPublishers: publishers, loading, mutate } = useRequestPublishers()
	const { mutate: mutatePublishers } = usePublishers()
	const { checkPublisherLimit } = useLimitCheck()
	const [removedIds, setRemovedIds] = useState<string[]>([])
	const { colors } = useThemedColors()
	const { congregation } = useSession()

	const list = useMemo(() => publishers.filter((p) => !removedIds.includes(p.id)), [publishers, removedIds])

	const approve = async (publisherId: string) => {
		// Check if publisher limit is reached
		if (!checkPublisherLimit()) {
			return
		}

		try {
			setRemovedIds((prev) => [...prev, publisherId])

			await publishersService.updatePublisher(publisherId, {
				approved: true,
			})
		} catch (err) {
			console.error('Failed to approve publisher:', err)
			mutate()
		}
	}

	const deny = async (publisherId: string) => {
		if (!congregation) return

		try {
			setRemovedIds((prev) => [...prev, publisherId])

			await publishersService.updatePublisher(publisherId, {
				approved: false,
			})

			await publishersService.unlinkCongregation(publisherId, congregation.id)
		} catch (err) {
			console.error('Failed to deny publisher:', err)
			mutate()
		}
	}

	useEffect(() => {
		return () => {
			mutatePublishers()
		}
	}, [mutatePublishers])

	return (
		<View className="flex">
			<Stack.Screen options={{ title: 'Solicitações' }} />
			<View className="flex h-full w-full bg-background p-4">
				<FlatList
					data={list}
					keyExtractor={(item) => item.id}
					refreshControl={<RefreshControl onRefresh={mutate} refreshing={loading} />}
					contentContainerClassName="gap-2"
					showsVerticalScrollIndicator={false}
					renderItem={({ item }) => (
						<TouchableOpacity
							key={item.id}
							onPress={() =>
								router.push({
									pathname: `/admin/publishers/edit/${item.id}`,
									params: { data: JSON.stringify(item) },
								})
							}
							className="flex-row items-center rounded-xl bg-card px-4 py-3">
							<View className="mr-3 size-10 items-center justify-center rounded-full bg-border">
								<Text maxFontSizeMultiplier={1.2} className="font-bold text-lg text-foreground">
									{firstLetter(item.name)}
								</Text>
							</View>
							<View className="flex-1 flex-row items-center justify-between">
								<Text className="flex-1 font-semibold text-foreground">{item.name}</Text>
								<View className="flex-row">
									<TouchableOpacity
										onPress={() => approve(item.id)}
										accessibilityLabel="Aprovar"
										className="size-14 items-center justify-center">
										<CheckCircle size={30} color={colors.success[500]} />
									</TouchableOpacity>
									<TouchableOpacity
										onPress={() => deny(item.id)}
										accessibilityLabel="Recusar"
										className="size-14 items-center justify-center">
										<XCircle size={30} color={colors.negative} />
									</TouchableOpacity>
								</View>
							</View>
						</TouchableOpacity>
					)}
					ListEmptyComponent={
						<View className="flex-1 items-center justify-center py-8">
							<Text className="font-regular text-foreground opacity-80">Nenhuma solicitação pendente.</Text>
						</View>
					}
				/>
			</View>
		</View>
	)
}

export default Publishers
