import { AssignedBadge } from '@/components/badge'
import { AssignedTo, TerritoryCard } from '@/components/territory-card'
import Text from '@/components/text'
import { Phone } from '@/interfaces'
import { formatDate } from '@/utils/date-format'
import { firstName } from '@/utils/first-name'
import { formatPhone } from '@/utils/phone-number'
import { View } from 'react-native'

interface PhoneItemProps {
	phone: Phone
	onPress?: () => void
	hidePublisher?: boolean
}

export const PhoneCallInfo = ({ phone }: { phone: Phone }) =>
	phone.called ? (
		<View>
			<Text className="font-medium text-sm text-foreground opacity-80">
				Contatado {phone.called_by ? `por ${firstName(phone.called_by)} ` : ''}em {formatDate(phone.called)}
			</Text>
			{phone.answered ? (
				<Text className="font-bold text-sm text-positive">Atendeu {!!phone.answered_info && '- ' + phone.answered_info}</Text>
			) : (
				<Text className="font-bold text-sm text-accent">Sem resposta</Text>
			)}
		</View>
	) : (
		<Text className="font-medium text-sm text-foreground opacity-80">Ainda não contatado</Text>
	)

const PhoneItem = ({ phone, hidePublisher, onPress }: PhoneItemProps) => (
	<TerritoryCard onPress={onPress} badges={<AssignedBadge assigned={!!phone.assigned} />}>
		<Text className="font-bold text-lg text-foreground">{formatPhone(phone.number)}</Text>
		{!!phone.assigned && !hidePublisher && <AssignedTo name={phone.assigned.name} />}
		<PhoneCallInfo phone={phone} />
	</TerritoryCard>
)

export default PhoneItem
