import Text from '@/components/text'
import { useState } from 'react'
import { Pressable, View } from 'react-native'

type CheckboxComponentProps = {
	onChange?: () => void
}

const useCheckbox = (options: string[], initialSelected?: string[], unique?: boolean) => {
	const [selectedValues, setSelectedValues] = useState(initialSelected || [])

	const isSelected = (option: string) => selectedValues.includes(option)

	const onChangeSelected = (value: string, callback?: (values: string[]) => void) => {
		if (unique) {
			setSelectedValues([value])
			if (callback) callback([value])
			return
		}

		if (selectedValues.includes(value)) {
			const values = selectedValues.filter((selected) => selected !== value)
			setSelectedValues(values)
			if (callback) callback(values)
		} else {
			setSelectedValues([...selectedValues, value])
			if (callback) callback([...selectedValues, value])
		}
	}

	const CheckboxComponent = ({ onChange }: CheckboxComponentProps) => {
		return (
			<View className="flex-row flex-wrap items-center gap-1 rounded-xl bg-foreground p-2">
				{options.map((option) => (
					<Pressable
						key={option}
						className={`rounded-lg px-3 py-2.5 ${isSelected(option) ? 'bg-primary-700' : 'bg-card'}`}
						onPress={() => onChangeSelected(option, onChange)}>
						<Text
							maxFontSizeMultiplier={1.6}
							className={`font-bold text-sm ${isSelected(option) ? 'text-white' : 'text-foreground'}`}>
							{option}
						</Text>
					</Pressable>
				))}
			</View>
		)
	}

	return { CheckboxComponent, selectedValues }
}

export default useCheckbox
