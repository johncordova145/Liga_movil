# Plan de Tareas, Estado de Implementación y Limitaciones (tasks.md)

## 1. Tareas Completadas
- [x] **T-01:** Configuración de proyecto Expo + TypeScript y estructura modular SDD.
- [x] **T-02:** Diseño del sistema visual oscuro (`colors.ts` y `LeagueUI.tsx`) adaptado a móvil y web.
- [x] **T-03:** Implementación del motor de tabla de posiciones (`standingsService.ts`) y ranking de líderes estadísticos (`LeadersScreen.tsx`).
- [x] **T-04:** Implementación de gestión de clubes, jugadores e importación por lotes (`LeagueContext.tsx` y pantallas de `src/screens/admin/`).
- [x] **T-05:** Registro de partidos, validación de no empate en básquetbol y planilla de estadísticas con control de máximo 5 faltas.
- [x] **T-06:** Generación automática y seguimiento de llaves de Playoffs (`playoffService.ts` y `PlayoffsScreen.tsx`).
- [x] **T-07:** Migración del almacenamiento de imágenes (escudos y noticias) hacia **Cloudinary** (`cloudinaryService.ts`).
- [x] **T-08:** Implementación del carrusel interactivo de flyers y artes del torneo (`FlyerCarousel.tsx`) integrado en `HomeScreen.tsx`.
- [x] **T-09:** Implementación de autenticación con Correo/Contraseña y **Google OAuth** en `AuthScreen.tsx` con creación automática de perfil en Firestore.
- [x] **T-10:** Compilación web (`npx expo export -p web`) y despliegue productivo en **Firebase Hosting**.

## 2. Limitaciones Técnicas y Funcionalidades Pendientes (Transparencia SDD)
1. **Alcance Multiplataforma de Google OAuth:** El inicio de sesión mediante ventana emergente de Google (`signInWithPopup`) está habilitado exclusivamente para la versión **Web** desplegada en Firebase Hosting. En ejecuciones nativas móviles (Android/iOS), el acceso se realiza mediante Correo Electrónico y Contraseña.
2. **Almacenamiento Multimedia en Servicio Externo:** Para mantener la infraestructura dentro de la capa gratuita sin requerir cuenta de facturación en Google Cloud, se sustituyó Firebase Storage por **Cloudinary** mediante un `unsigned upload preset`.
3. **Distribución como Aplicación Web Móvil (PWA):** La entrega productiva se realiza mediante Firebase Hosting con interfaz responsiva móvil; la generación de binarios nativos firmados (`.apk` / `.aab` mediante EAS Build) queda fuera del alcance de esta versión.