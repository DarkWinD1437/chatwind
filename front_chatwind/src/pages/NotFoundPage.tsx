import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'

export default function NotFoundPage() {
  const { t } = useTranslation()

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-neutral-950 text-neutral-100">
      <h1 className="text-2xl font-semibold">{t('notFound.title')}</h1>
      <Link to="/chat" className="text-emerald-400 hover:underline">
        {t('notFound.back')}
      </Link>
    </main>
  )
}
