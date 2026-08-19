import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'

interface MessageComposerProps {
  onSend: (content: string) => void
}

export function MessageComposer({ onSend }: MessageComposerProps) {
  const { t } = useTranslation()
  const [draft, setDraft] = useState('')

  const submit = () => {
    const content = draft.trim()
    if (!content) return
    onSend(content)
    setDraft('')
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
      className="flex gap-2 border-t border-neutral-800 p-3"
    >
      <input
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder={t('chat.placeholder')}
        className="flex-1 rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-neutral-100 outline-none focus:border-emerald-500"
      />
      <Button type="submit">{t('chat.send')}</Button>
    </form>
  )
}
