import FormScreen from '@/components/form-screen'
import Button from '@/components/button'
import Input from '@/components/input'
import { useSession } from '@/contexts/session-provider'
import { error, success } from '@/messages/edit'
import { publishersService } from '@/services/instantdb'
import { Stack, router } from 'expo-router'
import { Save } from 'lucide-react-native'
import { Controller, SubmitHandler, useForm } from 'react-hook-form'

interface EditProfileForm {
	name: string
}

const EditProfile = () => {
	const { publisher } = useSession()
	const { control, formState, handleSubmit } = useForm<EditProfileForm>({
		mode: 'onChange',
		defaultValues: { name: publisher?.name || '' },
	})

	const save: SubmitHandler<EditProfileForm> = async (data) => {
		const name = data.name.trim()
		if (!name || !publisher) return

		try {
			// The perms only let a publisher change their own record while keeping level and approval
			await publishersService.updatePublisher(publisher.id, { name })
			success('nome')
			router.back()
		} catch (err) {
			error('nome')
			console.error('Failed to update publisher name:', err)
		}
	}

	return (
		<FormScreen>
			<Stack.Screen options={{ title: 'Alterar Nome' }} />
			<Controller
				control={control}
				rules={{ required: true, validate: (value) => value.trim().length >= 2 }}
				name="name"
				render={({ field: { onChange, onBlur, value } }) => (
					<Input
						label="Seu nome"
						placeholder="Digite seu nome"
						onBlur={onBlur}
						onChangeText={onChange}
						value={value}
						autoCapitalize="words"
						autoCorrect={false}
					/>
				)}
			/>
			<Button
				disabled={!formState.isValid || !publisher}
				loading={formState.isSubmitting}
				onPress={handleSubmit(save)}
				left={<Save size={18} color="white" />}>
				Salvar
			</Button>
		</FormScreen>
	)
}

export default EditProfile
