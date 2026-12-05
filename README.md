# Foco · un momento a la vez

Foco es un temporizador Pomodoro minimalista de escritorio para Windows, construido con Electron. Esta versión parte del código original de Foco 1.0.0 y añade un selector de idioma, traducciones y una página de presentación.

## Características

- Temporizador de enfoque, descansos cortos y largos, y duraciones configurables.
- Plan de tareas con notas, reordenación y plantillas.
- Estadísticas, historial y objetivo diario.
- Modo mini, modo zen, temas, sonidos y ruido ambiente.
- Copia de seguridad e importación de datos desde Ajustes.
- Interfaz en español, inglés, francés, portugués y alemán. El idioma se elige en **Ajustes → Idioma** y queda guardado. Si no hay preferencia guardada se utiliza el idioma del sistema si es compatible; en caso contrario, español.

Las traducciones se han preparado con ayuda automática y conviene que las revise una persona nativa antes de una publicación definitiva. Los nombres de tareas y las notas no se traducen.

## Requisitos y ejecución

Necesitas Node.js LTS y npm. En la carpeta del proyecto:

```bash
npm ci
npm start
```

Para crear un ejecutable portable de Windows x64:

```bash
npm run dist
```

Se generará `dist/Foco-Pomodoro-1.1.0.exe`. El ejecutable no está firmado digitalmente; Windows SmartScreen puede mostrar una advertencia. Solo ejecútalo si confías en el origen y has comprobado el archivo. El `.exe` 1.0.0 anterior **no incluye** las mejoras de esta versión.

## Datos

La aplicación almacena plan, ajustes, plantillas e historial localmente en el perfil de Electron del equipo. Haz una copia de seguridad desde **Ajustes → Exportar** antes de cambiar de versión. Cambiar de idioma no traduce ni modifica las tareas existentes. La landing es independiente de la app y no tiene acceso a esos datos.

## Archivos

- `main.js`, `preload.js`: ventana y funciones nativas de Electron.
- `index.html`, `i18n.js`: interfaz y traducciones.
- `assets/`: iconos de la aplicación.
- `docs/`: landing estática para GitHub Pages, con sus imágenes y estilos.
- `package.json`, `package-lock.json`, `afterPack.js`: dependencias y compilación.
- `PUBLICAR-EN-GITHUB.md`: guía paso a paso para crear el repositorio **Foco**, publicar la landing y distribuir el ejecutable mediante GitHub Releases.

No subas `node_modules/`, `dist/`, contraseñas ni archivos `.env` al repositorio. El ejecutable actualizado se distribuye preferiblemente en **Releases**, no dentro del código fuente.

## Licencia

El `package.json` original declara MIT. Comprueba que tienes los derechos necesarios sobre el código, los recursos y las dependencias antes de distribuirlos y añade el aviso de licencia y autoría que corresponda.
