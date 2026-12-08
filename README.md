# Liga de Básquetbol Abancay F.D.P.B. — App Móvil (Expo + Firebase)

Versión móvil completa basada en el sistema web `liga-basquetbol` (HU-01 a HU-12), construida con **React Native + Expo (TypeScript)** y preparada para **Firebase (Auth, Cloud Firestore, Storage y Hosting)**.

## Módulos Implementados
- **HU-01 / HU-06 / HU-08**: Partidos por fecha, Calendario mensual con filtros combinables, Tabla de Posiciones FIBA (Victoria = 2 pts, Derrota = 1 pt, desempate Puntos → DIF → PF) y exportación/impresión PDF.
- **HU-02**: Playoffs Top 4 FIBA (Semifinales 1° vs 4° y 2° vs 3°, Tercer Puesto y Gran Final sin empates) y clasificados al Torneo Macrorregional Sur.
- **HU-03**: Gestión de Equipos, Rosters y Noticias Oficiales con subida de imágenes a Firebase Storage.
- **HU-04 / HU-05**: Planilla de estadísticas individuales por partido (`PTS`, `REB`, `AST`, `FLT` máx. 5) y Ranking de Líderes Top 10 (`PPP`, `RPP`, `APP`).
- **HU-10**: Descarga de plantilla CSV e importación masiva de jugadores por equipo.
- **HU-07 / HU-11 / HU-12**: Login/Registro, control de acceso por roles (`admin`, `planillero`, `user`) y Panel Institucional oscuro.

## Ejecutar en Desarrollo
```bash
npm install
npm test
npx expo start
```
Escanea el QR con **Expo Go** (Android/iOS) o ejecuta `npx expo start --web` para probar en navegador.

## Conectar Firebase y Subir a la Nube
1. Crea un proyecto en [Firebase Console](https://console.firebase.google.com/), habilita **Authentication (Email/Password)**, **Cloud Firestore** y **Storage**.
2. Copia `.env.example` a `.env` y completa tus credenciales `EXPO_PUBLIC_FIREBASE_*`.
3. Inicia sesión y despliega reglas + app web móvil en **Firebase Hosting**:
```bash
npx firebase-tools login
npx firebase-tools use --add
npx expo export --platform web
npx firebase-tools deploy
```
4. En la app, inicia sesión como Administrador y presiona **Poblar Cloud Firestore (Seed)** en el Panel Admin (y asigna tu rol `admin` en la colección `users/{uid}` en Firestore Console).
