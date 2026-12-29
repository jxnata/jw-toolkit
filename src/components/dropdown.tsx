import Text from '@/components/text'
import { useFontScale } from '@/hooks/use-font-scale'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { CheckCircle, ChevronDown, Circle, LucideIcon, RefreshCcw, X } from 'lucide-react-native'
import React, { useState } from 'react'
import { ActivityIndicator, FlatList, Modal, Pressable, TouchableOpacity, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

type Option = {
	label: string
	value: string
	// Shown in white over the background color class
	icon?: LucideIcon
	color?: string
}

const OptionBadge = ({ icon: Icon, color = 'bg-stone-500' }: Option) => {
	const { scaled } = useFontScale()

	if (!Icon) return null

	return (
		<View className={`rounded-full p-2 ${color}`}>
			<Icon size={scaled(18)} strokeWidth={2.5} color="white" />
		</View>
	)
}

type Props = {
	selectedValue: string | undefined
	options: Option[]
	label?: string
	placeholder: string
	disabled?: boolean
	onValueChange: (value: any) => void
	footerComponent?: React.ReactNode
	onRefresh?: () => Promise<unknown>
	TriggerComponent?: React.ReactNode
}

const Dropdown = ({
	selectedValue,
	options,
	label,
	placeholder,
	disabled = false,
	onValueChange,
	footerComponent,
	onRefresh,
	TriggerComponent = null,
}: Props) => {
	const [open, setOpen] = useState(false)
	const [isRefreshing, setIsRefreshing] = useState(false)
	const { colors } = useThemedColors()
	const { large, scaled } = useFontScale()
	const { height } = useWindowDimensions()
	const insets = useSafeAreaInsets()

	const toggle = () => {
		setOpen((old) => !old)
	}

	const handleRefresh = async () => {
		if (!onRefresh || isRefreshing) return
		setIsRefreshing(true)
		try {
			await onRefresh()
		} finally {
			setIsRefreshing(false)
		}
	}

	const onPress = (item: { value: string; label: string }) => {
		onValueChange(item.value)
		setTimeout(toggle, 100)
	}

	const selected = selectedValue && options?.length ? options.find((o) => o.value === selectedValue) : undefined
	const selectedLabel = selected?.label

	return (
		<View className={TriggerComponent ? 'max-w-full' : 'mb-3'}>
			{!!label && !TriggerComponent && <Text className="mb-2 font-semibold text-foreground">{label}</Text>}
			{!!TriggerComponent ? (
				<Pressable
					onPress={toggle}
					disabled={disabled}
					accessibilityLabel={`${label || 'Dropdown'}: ${selectedLabel || placeholder}`}
					accessibilityRole="button"
					accessibilityState={{ selected: selectedValue !== undefined }}>
					{TriggerComponent}
				</Pressable>
			) : (
				<Pressable
					onPress={toggle}
					disabled={disabled}
					accessibilityLabel={`${label || 'Dropdown'}: ${selectedLabel || placeholder}`}
					accessibilityRole="button"
					accessibilityState={{ selected: selectedValue !== undefined }}
					className={`min-h-[54px] w-full flex-row items-center justify-between gap-2 rounded-xl border border-border bg-card px-4 py-3 ${disabled ? 'opacity-50' : ''}`}>
					{selected && <OptionBadge {...selected} />}
					<Text className="flex-1 font-medium text-foreground">{selectedLabel || placeholder}</Text>
					<ChevronDown size={scaled(20)} color={colors.foreground} />
				</Pressable>
			)}

			<Modal animationType="fade" transparent visible={open} onRequestClose={toggle}>
				<View className="flex-1 justify-end">
					<Pressable className="absolute inset-0 bg-black/60" onPress={toggle} accessibilityLabel="Fechar" />
					<View className="rounded-t-3xl bg-card" style={{ maxHeight: height * (large ? 0.8 : 0.6) }}>
						<View className="flex-row items-center gap-1 border-b border-border py-2 pl-5 pr-2">
							<Text className="flex-1 font-bold text-foreground">{label || placeholder}</Text>
							{!!onRefresh && (
								<TouchableOpacity
									onPress={handleRefresh}
									disabled={isRefreshing}
									accessibilityLabel="Atualizar"
									className="size-14 items-center justify-center">
									{isRefreshing ? (
										<ActivityIndicator size="small" color={colors.accent} />
									) : (
										<RefreshCcw size={22} color={colors.foreground} />
									)}
								</TouchableOpacity>
							)}
							<TouchableOpacity onPress={toggle} accessibilityLabel="Fechar" className="size-14 items-center justify-center">
								<X size={24} color={colors.foreground} />
							</TouchableOpacity>
						</View>

						<FlatList
							className="shrink grow-0"
							contentContainerClassName="gap-2 p-3"
							contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
							data={options}
							renderItem={({ item }) => (
								<Pressable
									onPress={() => onPress(item)}
									className="min-h-[54px] flex-row items-center gap-3 rounded-xl bg-background px-4 py-3"
									accessibilityLabel={item.label}
									accessibilityRole="button"
									accessibilityState={{ selected: item.value === selectedValue }}>
									{item.value === selectedValue ? (
										<CheckCircle size={scaled(22)} color={colors.accent} />
									) : (
										<Circle size={scaled(22)} color={colors.foreground + '80'} />
									)}
									<OptionBadge {...item} />
									<Text className="flex-1 font-medium text-foreground">{item.label}</Text>
								</Pressable>
							)}
							keyExtractor={(item, index) => `${item.label}-${index}`}
							ListFooterComponent={footerComponent ? <>{footerComponent}</> : undefined}
						/>
					</View>
				</View>
			</Modal>
		</View>
	)
}

export default Dropdown
