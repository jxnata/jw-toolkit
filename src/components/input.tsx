import Text from '@/components/text'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { useState } from 'react'
import { TextInput, TextInputProps } from 'react-native'

const Input = ({ className = '', ...props }: TextInputProps & { label?: React.ReactNode; error?: unknown }) => {
	const [focused, setFocused] = useState(false)
	const { colors } = useThemedColors()

	return (
		<>
			{typeof props.label === 'string' && <Text className="mb-2 font-semibold text-foreground">{props.label}</Text>}
			{typeof props.label === 'object' && props.label}
			<TextInput
				placeholderTextColor={colors.foreground + '99'}
				maxFontSizeMultiplier={1.8}
				{...props}
				// No line height: iOS misaligns single line inputs that have one
				className={`mb-3 ${className.includes('min-h-') ? '' : 'min-h-[54px]'} rounded-xl border bg-card px-4 py-3 font-regular text-[17px] text-foreground ${props.error ? 'border-red-500' : focused ? 'border-primary' : 'border-border'} ${className}`}
				onFocus={() => setFocused(true)}
				onBlur={() => setFocused(false)}
			/>
		</>
	)
}

export default Input
