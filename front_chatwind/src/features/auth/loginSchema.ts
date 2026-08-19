import { z } from 'zod'

// Los mensajes son claves de i18n (ver src/i18n/locales) para que el
// formulario los traduzca con t(error.message) en vez de texto fijo.
export const loginSchema = z.object({
  username: z.string().min(1, 'login.usernameRequired'),
  password: z.string().min(1, 'login.passwordRequired'),
})

export type LoginFormValues = z.infer<typeof loginSchema>
