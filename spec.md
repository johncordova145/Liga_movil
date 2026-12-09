# Especificación de Requisitos y Modelo de Datos (spec.md)

## 1. Actores del Sistema
- **Aficionado (`user`):** Consulta tabla de posiciones, calendario, resultados, líderes estadísticos, cuadro de playoffs, noticias y flyers oficiales.
- **Planillero (`planillero`):** Gestiona marcadores y planillas de estadísticas individuales por partido.
- **Administrador (`admin`):** Administra integralmente clubes, plantillas, programación, fase final, publicaciones multimedia y permisos de usuarios.

## 2. Historias de Usuario Implementadas
- **HU-01 (Gestión de Calendario y Partidos):** Como administrador, quiero programar encuentros indicando equipo local, visitante, fecha/hora, sede y fase para mantener actualizado el fixture del torneo.
- **HU-02 (Generación y Avance de Playoffs):** Como administrador, quiero generar automáticamente las llaves eliminatorias según la clasificación y registrar ganadores para avanzar las rondas hasta la final.
- **HU-03 (Gestión de Clubes, Jugadores y Noticias):** Como administrador, quiero crear y editar equipos con escudo en Cloudinary, gestionar jugadores y publicar noticias oficiales con imágenes promocionales.
- **HU-04 (Registro de Resultados):** Como administrador o planillero, quiero registrar el marcador final de los encuentros validando que no existan empates en partidos finalizados.
- **HU-05 (Tabla de Posiciones Automática):** Como aficionado, quiero visualizar la tabla de posiciones calculada automáticamente por categoría (partidos jugados, ganados, perdidos, puntos a favor, puntos en contra y diferencia).
- **HU-06 (Planilla de Estadísticas Individuales):** Como planillero o administrador, quiero cargar puntos, rebotes, asistencias y faltas por jugador en partidos finalizados, recibiendo alertas si la suma individual difiere del marcador global.
- **HU-07 (Autenticación Multi-Proveedor):** Como usuario, quiero registrarme e iniciar sesión con correo/contraseña o con mi cuenta de Google (en web) para acceder a mi perfil.
- **HU-08 (Consulta de Líderes y Perfiles):** Como aficionado, quiero consultar el ranking de mejores anotadores, reboteadores y asistidores, así como el detalle de cada club y encuentro.
- **HU-09 (Cartelera Visual de Flyers):** Como aficionado, quiero explorar los flyers y artes del torneo en un carrusel interactivo en la pantalla de inicio y ampliarlos en pantalla completa.
- **HU-10 (Importación Masiva de Jugadores):** Como administrador, quiero importar múltiples jugadores por lote para agilizar la inscripción de plantillas.
- **HU-11 (Control de Acceso por Roles):** Como administrador, quiero asignar roles (`admin`, `planillero`, `user`) y restringir el acceso al panel administrativo a usuarios no autorizados.

## 3. Modelo de Datos en Cloud Firestore (7 Colecciones)

### 3.1. Colección `teams`
| Campo | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | `string` | Identificador único del club (`team-...`) |
| `name` | `string` | Nombre oficial del equipo |
| `code` | `string` | Sigla de 3 letras en mayúsculas |
| `category` | `string` | Categoría competitiva (ej. `hombres`, `mujeres`) |
| `zone` | `string` | Grupo o zona del torneo (por defecto `Zona A`) |
| `city` | `string` | Ciudad de procedencia (por defecto `Abancay`) |
| `coach` | `string` | Nombre del director técnico |
| `founded` | `number \| null` | Año de fundación |
| `flagUrl` | `string \| null` | URL segura del escudo alojado en Cloudinary |

### 3.2. Colección `players`
| Campo | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | `string` | Identificador único del jugador (`pl-...`) |
| `teamId` | `string` | Referencia al `id` de `teams` |
| `firstName` | `string` | Nombres del deportista |
| `lastName` | `string` | Apellidos del deportista |
| `jerseyNumber` | `number` | Número de dorsal (único por equipo) |
| `position` | `string` | Posición en cancha (`Base`, `Escolta`, `Alero`, `Ala-Pívot`, `Pívot`) |
| `heightCm` | `number \| null` | Estatura en centímetros |
| `birthdate` | `string \| null` | Fecha de nacimiento |
| `photoUrl` | `string \| null` | URL de fotografía opcional |

### 3.3. Colección `matches`
| Campo | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | `string` | Identificador único del partido (`match-...`) |
| `homeTeamId` | `string` | ID del equipo local |
| `awayTeamId` | `string` | ID del equipo visitante |
| `playedAt` | `string` | Fecha y hora en formato ISO 8601 |
| `stage` | `string` | Fase del torneo (ej. `Fase Regular`) |
| `venue` | `string` | Escenario deportivo (ej. `Coliseo Cerrado de Abancay`) |
| `status` | `string` | Estado: `scheduled`, `live` o `finished` |
| `homeScore` | `number \| null` | Puntos del equipo local |
| `awayScore` | `number \| null` | Puntos del equipo visitante |
| `notes` | `string \| null` | Observaciones del encuentro |

### 3.4. Colección `player_match_stats`
| Campo | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | `string` | Identificador del registro estadístico (`st-...`) |
| `gameMatchId` | `string` | Referencia al encuentro en `matches` |
| `playerId` | `string` | Referencia al jugador en `players` |
| `teamId` | `string` | Referencia al equipo en `teams` |
| `points` | `number` | Puntos anotados |
| `rebounds` | `number` | Rebotes capturados |
| `assists` | `number` | Asistencias realizadas |
| `fouls` | `number` | Faltas personales cometidas (0 a 5) |

### 3.5. Colección `playoff_matches`
Almacena los cruces eliminatorios generados dinámicamente por `playoffService.ts`, vinculando llaves de semifinales/cuartos con la final y propagando automáticamente al ganador.

### 3.6. Colección `news`
| Campo | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | `string` | Identificador de la publicación (`news-...`) |
| `userId` | `string` | ID del autor |
| `authorName` | `string` | Nombre visible del autor |
| `title` | `string` | Titular de la noticia o flyer |
| `slug` | `string` | Identificador amigable para URL |
| `excerpt` | `string \| null` | Bajada o resumen corto |
| `content` | `string` | Cuerpo completo del comunicado |
| `imageUrl` | `string \| null` | URL del banner o flyer alojado en Cloudinary |
| `publishedAt` | `string \| null` | Fecha de publicación (si no es nulo, aparece en Inicio y Noticias) |
| `createdAt` | `string` | Fecha de creación del registro |

### 3.7. Colección `users`
| Campo | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | `string` | UID generado por Firebase Authentication |
| `name` | `string` | Nombre completo o `displayName` de Google |
| `email` | `string` | Correo electrónico en minúsculas |
| `role` | `string` | Rol asignado: `admin`, `planillero` o `user` |
| `createdAt` | `string` | Fecha de registro en formato ISO 8601 |