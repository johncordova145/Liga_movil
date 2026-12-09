# Reglas del Proyecto y Estándares de Desarrollo (project-rules.md)

## 1. Propósito y Alcance
Este documento establece las convenciones técnicas, reglas de negocio, estándares de calidad y herramientas utilizadas en el desarrollo de la aplicación móvil y web **Liga de Básquetbol**, aplicando la metodología **Specification-Driven Development (SDD)**.

## 2. Herramientas Estandarizadas del Curso
1. **Herramienta de Desarrollo:** Visual Studio Code con Expo SDK y React Native en lenguaje **TypeScript** (`strict` typing), permitiendo compilación multiplataforma para navegador web y dispositivos móviles.
2. **Herramienta de Interfaces Gráficas:** Componentes nativos de React Native (`View`, `ScrollView`, `TouchableOpacity`, `Modal`, `TextInput`) con sistema de diseño propio en tema oscuro (`src/theme/colors.ts`), tarjetas translúcidas (`GlassCard`), encabezados adaptativos (`LeagueHeader`) y carrusel multimedia (`FlyerCarousel`).
3. **Herramienta de Base de Datos y Servicios:**
   - **Firebase Authentication:** Gestión de sesiones mediante Correo Electrónico/Contraseña y proveedor **Google OAuth** en entorno web.
   - **Cloud Firestore:** Base de datos NoSQL en tiempo real para equipos, jugadores, partidos, estadísticas, llaves de playoffs, noticias y perfiles de usuario.
   - **Firebase Hosting:** Publicación y distribución de la aplicación móvil web responsiva.
   - **Cloudinary:** Servicio externo de almacenamiento y optimización multimedia mediante API REST (`unsigned upload preset`) para escudos de clubes y flyers promocionales.

## 3. Convenciones de Código y Arquitectura
- **Tipado Estricto:** Toda entidad de dominio debe estar declarada en `src/types/models.ts` antes de ser consumida por servicios o vistas.
- **Separación de Responsabilidades:**
  - Las pantallas (`src/screens/`) no ejecutan llamadas directas a Firestore ni Cloudinary; delegan toda operación de lectura/escritura al contexto global `LeagueContext` (`src/context/LeagueContext.tsx`).
  - La lógica matemática y de negocio (cálculo de tabla de posiciones y avance de playoffs) reside en servicios puros dentro de `src/services/`.
- **Respaldo Dual (Nube / Local):** Mediante la bandera `isFirebaseConfigured` (`src/config/firebase.ts`), el sistema opera en tiempo real contra Firebase y dispone de persistencia local (`AsyncStorage`) como entorno de respaldo.

## 4. Reglas de Negocio y Seguridad por Roles
- **Roles del Sistema (`UserRole`):**
  - `admin` (Administrador): Acceso total a CRUD de equipos, jugadores, partidos, estadísticas, playoffs, noticias y asignación de roles de usuario.
  - `planillero` (Planillero): Acceso autorizado al Panel Administrativo para registrar resultados y estadísticas de partidos.
  - `user` (Aficionado): Rol asignado por defecto al registrarse por correo o Google OAuth; acceso de solo lectura a vistas públicas y bloqueo explícito (`403`) al Panel Administrativo.
- **Integridad Deportiva:**
  - Un partido finalizado en básquetbol no puede terminar empatado (`homeScore !== awayScore`).
  - No se permite duplicar números de camiseta (`jerseyNumber`) dentro de un mismo equipo.
  - Un jugador puede registrar un máximo de **5 faltas** por encuentro.
  - No se permite eliminar un equipo que ya tenga partidos asociados en el calendario.