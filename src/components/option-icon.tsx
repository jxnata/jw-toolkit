import { DoorClosed, Flower, MapPinX, Truck, UserX } from 'lucide-react-native'
import { Text } from 'react-native'

// Lucide icons used where jw-icons has no clear drawing. Options refer to them by name,
// so the constants stay free of react-native imports (they are unit tested with bun)
const LUCIDE_ICONS = {
	'door-closed': DoorClosed,
	truck: Truck,
	flower: Flower,
	'user-x': UserX,
	'map-pin-x': MapPinX,
} as const

export type LucideIconName = keyof typeof LUCIDE_ICONS

type Props = {
	// jw-icons glyph
	icon?: string
	lucideIcon?: LucideIconName
	color: string
}

const OptionIcon = ({ icon, lucideIcon, color }: Props) => {
	if (lucideIcon) {
		const Icon = LUCIDE_ICONS[lucideIcon]
		return <Icon size={24} strokeWidth={1.5} color={color} />
	}

	return (
		<Text className="font-icons text-2xl" style={{ color }}>
			{icon}
		</Text>
	)
}

export default OptionIcon
