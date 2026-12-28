# Alon Casino

Salón en español con 13 juegos y seis temas de tragaperras. Las fichas son gratuitas, locales y sin valor monetario. El botón + permite ajustar el saldo inicial y restablecerlo incluso con una mano abierta. El engranaje permite configurar velocidad, sonido, vibración y borrar los datos con confirmación.

## Desarrollo y validación

Con Node 24, ejecuta `npm ci` y `npm run dev`. Para reproducir las pruebas de navegador instala Chromium y WebKit con `npx playwright install chromium webkit`. Con Vite activo, apunta URL al origen que muestre la terminal.

```sh
npm run lint
npm test
npm run build
URL=http://127.0.0.1:5175/ npm run test:ui
URL=http://127.0.0.1:5175/ npm run test:webkit
npm run preview -- --host 127.0.0.1 --port 4183
# En otra terminal
URL=http://127.0.0.1:4183/ OFFLINE=1 node tests/play.mjs
```

## Publicación en GitHub Pages

El workflow `.github/workflows/deploy.yml` compila y publica `dist` al hacer push a `master` (también se puede iniciar manualmente desde Actions). En **Settings → Pages → Build and deployment**, selecciona **GitHub Actions**. El dominio `casino.alon.one` está declarado en `public/CNAME`; añade en el DNS del proveedor un registro CNAME `casino` que apunte a `<usuario>.github.io` (sustituye `<usuario>` por el propietario de este repositorio). Si GitHub muestra una verificación de dominio, añade el registro TXT que indica en la configuración.

La compilación del workflow usa la raíz `/`, adecuada para el dominio propio. Para una vista previa bajo la ruta de proyecto de Pages, ejecuta `GITHUB_PAGES=true npm run build`; en local, `npm run dev` conserva la raíz normal. Activa **Enforce HTTPS** cuando el certificado de Pages esté listo. El service worker y el manifiesto usan la base de Vite para funcionar también en una ruta de proyecto.

Vitest enumera todas las manos de cinco cartas, los resultados de Sic Bo y las apuestas de ruleta, entre otras comprobaciones. Los recorridos de Playwright abren las 13 mesas, comprueban anchos de 320, 390, 768, 844 y 1440 px, y guardan capturas en /tmp. El recorrido de juego comprueba cartera y recuperación de video póker.

## Arquitectura

- React, TypeScript y Vite. Cada carpeta en src/games expone un motor y una vista diferida. El motor recibe estado, acción, ficha y saldo. El resultado queda decidido al actuar. Omitir solo termina la presentación.
- src/core/engine.ts usa Web Crypto con rechazo y Fisher–Yates. Los pagos de finish son brutos y se redondean a dos decimales. La interfaz muestra el cambio neto. Las tablas y reglas se consultan debajo del tablero.
- src/core/store.ts guarda en localStorage bajo alon-v1 la cartera, movimientos por ronda, manos pendientes, ajustes, estadísticas e historial. El saldo inicial es 10.000. El tiempo se mide en intervalos visibles de cinco segundos. Los datos se vinculan al origen y al navegador. Evita jugar simultáneamente en varias pestañas. El almacenamiento tiene cuota limitada.
- Motion anima los cambios de pantalla. SVG dibuja ruedas y dados. PixiJS reproduce los ciclos del hipódromo. Los efectos se sintetizan mediante Web Audio y empiezan desactivados.
- Para instalar, sirve dist en la raíz de un origen HTTPS o localhost, abre la aplicación con conexión y espera a que se complete la caché. En iOS usa Compartir y Añadir a pantalla de inicio. El service worker comprueba actualizaciones cada minuto y solicita activación en el salón. Conserva el origen para mantener las partidas.

## Ampliación

