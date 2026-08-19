import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/TextField'
import { loginSchema, type LoginFormValues } from '@/features/auth/loginSchema'
import { authService } from '@/services/authService'
import { useAuthStore } from '@/stores/authStore'

export default function LoginPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const login = useAuthStore((state) => state.login)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) })

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const { user, accessToken } = await authService.login(values)
      login(user, accessToken)
      navigate('/chat', { replace: true })
    } catch {
      toast.error(t('login.error'))
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-950 px-4">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="w-full max-w-sm space-y-4 rounded-xl border border-neutral-800 bg-neutral-900 p-6"
      >
        <h1 className="text-xl font-semibold text-neutral-100">{t('login.title')}</h1>

        <TextField
          id="username"
          label={t('login.username')}
          autoComplete="username"
          error={errors.username?.message ? t(errors.username.message) : undefined}
          {...register('username')}
        />

        <TextField
          id="password"
          type="password"
          label={t('login.password')}
          autoComplete="current-password"
          error={errors.password?.message ? t(errors.password.message) : undefined}
          {...register('password')}
        />

        <Button type="submit" disabled={isSubmitting} className="w-full">
          {t('login.submit')}
        </Button>
      </form>
    </main>
  )
}
