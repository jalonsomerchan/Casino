# Trabajo en Alon Casino

Mantén la interfaz y las reglas en español. Usa exclusivamente fichas gratuitas. Conserva el orden de los identificadores persistidos y migra los datos si añades campos.

## Juegos y economía

Añade la entrada de catálogo en src/core/store.ts y el par engine.ts e index.tsx en src/games/<id>. Usa Engine para las reglas puras de presentación y Props para la vista diferida. Registra apuestas mediante start y pay y un único retorno bruto con finish. Usa la aleatoriedad de src/core/engine.ts. Cada bot solo puede recibir su mano y datos públicos. Prueba empates, pagos, insuficiencia de fichas y reanudación. La animación y el botón de omitir deben preservar el resultado.

## Máquinas y arte

Añade seis símbolos y color por tema en src/themes/machines.ts. Calcula y documenta probabilidades si alteras líneas o pagos. Añade escenas a src/assets y ajusta las posiciones del atlas en App.css y el componente de la máquina. Para portadas usa la siguiente celda libre de public/games.jpg. Reutiliza sprites, limpia texturas al desmontar y comprueba la precaché de formatos nuevos.

## Comprobaciones

Ejecuta npm run lint, npm test y npm run build. Consulta README.md para las pruebas de Playwright con URL, los anchos móviles y la comprobación sin conexión en producción. Revisa también que las acciones principales sigan accesibles en horizontal.
