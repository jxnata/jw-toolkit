import Text from '@/components/text'
import { createLucideIcon, DoorClosed, MapPinX, Truck, UserX } from 'lucide-react-native'

// Lucide has no headstone: drawn on its 24x24 grid so it matches the other icons
const Headstone = createLucideIcon('Headstone', [
	['path', { d: 'M7 17V9a5 5 0 0 1 10 0v8', key: 'stone' }],
	['rect', { x: '4', y: '17', width: '16', height: '4', rx: '1', key: 'base' }],
	['path', { d: 'M10 10h4', key: 'line-1' }],
	['path', { d: 'M10 13h4', key: 'line-2' }],
])

// Lucide icons used where jw-icons has no clear drawing. Options refer to them by name,
// so the constants stay free of react-native imports (they are unit tested with bun)
const LUCIDE_ICONS = {
	'door-closed': DoorClosed,
	truck: Truck,
	headstone: Headstone,
	'user-x': UserX,
	'map-pin-x': MapPinX,
} as const

export type LucideIconName = keyof typeof LUCIDE_ICONS

type Props = {
	// jw-icons glyph
	icon?: string
	lucideIcon?: LucideIconName
	color: string
	size?: number
}

const OptionIcon = ({ icon, lucideIcon, color, size = 24 }: Props) => {
	if (lucideIcon) {
		const Icon = LUCIDE_ICONS[lucideIcon]
		return <Icon size={size} strokeWidth={size < 24 ? 2 : 1.5} color={color} />
	}

	return (
		<Text allowFontScaling={false} className="font-icons" style={{ color, fontSize: size, lineHeight: size * 1.2 }}>
			{icon}
		</Text>
	)
}

export default OptionIcon