1. Añade al final de ids, titles y groups en src/core/store.ts. Conserva los índices guardados. Migra seconds y otros datos antiguos si cambia el esquema. Actualiza el total de la portada y los recorridos de pruebas.
2. Crea src/games/identificador/engine.ts con run de tipo Engine. Usa start una vez por ronda, pay para ampliaciones y finish para liquidar. Añade estado serializable en fresh. En index.tsx exporta por defecto una vista Props, envía acciones con go y muestra reglas con Table. Vite descubre la carpeta automáticamente.
3. En src/themes/machines.ts cada fila lleva nombre, color y seis símbolos ordenados por premio. Para cambiar probabilidades, líneas o número de símbolos, actualiza también el motor de slots, sus reglas y la esperanza matemática de las pruebas. En la modalidad clásica cada línea gana con probabilidad 1/36 y el retorno medio total es 210/216.
4. Usa recursos propios en src/assets e impórtalos desde el módulo. public/games.jpg es un atlas 4×4 por filas. src/assets/themes.jpg contiene dos columnas y cuatro filas, con seis escenarios, crupier y tribuna. Ajusta las posiciones CSS si cambias la cuadrícula. Incluye extensiones nuevas en globPatterns de vite.config.ts y verifica el modo offline.

## Avances y estadísticas

Las seis máquinas ofrecen dos modalidades. Clásica conserva la tabla original. Avances cuesta una sola apuesta y permite hasta dos desplazamientos de un rodillo hacia abajo. Cada flecha muestra el símbolo entrante. El motor sortea 15 símbolos independientes con probabilidad 1/6 al empezar, guarda el tablero de mayor retorno y liquida una vez al cobrar o terminar. Las cinco líneas pagan ×1, ×1, ×2, ×2, ×3 o ×5 según el símbolo. La probabilidad inicial por línea es 1/36. El retorno inicial esperado es 70/216. Tras avanzar depende de las decisiones. En un millón de simulaciones, mover siempre dos veces el primer rodillo y conservar el mejor tablero devolvió de media 0,743 fichas por ficha apostada. El máximo teórico de cada tirada con conocimiento de los 15 símbolos promedió 1,543 en esa simulación. El jugador ve únicamente el siguiente símbolo de cada rodillo. Para repetir el cálculo ejecuta `node tests/slot-return.mjs`.

El panel Estadísticas usa el historial completo de rondas cerradas y excluye recargas. Pérdidas suma la diferencia entre coste y cobro solo en rondas perdedoras. Balance suma todos los cobros menos todas las apuestas. Los filtros de días usan fechas locales incluyendo hoy. El tiempo es histórico. Las rondas de tragaperras guardadas antes del desglose por tema se cuentan en el total general del juego.

Con la vista previa activa, ejecuta `node tests/upgrades.mjs` para comprobar los avances, su recuperación, el resultado de la ruleta y los filtros. Añade WEBKIT=1 para probar WebKit.

## Tableros móviles

La altura del tablero se adapta al espacio visible del navegador mediante dvh y consultas de tamaño en src/mobile.css. La ayuda se abre desde el botón de interrogación. En tragaperras, toca el nombre de la máquina para cambiar de tema antes de girar. Las acciones pasan al lateral al girar el móvil.

Con la vista previa en el puerto 4183 ejecuta `node tests/mobile.mjs` y `node tests/dense.mjs`. Usa WEBKIT=1 para repetirlas en WebKit. Comprueban el tamaño del documento y los límites de los controles en varias orientaciones, incluidas manos divididas, cinco rivales y tres cartones.

La prueba `node tests/slots-layout.mjs` mide las dimensiones y la posición de la máquina, la cabecera y los rodillos en siete tamaños de pantalla, durante el giro, los dos avances, el cobro y la modalidad clásica. La máquina reserva el espacio de los controles incluso cuando no se muestran; solo cambia de tamaño si cambia la pantalla.

`node tests/stable-layout.mjs` comprueba la geometría del tablero y las zonas principales de los trece juegos al cambiar de estado, en cinco tamaños. En móvil la mesa reserva una altura estable para las fichas y acciones; los controles condicionales de juegos con varias fases conservan su propio espacio.

## Analítica anónima

Analítica anónima: contamos visitas y partidas mediante eventos agregados. No utilizamos cookies, identificadores ni datos de cuenta. Se respeta No rastrear (DNT) y Global Privacy Control (GPC). Solo se envían eventos de uso en el dominio de producción; nunca se envían identificadores, URLs completas ni datos personales. No se guardan colas de reintentos. Solo se cuentan rondas virtuales, sin importes, apuestas, premios ni saldos.
