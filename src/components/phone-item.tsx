import { AssignedBadge } from '@/components/badge'
import OptionIcon from '@/components/option-icon'
import { AssignedTo, IconLine, TerritoryCard } from '@/components/territory-card'
import Text from '@/components/text'
import { getCallOption } from '@/constants/call-results'
import { useFontScale } from '@/hooks/use-font-scale'
import { useThemedColors } from '@/hooks/use-themed-colors'
import { Phone } from '@/interfaces'
import { formatDate } from '@/utils/date-format'
import { firstName } from '@/utils/first-name'
import { formatPhone } from '@/utils/phone-number'
import { CalendarDays, Clock } from 'lucide-react-native'
import { View } from 'react-native'

interface PhoneItemProps {
	phone: Phone
	onPress?: () => void
	hidePublisher?: boolean
}

export const PhoneCallInfo = ({ phone }: { phone: Phone }) => {
	const { colors } = useThemedColors()
	const { scaled } = useFontScale()
	const size = scaled(20)

	if (!phone.called) {
		return (
			<IconLine icon={<Clock size={size} color={colors.positive} />}>
				<Text className="font-semibold text-sm text-positive">Ainda não contatado</Text>
			</IconLine>
		)
	}

	const { icon } = getCallOption(phone.answered, phone.answered_info)

	return (
		<View className="gap-1">
			<IconLine icon={<CalendarDays size={size} color={colors.foreground} opacity={0.8} />}>
				<Text className="font-medium text-sm text-foreground opacity-80">
					Contatado {phone.called_by ? `por ${firstName(phone.called_by)} ` : ''}em {formatDate(phone.called)}
				</Text>
			</IconLine>
			<IconLine icon={<OptionIcon icon={icon} size={size} color={phone.answered ? colors.positive : colors.accent} />}>
				<Text className={`font-bold text-sm ${phone.answered ? 'text-positive' : 'text-accent'}`}>
					{phone.answered ? `Atendeu${phone.answered_info ? ` - ${phone.answered_info}` : ''}` : 'Sem resposta'}
				</Text>
			</IconLine>
		</View>
	)
}

const PhoneItem = ({ phone, hidePublisher, onPress }: PhoneItemProps) => (
	<TerritoryCard onPress={onPress} badges={<AssignedBadge assigned={!!phone.assigned} />}>
		<Text className="font-bold text-lg text-foreground">{formatPhone(phone.number)}</Text>
		{!!phone.assigned && !hidePublisher && <AssignedTo name={phone.assigned.name} />}
		<PhoneCallInfo phone={phone} />
	</TerritoryCard>
)

export default PhoneItem
