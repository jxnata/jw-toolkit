import Text from '@/components/text'
import { useFontScale } from '@/hooks/use-font-scale'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { cloneElement, forwardRef, isValidElement } from 'react'
import { ActivityIndicator, TouchableOpacity, TouchableOpacityInstance, TouchableOpacityProps, View } from 'react-native'

type ButtonProps = {
	title?: string
	left?: React.ReactNode
	right?: React.ReactNode
	loading?: boolean
	variant?: 'primary' | 'outline' | 'danger' | 'link'
	size?: 'sm' | 'md' | 'lg'
	children?: React.ReactNode
	onPress?: () => unknown
} & Omit<TouchableOpacityProps, 'onPress'>

const VARIANTS = {
	primary: { container: 'bg-primary-700', text: 'text-white' },
	outline: { container: 'border border-border bg-card', text: 'text-foreground' },
	danger: { container: 'bg-transparent', text: 'text-negative' },
	link: { container: 'bg-transparent', text: 'text-accent' },
}

// Minimum heights: the button grows when the label wraps
const SIZES = {
	sm: { container: 'min-h-[48px]', text: 'text-base' },
	md: { container: 'min-h-[54px]', text: 'text-base' },
	lg: { container: 'min-h-[60px]', text: 'text-lg' },
}

const Button = forwardRef<TouchableOpacityInstance, ButtonProps>(
	({ title, left, right, loading, variant = 'primary', size = 'md', children, className = '', ...touchableProps }, ref) => {
		const { colors } = useThemedColors()
		const { scaled } = useFontScale()

		const renderIcon = (icon: React.ReactNode) => {
			if (!isValidElement<{ size?: number }>(icon) || typeof icon.props.size !== 'number') return icon
			return cloneElement(icon, { size: scaled(icon.props.size) })
		}

		return (
			<TouchableOpacity
				ref={ref}
				accessibilityRole="button"
				{...touchableProps}
				activeOpacity={0.7}
				className={`flex-row items-center justify-center gap-2 rounded-xl px-4 py-3 ${SIZES[size].container} ${VARIANTS[variant].container} ${className}`}
				style={{ opacity: touchableProps.disabled ? 0.5 : 1 }}>
				{left && !loading && <View>{renderIcon(left)}</View>}
				{loading && <ActivityIndicator size="small" color={variant === 'primary' ? 'white' : colors.foreground} />}
				{typeof children === 'string' ? (
					<Text className={`shrink text-center font-bold ${SIZES[size].text} ${VARIANTS[variant].text}`}>{children}</Text>
				) : (
					children
				)}
				{right && <View>{renderIcon(right)}</View>}
			</TouchableOpacity>
		)
	}
)

Button.displayName = 'Button'

export default Button
