# Guía de Verificación y Flujo Funcional (walkthrough.md)

## 1. Requisitos Previos para la Ejecución
- Navegador web moderno (Chrome, Brave, Edge o Safari) en computadora (vista móvil `F12` + `Ctrl + Shift + M`) o smartphone.
- Acceso al enlace público desplegado en **Firebase Hosting**.

## 2. Flujo Paso a Paso para Verificación y Capturas Reales

### Paso 1: Pantalla Principal (`HomeScreen.tsx`)
1. Ingresar a la URL desplegada de la aplicación.
2. Verificar en la parte superior el encabezado institucional con el indicador de conexión activa a Firebase.
3. Deslizar horizontalmente el bloque **Cartelera y Líderes del Torneo** (`FlyerCarousel`), cargado desde Cloudinary, y tocar uno de los artes para abrir el visor modal en pantalla completa.
4. Revisar debajo la sección de **Partidos Destacados** y el resumen de la **Tabla de Posiciones**.
*(Insertar aquí Captura 1: Vista móvil de HomeScreen con el carrusel de flyers y partidos).*

### Paso 2: Consulta de Clasificación, Equipos, Líderes y Playoffs
1. Navegar mediante la barra inferior o accesos rápidos a **Posiciones** (`StandingsScreen`), verificando el ordenamiento por victorias y diferencia de puntos.
2. Abrir **Equipos** (`TeamsScreen`) y seleccionar un club (`TeamDetailScreen`) para visualizar su escudo desde Cloudinary y su plantilla de jugadores con dorsales.
3. Ingresar a **Líderes** (`LeadersScreen`) y **Playoffs** (`PlayoffsScreen`) para comprobar las estadísticas acumuladas y las llaves eliminatorias.
*(Insertar aquí Captura 2: Vista móvil de Tabla de Posiciones / Detalle de Equipo con escudo en Cloudinary).*

### Paso 3: Autenticación y Control de Roles (`AuthScreen.tsx`)
1. Seleccionar la pestaña **Cuenta** en la barra inferior.
2. Verificar la presencia del formulario de **Iniciar Sesión / Registrarse** y el botón **Continuar con Google**.
3. Iniciar sesión con una cuenta de Google o correo de aficionado y comprobar que el sistema crea el perfil con rol **Aficionado (`user`)** y muestra el mensaje de **Acceso Restringido (403)** al intentar entrar al área administrativa.
4. Cerrar sesión e ingresar con una cuenta con rol **Administrador (`admin`)** para habilitar el botón **Ir al Panel Administrativo**.
*(Insertar aquí Captura 3: Pantalla AuthScreen mostrando el botón Continuar con Google y el control de rol).*

### Paso 4: Gestión en el Panel Administrativo (`src/screens/admin/`)
1. Ingresar al **Panel Administrativo** con la cuenta `admin`.
2. Abrir **Gestión de Equipos**, editar o crear un club adjuntando su escudo mediante **Cloudinary** y guardar los cambios.
3. Abrir **Noticias Oficiales**, publicar un nuevo artículo o flyer con imagen en Cloudinary y regresar a **Inicio** para verificar que aparece automáticamente en el carrusel.
4. Abrir **Partidos / Estadísticas**, registrar el resultado de un encuentro finalizado y cargar puntos, rebotes, asistencias y faltas por jugador.
*(Insertar aquí Captura 4: Panel Administrativo gestionando equipos/noticias con imágenes en Cloudinary).*