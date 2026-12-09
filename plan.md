# Arquitectura del Sistema y Plan Técnico (plan.md)

## 1. Arquitectura General
La aplicación implementa una arquitectura **Cliente-Nube Desacoplada** orientada a dispositivos móviles y navegadores web:
- **Capa de Presentación (`src/screens/` y `src/components/`):** Interfaces responsivas construidas con React Native y React Navigation, adaptadas tanto a pantallas táctiles de teléfonos como a navegadores de escritorio.
- **Capa de Estado Global (`src/context/LeagueContext.tsx`):** Proveedor centralizado (`LeagueProvider`) que mantiene suscripciones en tiempo real (`onSnapshot`) a las 7 colecciones de Firestore, gestiona la sesión de Firebase Auth y expone operaciones validadas a toda la interfaz.
- **Capa de Servicios y Dominio (`src/services/`):**
  - `leagueRepository.ts`: Encapsula operaciones CRUD en Firestore, listeners de autenticación y respaldo en `AsyncStorage`.
  - `cloudinaryService.ts`: Gestiona la subida directa de imágenes locales/web hacia Cloudinary mediante peticiones `FormData` sobre HTTPS (`https://api.cloudinary.com/v1_1/<cloud_name>/image/upload`), retornando `secure_url`.
  - `standingsService.ts`: Calcula tabla de posiciones, rachas y diferencias de puntos.
  - `playoffService.ts`: Construye el cuadro eliminatorio y avanza ganadores entre llaves.

## 2. Estructura de Carpetas del Proyecto
```text
liga-basquetbol-movil/
├── assets/
│   └── league/                  # Recursos gráficos y artes del torneo
├── src/
│   ├── __tests__/               # Pruebas unitarias de lógica de liga
│   ├── components/
│   │   ├── FlyerCarousel.tsx    # Carrusel horizontal de flyers y visor modal
│   │   └── LeagueUI.tsx         # Componentes visuales base (GlassCard, LeagueHeader, StatusBadge, TeamBadge)
│   ├── config/
│   │   └── firebase.ts          # Inicialización de Firebase SDK y verificación de credenciales
│   ├── context/
│   │   └── LeagueContext.tsx    # Estado global, reglas de negocio y métodos de Auth/CRUD
│   ├── data/
│   │   └── seedData.ts          # Datos iniciales de demostración
│   ├── screens/
│   │   ├── admin/               # Módulos de administración (Equipos, Jugadores, Partidos, Estadísticas, Playoffs, Noticias, Usuarios)
│   │   ├── auth/
│   │   │   └── AuthScreen.tsx   # Login con correo y Google OAuth, registro y control de rol
│   │   └── public/
│   │       ├── CalendarScreen.tsx
│   │       ├── HomeScreen.tsx
│   │       ├── LeadersScreen.tsx
│   │       ├── MatchDetailScreen.tsx
│   │       ├── MatchesScreen.tsx
│   │       ├── NewsDetailScreen.tsx
│   │       ├── NewsScreen.tsx
│   │       ├── PlayoffsScreen.tsx
│   │       ├── StandingsScreen.tsx
│   │       ├── TeamDetailScreen.tsx
│   │       └── TeamsScreen.tsx
│   ├── services/
│   │   ├── cloudinaryService.ts # Integración con API REST de Cloudinary
│   │   ├── leagueRepository.ts  # Capa de acceso a Firestore y almacenamiento local
│   │   ├── playoffService.ts    # Lógica de llaves eliminatorias
│   │   └── standingsService.ts  # Cálculo de clasificación
│   ├── theme/
│   │   └── colors.ts            # Tokens visuales de tema oscuro y etiquetas de roles
│   └── types/
│       └── models.ts            # Definiciones TypeScript de todas las entidades
├── project-rules.md
├── spec.md
├── plan.md
├── tasks.md
└── walkthrough.md