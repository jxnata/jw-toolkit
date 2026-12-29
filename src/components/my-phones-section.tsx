import PhoneItem from '@/components/phone-item'
import SectionTitle from '@/components/section-title'
import { Phone } from '@/interfaces'
import { View } from 'react-native'

type Props = {
	phones: Phone[]
	hasMaps: boolean
	onPress: (phone: Phone) => void
}

// Phone territories assigned to the current publisher, shown above their maps
const MyPhonesSection = ({ phones, hasMaps, onPress }: Props) => {
	if (!phones.length) return null

	return (
		<View className="mb-2">
			<View className="px-4">
				<SectionTitle>TELEFONES</SectionTitle>
			</View>
			{phones.map((phone) => (
				<PhoneItem key={phone.id} phone={phone} hidePublisher onPress={() => onPress(phone)} />
			))}
			{hasMaps && (
				<View className="px-4">
					<SectionTitle>MAPAS</SectionTitle>
				</View>
			)}
		</View>
	)
}

export default MyPhonesSection
