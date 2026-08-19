# ChatWinD — Frontend

Chat local de red LAN: login, radar de presencia (quién está conectado y dónde "está" en el área),
chat global, chats grupales armados a partir de usuarios seleccionados en el radar, y chats privados
1 a 1. Pensado para levantarse por Docker y compartirse por un link/puerto dentro de la misma red.

Este repo es solo el **frontend**. El backend (API REST + Socket.IO) vive en `../back_chatwind`
(un starter de NestJS, todavía sin implementar auth ni websockets — ver [Contrato con el backend](#contrato-con-el-backend)).

## Stack y para qué está cada dependencia

### Runtime

| Paquete                                                          | Para qué                                                                      |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `react` / `react-dom`                                            | UI                                                                            |
| `react-router`                                                   | Rutas: `/login`, `/chat`, redirecciones, ruta protegida                       |
| `zustand`                                                        | Estado global: sesión, usuarios en línea/seleccionados, mensajes por sala     |
| `axios`                                                          | Cliente HTTP (`src/services/api.ts`) con interceptor de token y logout en 401 |
| `socket.io-client`                                               | Tiempo real: presencia (radar) y mensajería (global/grupal/privado)           |
| `react-hook-form` + `@hookform/resolvers` + `zod`                | Formularios y su validación tipada                                            |
| `dayjs`                                                          | Formateo de fechas/horas de mensajes                                          |
| `lucide-react`                                                   | Iconos                                                                        |
| `sonner`                                                         | Notificaciones (toasts)                                                       |
| `react-i18next` + `i18next` + `i18next-browser-languagedetector` | Internacionalización (es/en)                                                  |
| `usehooks-ts`                                                    | Hooks utilitarios (`useLocalStorage`, `useDebounce`, etc.)                    |
| `clsx` + `tailwind-merge`                                        | Helper `cn()` para clases condicionales sin colisiones (`src/lib/utils.ts`)   |
| `motion`                                                         | Animaciones (barrido del radar, aparición de usuarios)                        |
| `tailwindcss`                                                    | Estilos                                                                       |

### Desarrollo

| Paquete                                    | Para qué                                                |
| ------------------------------------------ | ------------------------------------------------------- |
| `prettier` + `prettier-plugin-tailwindcss` | Formato de código y orden automático de clases Tailwind |
| `eslint` + `eslint-config-prettier`        | Lint sin pelearse con Prettier                          |
| `vitest` + `@testing-library/*` + `jsdom`  | Tests unitarios/de componentes                          |
| `@playwright/test`                         | Tests end-to-end en navegador real                      |
| `husky` + `lint-staged`                    | Corre lint/format automáticamente antes de cada commit  |

## Cada dependencia en detalle (qué es, cómo funciona, qué vas a aprender)

Esta sección es para vos si es de las primeras veces que armás un frontend "de verdad". La tabla de
arriba es para consultar rápido; esto es para entender el porqué de cada pieza. Para cada una: **qué
problema resuelve**, **cómo funciona por dentro** y **dónde mirar en este repo** para verla en
acción.

### Ruteo

#### `react-router`

**Qué es:** en una SPA (Single Page Application, como esta) no hay una página HTML por cada URL —
hay una sola, y JavaScript decide qué mostrar según la URL. `react-router` es la librería que hace
eso: mapea rutas (`/login`, `/chat`) a componentes.

**Cómo funciona:** definís un array de rutas con `createBrowserRouter([{ path, element }, ...])`.
Internamente usa la History API del navegador (`pushState`) para cambiar la URL sin recargar la
página. `<Outlet />` marca dónde se renderizan las rutas "hijas" de una ruta padre (así se
implementan las rutas protegidas: la ruta padre decide si dejarte pasar, y si sí, el `<Outlet />`
renderiza la ruta hija real). El hook `useNavigate()` te deja redirigir desde código (por ejemplo,
después de un login exitoso).

**Mirá esto en el repo:** `src/app/router.tsx` (todas las rutas), `src/components/ProtectedRoute.tsx`
(usa `<Outlet />` y `<Navigate />` para bloquear `/chat` si no hay sesión), `src/pages/LoginPage.tsx`
(usa `useNavigate()` tras loguearse).

**Qué vas a aprender:** cómo estructurar rutas anidadas y cómo proteger rutas según estado de
autenticación sin si-tenés-que-repetir la lógica en cada página.

### Estado global

#### `zustand`

**Qué es:** una forma de compartir estado entre componentes que no tienen relación directa
padre-hijo, sin pasar props a mano por cinco niveles ("prop drilling") y sin la ceremonia de Redux.

**Cómo funciona:** `create((set) => ({ ...estado, accion: () => set({...}) }))` define un store. Ese
store se usa como un hook: `const user = useAuthStore((state) => state.user)`. La función que le
pasás (el "selector") es clave: el componente solo se vuelve a renderizar si **esa porción concreta**
del estado cambia, no cada vez que cambia cualquier cosa en el store. El middleware `persist` (usado
en `authStore`) intercepta el `set` y además guarda el estado en `localStorage`, y lo recupera solo
al cargar la página — por eso no perdés la sesión al refrescar.

**Mirá esto en el repo:** `src/stores/authStore.ts` (con `persist`), `src/stores/presenceStore.ts`
(lista de usuarios conectados + seleccionados para el radar), `src/stores/chatStore.ts` (salas y
mensajes). Compará cómo el header (`ChatPage.tsx`), el radar (`RadarView.tsx`) y el panel de chat
(`ChatPanel.tsx`) leen todos del mismo store sin pasarse nada entre ellos.

**Qué vas a aprender:** cuándo un estado deja de ser "de un componente" (`useState`) y pasa a ser
"de la aplicación"; el patrón de selectores para evitar renders de más; cómo persistir estado sin
escribir `localStorage.getItem/setItem` a mano en cada lado.

### HTTP y tiempo real

#### `axios`

**Qué es:** un cliente HTTP (alternativa al `fetch` nativo del navegador) con más funcionalidad de
fábrica: interceptores, cancelación de requests, timeouts, manejo de errores más cómodo.

**Cómo funciona:** `axios.create({ baseURL, timeout })` te da una instancia reutilizable en vez de
repetir la URL base en cada llamada. Los **interceptores** son funciones que se ejecutan
automáticamente antes de que salga cada request o después de que llega cada response — sin tener que
acordarte de aplicarlas a mano cada vez que hacés una llamada nueva.

**Mirá esto en el repo:** `src/services/api.ts`. El interceptor de _request_ mete el token del login
en el header `Authorization` de cada llamada; el de _response_ desloguea automáticamente si el
backend responde 401 (token vencido o inválido). `src/services/authService.ts` usa esa instancia
para las llamadas de login.

**Qué vas a aprender:** el patrón de interceptores para no repetir lógica transversal (auth, manejo
de errores) en cada llamada a la API una por una.

#### `socket.io-client`

Cubierto en detalle en [Guía para orientarte: hooks y WebSockets](#guía-para-orientarte-hooks-y-websockets)
más abajo — es la pieza más importante para entender por qué el chat necesita algo distinto a
`axios`. Resumen cortito: `axios` es petición-respuesta única; `socket.io-client` mantiene una
conexión abierta para que el servidor te avise en el momento (mensaje nuevo, alguien se conectó),
sin que vos estés preguntando todo el rato.

### Formularios y validación

#### `react-hook-form` + `zod` + `@hookform/resolvers`

**Qué es:** tres librerías que resuelven tres partes del mismo problema. `react-hook-form` maneja el
formulario (qué escribiste, qué campo tiene foco, si se envió) sin re-renderizar el componente en
cada tecla que apretás. `zod` describe la "forma" que tienen que tener tus datos y las reglas que
tienen que cumplir, y valida cualquier objeto contra esa descripción. `@hookform/resolvers` es el
adaptador que conecta las dos: le dice a `react-hook-form` "para validar, usá este esquema de zod".

**Cómo funciona:** con `register('username')` conectás un `<input>` directamente a
`react-hook-form` por `ref` (no por `value`/`onChange` como el patrón "controlado" clásico — por eso
no re-renderiza en cada letra). El esquema `z.object({ username: z.string().min(1, 'clave.de.error') })`
describe las reglas; `zodResolver(schema)` se lo pasa a `useForm()`. Cuando falla la validación,
`errors.username.message` tiene la clave del error — en este proyecto esa clave apunta directo a
i18n (ver más abajo), así el mismo esquema sirve para cualquier idioma. Bonus: `z.infer<typeof schema>`
genera el tipo de TypeScript automáticamente a partir del esquema, así no mantenés el tipo y la
validación por separado y sincronizados a mano.

**Mirá esto en el repo:** `src/features/auth/loginSchema.ts` (el esquema y el tipo inferido),
`src/pages/LoginPage.tsx` (`useForm`, `register`, cómo se muestran los `errors`).

**Qué vas a aprender:** formularios "no controlados" (mejor performance) vs. "controlados"
(`useState` por campo); validación declarativa en vez de un montón de `if` sueltos; generar tipos TS
desde una única fuente de verdad en vez de escribirlos dos veces.

### Fechas, íconos y notificaciones

#### `dayjs`

**Qué es:** librería chica para formatear y operar con fechas (el objeto `Date` nativo de JS es
incómodo para esto: no tiene `.format()`, comparar fechas es tedioso, etc.).

**Cómo funciona:** API encadenable e inmutable: `dayjs().format('HH:mm')`,
`dayjs(fecha).fromNow()`. Cada llamada devuelve un objeto nuevo en vez de mutar el original.

**Estado en el repo:** instalada pero todavía sin usar — el uso pensado es mostrar la hora de cada
mensaje en `src/features/chat/MessageBubble.tsx` (el campo `sentAt` de `ChatMessage` ya está ahí,
esperando). Buen primer ejercicio si querés practicar tocando código real.

#### `lucide-react`

**Qué es:** un set de íconos SVG, cada uno como componente de React (`<LogOut />`, `<Send />`) en
vez de una fuente de íconos o archivos `.svg` sueltos que hay que importar a mano.

**Cómo funciona:** cada ícono acepta props normales de SVG (`size`, `color`, `className`), así que
se estiliza igual que cualquier otro elemento con Tailwind.

**Estado en el repo:** instalada, todavía no se usó ningún ícono (la UI actual es solo texto). Otro
buen ejercicio: reemplazar el texto "Cerrar sesión" en `ChatPage.tsx` por un ícono `<LogOut />`.

#### `sonner`

**Qué es:** notificaciones tipo "toast" — el mensajito que aparece en una esquina y desaparece solo.

**Cómo funciona:** se monta un solo `<Toaster />` una vez, en la raíz de la app. Desde ahí, en
cualquier archivo, en cualquier función, llamás `toast.error('algo salió mal')` y aparece — sin
pasar por props, sin store, sin contexto.

**Mirá esto en el repo:** `src/App.tsx` (el `<Toaster />`), `src/pages/LoginPage.tsx`
(`toast.error(t('login.error'))` cuando falla el login).

**Qué vas a aprender:** que no todo necesita pasar por el árbol de componentes o por un store —
para UI "efímera" como esta, una librería con API imperativa es más simple.

### Internacionalización

#### `react-i18next` + `i18next` + `i18next-browser-languagedetector`

**Qué es:** el sistema que separa los textos de la interfaz del código, para poder soportar más de
un idioma sin duplicar componentes.

**Cómo funciona:** `i18next` guarda "diccionarios" por idioma — objetos JSON anidados
(`src/i18n/locales/es/translation.json`, `.../en/...`). `react-i18next` expone el hook
`useTranslation()`, que te da la función `t('login.title')`: busca esa clave anidada en el
diccionario del idioma activo y devuelve el texto. `i18next-browser-languagedetector` mira el
idioma configurado en el navegador del usuario y elige el diccionario automáticamente (con
`fallbackLng: 'es'` si no reconoce ninguno).

**Mirá esto en el repo:** `src/i18n/index.ts` (la configuración), los dos `translation.json`, y
literalmente cualquier componente de página (`const { t } = useTranslation()`). Fijate también cómo
`loginSchema.ts` usa claves de i18n como mensajes de error de validación — un mismo esquema sirve
para cualquier idioma sin tocarlo.

**Qué vas a aprender:** por qué no conviene escribir texto fijo directo en el JSX en un proyecto que
puede crecer; cómo estructurar diccionarios anidados por sección.

### Hooks utilitarios

#### `usehooks-ts`

**Qué es:** una colección de hooks de React chicos, ya escritos y probados, para problemas comunes
(`useLocalStorage`, `useDebounce`, `useMediaQuery`, `useEventListener`, etc.), para no reinventarlos
cada vez.

**Estado en el repo:** instalada, todavía sin usar. Casos donde podría entrar más adelante:
`useDebounce` si se agrega un indicador de "fulano está escribiendo"; `useMediaQuery` para adaptar
el layout del radar en pantallas chicas.

**Qué vas a aprender:** cuándo conviene traer una librería de hooks en vez de escribir el tuyo desde
cero, y cómo leer la firma de un hook (qué recibe, qué devuelve) para saber si te sirve.

### Estilos y animaciones

#### `tailwindcss`

**Qué es:** un framework de CSS "utility-first": en vez de escribir reglas CSS en un archivo aparte,
componés estilos con clases chiquitas directo en el `className` (`px-4 py-2 bg-emerald-500
rounded-md` en vez de una clase `.boton-primario { ... }` en un `.css`).

**Cómo funciona:** el plugin `@tailwindcss/vite` (ver `vite.config.ts`) escanea tu código en busca de
esas clases mientras compilás, y genera _solo_ el CSS de las clases que efectivamente usaste — por
eso el CSS final es chico aunque Tailwind tenga miles de clases disponibles. `src/index.css` solo
tiene `@import "tailwindcss";` porque no hace falta más que eso para arrancar.

**Mirá esto en el repo:** cualquier `className` del proyecto. `prettier-plugin-tailwindcss` (ya
mencionado) además te ordena esas clases automáticamente al guardar/formatear.

**Qué vas a aprender:** la diferencia con CSS tradicional o CSS Modules; por qué "estilos inline con
clases" no es lo mismo que el atributo `style` (acá seguís usando el sistema de diseño de Tailwind:
espaciados, colores, breakpoints consistentes).

#### `motion` (el sucesor de framer-motion)

**Qué es:** librería de animaciones declarativas para React.

**Cómo funciona:** en vez de animar con CSS puro o manipular estilos a mano con JS, cambiás una
etiqueta normal por su versión "motion" (`<motion.div>`, `<motion.button>`) y le describís estados
con props: `initial` (cómo arranca), `animate` (a dónde tiene que llegar), `transition` (cómo llegar
ahí — duración, repetición, tipo de easing). La librería se encarga de interpolar todo eso cuadro a
cuadro.

**Mirá esto en el repo:** `src/features/presence/RadarView.tsx` (el barrido rotativo del radar:
`animate={{ rotate: 360 }}`, `transition={{ duration: 4, repeat: Infinity }}`),
`src/features/presence/RadarBlip.tsx` (cómo aparece cada usuario: `initial={{ scale: 0, opacity: 0 }}`
→ `animate={{ scale: 1, opacity: 1 }}`).

**Qué vas a aprender:** a pensar animaciones en términos de "estados" (inicial → final) en vez de
"pasos imperativos"; una forma de animar que no bloquea el hilo principal.

### Ayudita interna

#### `clsx` + `tailwind-merge` (el helper `cn()`)

**Qué es:** dos librerías chiquitas que resuelven un problema muy puntual de trabajar con Tailwind:
armar clases condicionales sin que el código quede ilegible, y sin que dos clases que compiten entre
sí (por ejemplo `px-2` y `px-4` los dos presentes) generen un resultado impredecible.

**Cómo funciona:** `clsx('base', condicion && 'clase-si-es-true')` arma el string final ignorando los
`false`/`undefined`. `twMerge(...)` después "limpia" ese string: si hay dos clases de Tailwind que
controlan la misma propiedad, se queda con la última y descarta la anterior (en vez de que ambas
terminen en el CSS y gane una por casualidad de orden). `cn()` en este proyecto es simplemente
`twMerge(clsx(inputs))` — las dos juntas, en ese orden.

**Mirá esto en el repo:** `src/lib/utils.ts` (la función completa, tres líneas), y su uso en casi
todos los componentes de `components/ui/` y `features/*` — buscá `cn(` en el proyecto.

**Qué vas a aprender:** un patrón extremadamente común en proyectos React + Tailwind en producción;
por qué template strings a mano (`` `base ${activo ? 'x' : ''}` ``) se vuelven un problema apenas el
componente tiene más de dos variantes.

### Herramientas de desarrollo (no viajan a producción)

#### `prettier` + `prettier-plugin-tailwindcss`

**Qué es:** un formateador de código automático — no busca errores, solo reescribe tu código para
que siempre tenga la misma indentación, comillas, comas finales, etc., sin que nadie tenga que
discutirlo a mano en cada PR.

**Cómo funciona:** corre sobre tus archivos según las reglas de `.prettierrc.json` y los reescribe en
el lugar. El plugin de Tailwind hace lo mismo pero con el _orden_ de las clases dentro de un
`className` (agrupa layout, spacing, color, etc. siempre en el mismo orden), así dos personas no
escriben las mismas clases en distinto orden y generan diffs de git que no son cambios reales.

**Mirá esto en el repo:** `.prettierrc.json`. Corré `pnpm format` y mirá qué te cambia.

#### `eslint` + `eslint-config-prettier`

**Qué es:** un analizador estático — revisa tu código _sin ejecutarlo_ buscando errores de lógica o
malas prácticas (una variable que declarás y nunca usás, un hook de React llamado condicionalmente,
etc.). No tiene nada que ver con el _formato_ del código, tiene que ver con su _calidad_.

**Cómo funciona:** aplica un set de "reglas" (`eslint.config.js`) contra cada archivo.
`eslint-config-prettier` apaga puntualmente las reglas de ESLint que pisan el trabajo de Prettier
(por ejemplo reglas de indentación), para que las dos herramientas no se contradigan.

**Mirá esto en el repo:** `eslint.config.js`. Corré `pnpm lint`.

**Qué vas a aprender (con las dos herramientas juntas):** que "compila" (TypeScript), "está bien
escrito" (ESLint) y "tiene buen formato" (Prettier) son tres preguntas distintas, resueltas por tres
herramientas distintas — no es que una reemplace a la otra.

#### `vitest` + `@testing-library/react` + `@testing-library/jest-dom` + `@testing-library/user-event` + `jsdom`

**Qué es:** el stack de testing para piezas aisladas (un store, un componente) sin necesidad de un
navegador real. `vitest` es el corredor de tests (como Jest, pero comparte configuración y motor con
Vite, así que es más rápido acá). `jsdom` simula un DOM/`window`/`localStorage` dentro de Node.
`@testing-library/react` renderiza componentes contra ese DOM simulado y te deja buscarlos como los
buscaría un usuario real (por texto visible, por rol de accesibilidad), no por detalles internos de
implementación. `jest-dom` agrega aserciones legibles (`toBeInTheDocument()`). `user-event` simula
interacciones reales (tipear, hacer click) de forma más fiel que disparar eventos DOM a mano.

**Mirá esto en el repo:** `src/stores/authStore.test.ts` (testea un store, sin ningún componente de
por medio), `src/pages/LoginPage.test.tsx` (testea un componente renderizado). `src/test/setup.ts`
carga los matchers de `jest-dom` una sola vez para todos los tests.

**Qué vas a aprender:** a testear lo que el usuario _ve y hace_, no cómo está armado el componente
por dentro — así un refactor interno no te rompe los tests si el comportamiento visible no cambió.

#### `@playwright/test`

**Qué es:** testing end-to-end (e2e): en vez de simular un DOM, abre un navegador de verdad
(Chromium acá) contra la aplicación ya compilada, y actúa como lo haría una persona real.

**Cómo funciona:** `playwright.config.ts` define un `webServer`: antes de correr los tests, Playwright
mismo ejecuta `pnpm build && pnpm preview` y espera a que el servidor conteste, para testear el
build real (no el dev server). Dentro del test usás `page.goto(url)`, `page.click(...)`,
`expect(page).toHaveURL(...)` — y Playwright espera automáticamente a que las cosas carguen, sin que
tengas que poner `sleep()` a ojo.

**Mirá esto en el repo:** `e2e/login.spec.ts` (chequea que si no estás logueado, te manda a
`/login`), `playwright.config.ts`.

**Qué vas a aprender:** la diferencia entre un test unitario (una pieza aislada, milisegundos) y un
test e2e (el flujo completo tal cual lo vive un usuario, más lento pero más realista) — un proyecto
serio usa los dos, no uno solo.

#### `husky` + `lint-staged`

**Qué es:** automatización de calidad de código en el momento de commitear, para que no dependa de
que alguien se acuerde de correr `pnpm lint` a mano.

**Cómo funciona:** `husky` te deja "engancharte" a eventos de git — acá, al evento `pre-commit`
(justo antes de que el commit se cree). `lint-staged` corre los comandos que le digas (`eslint --fix`,
`prettier --write`) _solo_ sobre los archivos que estás por commitear, no sobre todo el repo, así es
rápido incluso en un proyecto grande. Si algo no se puede arreglar automáticamente, el commit se
cancela y tenés que solucionarlo a mano antes de volver a intentar.

**Mirá esto en el repo:** `.husky/pre-commit`, la clave `"lint-staged"` en `package.json`. Probalo:
modificá un archivo con mal formato a propósito y hacé `git commit` — vas a ver cómo se arregla
solo (o te frena si el error no es autofixeable).

## Requisitos previos

- Node 20+ (probado con Node 24)
- pnpm 11

### Instalar pnpm (si nunca lo usaste)

Si venís de trabajar solo con `npm`: pnpm es otro gestor de paquetes, hace lo mismo (instalar
dependencias, correr scripts) pero comparte los paquetes entre proyectos en vez de duplicarlos, así
que es más rápido y pesa menos en disco. Elegí una de las dos formas de instalarlo:

**Opción A — con corepack (recomendada, ya viene incluido con Node 16.13+, no instala nada extra):**

```bash
corepack enable
corepack prepare pnpm@11.6.0 --activate
```

**Opción B — con npm, si `corepack` te tira error:**

```bash
npm install -g pnpm
```

Verificá que quedó instalado:

```bash
pnpm -v   # tiene que imprimir 11.x
```

De acá en adelante todo se maneja con `pnpm` en vez de `npm` — la tabla de abajo tiene el
equivalente de cada comando que ya conocés.

## Si venís de npm

| Con npm               | Acá (pnpm)                                                      |
| --------------------- | --------------------------------------------------------------- |
| `npm install`         | `pnpm install`                                                  |
| `npm install algo`    | `pnpm add algo`                                                 |
| `npm install -D algo` | `pnpm add -D algo`                                              |
| `npm uninstall algo`  | `pnpm remove algo`                                              |
| `npm run dev`         | `pnpm dev` (con pnpm no hace falta escribir `run` para scripts) |
| `npm run build`       | `pnpm build`                                                    |
| `package-lock.json`   | `pnpm-lock.yaml` — no lo edites a mano ni lo borres             |

## Instalación

```bash
pnpm install
cp .env.example .env   # ajustá VITE_API_URL / VITE_SOCKET_URL al backend real
pnpm dev
```

La app queda en `http://localhost:5173`.

## Variables de entorno

Ver `.env.example`. Todas las que consume el frontend van con prefijo `VITE_` (Vite solo expone esas al cliente):

- `VITE_API_URL` — base de la API REST (login, historial).
- `VITE_SOCKET_URL` — URL del servidor de Socket.IO.
- `WEB_PORT` — puerto donde queda expuesto el contenedor Docker (no lo lee Vite, lo lee `docker-compose.yml`).

## Scripts

```bash
pnpm dev              # servidor de desarrollo
pnpm build             # typecheck + build de producción a dist/
pnpm preview            # sirve el build de dist/ localmente

pnpm lint               # eslint
pnpm lint:fix            # eslint --fix
pnpm format              # prettier --write
pnpm format:check         # prettier --check
pnpm typecheck            # tsc -b (sin build)

pnpm test                 # vitest (unit/componentes), una corrida
pnpm test:watch            # vitest en watch
pnpm test:ui                 # vitest con UI
pnpm test:e2e                 # playwright (levanta build + preview solo)
pnpm test:e2e:ui                # playwright con UI
```

## Estructura del proyecto

```
src/
  app/router.tsx          Definición de rutas (react-router)
  components/
    ProtectedRoute.tsx     Guard que redirige a /login si no hay sesión
    ui/                    Componentes de UI reutilizables (Button, TextField, Avatar)
  features/
    auth/loginSchema.ts    Validación zod del login
    presence/               Radar: RadarView (contenedor) + RadarBlip (un usuario)
    chat/                   ChatPanel (contenedor) + RoomTabs, MessageList,
                            MessageBubble, MessageComposer
  pages/                   LoginPage, ChatPage, NotFoundPage — arman las features arriba
  services/
    api.ts                 Instancia de axios + interceptores
    authService.ts          Llamadas REST de auth
    socket.ts               Cliente de Socket.IO (singleton, tipado)
  stores/                  Zustand: authStore (persistido), presenceStore, chatStore
  i18n/                    Config de i18next + locales es/en
  types/                   Tipos compartidos (User, Room, ChatMessage) y el contrato de sockets
```

La idea: **páginas** componen **features**, **features** componen **componentes de `ui/`**. Si vas a
agregar UI nueva, primero mirá si ya existe un componente en `components/ui/` que sirva; si el
componente es específico de una feature (por ejemplo un mensaje de chat), va dentro de esa feature,
no en `ui/`.

Alias de imports: `@/` apunta a `src/` (configurado en `vite.config.ts` y `tsconfig.app.json`).

## Guía para orientarte: hooks y WebSockets

Si es la primera vez que trabajás con esto, dos conceptos van a aparecer todo el tiempo en el código.

### Hooks de React

Un hook es una función que empieza con `use` y te deja "engancharte" a cosas de React: estado,
efectos secundarios, etc. Los que vas a ver acá:

- **Hooks nativos de React** — `useState` (estado local de un componente: ej. el texto que estás
  escribiendo, en `src/features/chat/MessageComposer.tsx`) y `useEffect` (correr código cuando el
  componente aparece o algo cambia: `src/pages/ChatPage.tsx` lo usa para conectar el socket apenas
  se monta la pantalla de chat, y desconectarlo cuando salís de ahí).
- **Hooks propios del proyecto (zustand)** — `useAuthStore`, `usePresenceStore`, `useChatStore`
  (carpeta `src/stores/`) son hooks que devuelven estado _global_ en vez de estado de un solo
  componente. Por eso el header, el radar y el panel de chat pueden leer "quién está conectado" al
  mismo tiempo sin pasarse props entre ellos. Se usan igual que `useState`:
  `const user = useAuthStore((state) => state.user)`.
- **`usehooks-ts`** — librería con hooks chicos y reutilizables (`useLocalStorage`, `useDebounce`,
  etc.), para no reinventarlos. Está instalada pero todavía no se usa en ningún componente.

Para ver el patrón completo en un solo lugar, empezá leyendo `src/pages/ChatPage.tsx`.

### WebSockets (Socket.IO)

Una petición HTTP normal (lo que hace `axios` en `src/services/api.ts`) es de un solo uso: el
cliente pregunta, el servidor responde, y la conexión se cierra. Para un chat eso no alcanza —
necesitás que el servidor te avise apenas llega un mensaje nuevo o alguien se conecta, sin que el
cliente esté preguntando todo el tiempo. Para eso existen los **WebSockets**: una conexión que queda
abierta entre el navegador y el servidor, por la que los dos se pueden mandar datos en cualquier
momento. **Socket.IO** es una librería que hace esto más fácil (reconecta solo, agrupa los mensajes
en "eventos" con nombre, etc.).

Cómo se ve en este proyecto (`src/services/socket.ts` y `src/types/socket-events.ts`):

1. `connectSocket()` abre la conexión (manda el token del login en el handshake).
2. `socket.on('nombre:del:evento', callback)` — "avisame cuando el servidor mande esto". Ejemplo:
   `socket.on('chat:message:new', (message) => addMessage(message))` en `ChatPage.tsx`.
3. `socket.emit('nombre:del:evento', payload)` — "yo le mando esto al servidor". Ejemplo: enviar un
   mensaje nuevo, en `ChatPanel.tsx`.
4. Todos los eventos posibles (los que mandamos y los que esperamos recibir) están tipados en
   `src/types/socket-events.ts` — es la lista completa de "qué puede pasar" por el socket. Si el
   backend agrega un evento nuevo, se agrega ahí primero y TypeScript avisa en todos los lugares que
   falten actualizar.

Como todavía no hay backend corriendo (ver la sección de abajo), si levantás la app vas a ver el
radar vacío y el chat sin mensajes — es esperable: el frontend ya está escuchando, falta que del
otro lado alguien conteste.

## Contrato con el backend

El backend (`back_chatwind`, NestJS) todavía no implementa auth ni websockets — lo que sigue es el
contrato que este frontend ya espera, para que quien lo implemente no tenga que adivinar nada.

**REST** (`src/services/authService.ts`):

- `POST /auth/login { username, password }` → `{ user, accessToken }`
- `GET /auth/me` → `User` (requiere `Authorization: Bearer <token>`)
- `POST /auth/logout`

**Socket.IO** (`src/types/socket-events.ts` tiene los tipos exactos; el handshake manda
`auth: { token }` con el JWT):

Cliente → servidor:

- `chat:room:join(roomId)` — el cliente pide unirse a ver una sala (global/grupal/privada) y recibir su historial
- `chat:message:send({ roomId, content })` — el servidor debe asignar id/senderId/sentAt y reemitir con `chat:message:new`
- `chat:group:create({ memberIds })` — el servidor agrega al creador (lo sabe por el socket autenticado), crea la sala y responde con `chat:room:created`

Servidor → cliente:

- `presence:update(User[])` — snapshot completo de quién está conectado (para pintar el radar)
- `presence:user:joined(User)` / `presence:user:left(userId)`
- `chat:message:new(ChatMessage)`
- `chat:history({ roomId, messages })`
- `chat:room:created(Room)`

El id de sala privada se genera igual en el cliente (`private:<id1>:<id2>` con los ids ordenados), así
ambos extremos coinciden sin ida y vuelta al servidor.

## Testing

- **Unitarios/componentes**: Vitest + Testing Library + jsdom, con matchers de `@testing-library/jest-dom`
  ya cargados (`src/test/setup.ts`). Ejemplos en `src/stores/authStore.test.ts` y `src/pages/LoginPage.test.tsx`.
- **E2E**: Playwright (`e2e/`). `pnpm test:e2e` hace build + `vite preview` automáticamente antes de correr
  los tests (ver `playwright.config.ts`), así que no hace falta tener el dev server corriendo a mano.

## Git hooks (husky + lint-staged)

`pnpm install` deja corriendo lint + prettier automáticamente en cada commit sobre los archivos
modificados (ver `lint-staged` en `package.json`).

Detalle importante: el repo git tiene su raíz un nivel arriba de esta carpeta (`ChatWinD/`, que también
contiene `back_chatwind/`), así que el hook vive en `front_chatwind/.husky/` pero `core.hooksPath` es
**global a todo el repo**. Si en algún momento `back_chatwind` agrega sus propios hooks, hay que
coordinar ese `core.hooksPath` entre los dos proyectos (por ejemplo, un hook único en la raíz que
delegue según qué carpeta tenga cambios) en vez de que cada `pnpm install` se lo pise al otro.

## Docker

```bash
cp .env.example .env   # define WEB_PORT y las URLs del backend si hace falta
docker compose up --build
```

Queda expuesto en `http://<ip-de-tu-maquina>:${WEB_PORT:-8090}` — accesible por cualquiera en la
misma red local. El build es multi-stage (`Dockerfile`): compila con Node/pnpm y sirve el estático
final con nginx (`nginx.conf`, con fallback a `index.html` para que las rutas de react-router
funcionen al refrescar).

Cuando `back_chatwind` tenga su propio Dockerfile, se agrega como otro `service:` en
`docker-compose.yml` para que ambos contenedores se vean por nombre de servicio en la misma red.

## Notas / próximos pasos sugeridos

- El bundle de producción pesa ~700 KB (aviso de Vite en el build). No es problema para un chat de
  LAN, pero si crece, lo primero para achicarlo es lazy-loading de rutas con `React.lazy` en `app/router.tsx`.
- El login todavía no persiste `refreshToken` ni maneja expiración — hoy el interceptor de axios
  solo desloguea en un 401. Ajustar cuando el backend defina su esquema de tokens.
- `usehooks-ts` y `dayjs` están instalados pero todavía no se usan en ningún lado — quedan
  disponibles para cuando haga falta (ej. `dayjs` para mostrar la hora de cada mensaje).
