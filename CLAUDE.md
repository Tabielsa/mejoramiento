# Motor de mejoramiento habitacional (Zenobia Studio)

Producto para institutos provinciales de vivienda (IPV): una línea de microcrédito para refacciones en barrios populares que se sostenga financieramente. Tiene tres vistas en una sola página:

- **Para el instituto** (`#instituto`): motor de la línea. Cuota, mora, indexación, cobranza, estructura de capital (filantrópico, público y senior), recupero, fondo revolvente, matriz de estrés mora × inflación y tablero operativo con umbrales.
- **Suelo** (`#suelo`): regularización negociada en suelo privado, con el esquema de Terra Nova (Brasil). Las familias pagan el lote en cuotas, el propietario cobra una parte en vez de seguir en juicio y el acuerdo se homologa. La vista muestra la caja del regularizador (descalce, recuperación, TIR) y cuántas familias llegan al mes 24 con el lote al día. Ese historial puede pasar al motor como cartera y mora base.
- **Para las familias** (`#familias`): catálogo de mejoras con presupuesto por partida, días de obra y cuota. Al final tiene una sección para el instituto que calcula el ticket promedio de una cartera y lo carga en el motor.

Idioma: español rioplatense, con voseo. Moneda: pesos de hoy por defecto; el motor calcula en USD reales y convierte para mostrar.

## Estructura

```
index.html        marcado de las dos vistas y navegación
css/estilos.css   estilos; las reglas de cada vista van con prefijo #v-instituto o #v-familias
js/datos.js       TODOS los supuestos y referencias (campos del motor, catálogo, mora de referencia, presets)
js/modelo.js      lógica pura sin DOM: unit(), port(), cascada(), umbral(), presupuesto(), cuota(), ticketCartera(), suelo(), tir()
js/motor.js       interfaz del motor
js/familias.js    interfaz del catálogo
js/suelo.js       interfaz de la regularización del suelo (gráfico de caja en SVG)
js/app.js         navegación por hash, arranque y puentes al motor (ticket del catálogo, cartera del suelo)
tests/check.js    chequeos del modelo con valores de referencia
REFERENCIAS.md    fuentes y valores detrás de cada supuesto, con fecha; qué es dato y qué es estimación
```

Son scripts clásicos que cuelgan de `window.Zen`, sin módulos ni build, para que funcionen abriendo `index.html` directo desde el disco y con drag and drop en Netlify. No agregar dependencias sin necesidad.

## Cómo trabajar

- Abrir `index.html` en el navegador. No hace falta servidor.
- Después de tocar `datos.js` o `modelo.js`: `node tests/check.js`. Si un cambio de supuestos es intencional, actualizar los valores esperados del test y anotar por qué en el commit.
- Estado: cada vista guarda sus inputs en localStorage (`zen-motor`, `zen-familias`); el ticket viaja en `zen-ticket`. Si se cambia la forma de los datos guardados, cambiar la clave para no romper estados viejos.

## Modelo (resumen)

- **Crédito** (`unit`): cuota francesa en términos reales sobre obra × (1 + honorarios). Hay tres ajustes: UVA (la cuota real es constante), CVS (la cuota sigue a los salarios con rezago) y pesos fijos (la cuota se licúa con la inflación realizada frente a la pactada). El ingreso real cae en promedio por el rezago de ajuste de L meses. La mora anual es la base más `elas` puntos por cada punto de cuota/ingreso sobre el tope, y baja `opRed`% si cobra un operador. Al caer en mora se recupera `rec` (o `opRec`) del saldo; si hay seguro, `segCob` de los casos se cobra completo.
- **Línea** (`port`): estructura fija + técnicos (uno cada `otec` obras), estructura de capital propuesta (tramo filantrópico `fil` 20% y público `pub` 10%, subordinados, con sus costos; senior por el resto), punto de equilibrio en familias por año y fondo revolvente (lo que vuelve por peso prestado, en ciclos de `plazo` meses).
- **Cascada** (`cascada`): el margen de la línea absorbe la mora primero; los tramos solo cubren el **déficit** de un ciclo (`−res × plazo/12`). El déficit bruto (antes de recuperos) se reparte según `orden` (`prorata` 2:1 por tamaño, `fil` primero o `pub` primero, y después el senior); lo que se recupera reestructurando vuelve según `prio` (`prorata`, `sen` primero o `pub` primero). Neto = bruto − recuperado. El contrato todavía no define orden ni prioridad, por eso son opciones.
- **Umbrales** (`umbral`): bisección sobre la mora base. La vista calcula desde qué mora la línea consume capital y desde cuál pierde el senior. Con los supuestos actuales: 14,1% y 19,4% con recupero proporcional, o 28,4% si lo recuperado repone primero al senior. Esto alimenta el tablero de control.
- **Suelo** (`suelo`): caja mensual del regularizador en USD. Antes de homologar paga gestión judicial y mensura; al homologar, el anticipo al propietario. Después cobra las cuotas, pasa al propietario su parte y paga el equipo social; al final, la escrituración. La mora del lote reasigna una parte de los lotes a otra familia que sigue pagando. Devuelve el capital necesario (punto más bajo de la caja), el mes de recuperación, la TIR anual y las familias al día en el mes 24.
- **Catálogo** (`presupuesto`): por mejora, materiales por unidad más horas de cuadrilla × (oficial + ayudante UOCRA) × factor. Encima, imprevistos y honorarios.

## Diseño

- Paleta de los motores: pizarra `#2E3E46` protagonista, oliva `#5A6B49`, arena `#EDE8DF`, terracota `#9a5a3a`. Tipografía única: Montserrat.
- Sin puntos separadores en la interfaz; la información se separa con planos llenos, no con líneas divisorias.
- Nada que parezca generado por IA: sin gradientes violetas, sin emojis, sin etiquetas en mayúsculas espaciadas.
- Los títulos dicen el hallazgo ("Con 600 familias por año, la línea deja…"), no el tema.
- Probar en 390 px de ancho: nada debe desbordar horizontalmente.

## Fuentes de los supuestos (nov 2026)

El detalle completo está en `REFERENCIAS.md`. Si cambiás un supuesto en `datos.js`, actualizá ahí la fuente o marcalo como estimación de Zenobia.

- Mora: Gobierno de Mendoza (IPV, ene 2025): Construyo Mi Casa 7%, Mendoza Construye Línea I 26%, promedio provincial 18%, cartera general 36%. Fundación Vivienda Digna, incobrabilidad cercana al 5% (El Cronista, 2023). Vivenda, PAR90 7% (BID BR-G1012). Crédito a familias 17,5% (U. Austral y EcoGo, jun 2026). Fintech 30,5% (Cámara Fintech e ITBA).
- Inflación: REM BCRA de oct 2026 (2027: 21,9%). Salarios no registrados del INDEC con cinco meses de rezago.
- Cobranza: Karlan, Morten y Zinman, NBER w17952. Los recordatorios funcionan con el nombre de alguien conocido; por eso firma el técnico.
- Costos: UOCRA zona A, nov 2026 (oficial $6.697/h, ayudante $5.696/h). iProfesional (oct 2026), colocación por m². Los Andes (jul 2026), techo y chapa. Reporte Inmobiliario (oct 2026), baño testigo. Vivienda económica en Mendoza (nov 2026).
- Estructura de capital: propuesta preliminar de Zenobia, con tramo filantrópico de 20% y público de 10% (subordinado total de 30%) que comparten las primeras pérdidas 2:1.
- Capital catalítico: GIIN (primera pérdida catalítica); Quipu, Colombia (scoring alternativo, BID Lab CO-G1050 con US$700.000 en recuperación contingente, Kiva y un piloto DeFi con Mercy Corps).
- Suelo: Terra Nova Regularizações Fundiárias (Albuquerque, Lincoln Institute, 2013). Ley 27.453: los inmuebles de los barrios del RENABAP están declarados de utilidad pública; sin avenimiento, la AABE va a juicio. Hay un proyecto de ley que propone derogar el esquema de expropiación (verificar su estado).
- Los valores del motor (estructura central, obras por técnico, elasticidad de la mora, efecto del operador) y las cantidades y rendimientos del catálogo son **estimaciones de Zenobia sin validar**.

## Próximos pasos

1. **Validar costos** con 3 a 5 presupuestos reales de un corralón y de cuadrillas de barrio en el municipio del piloto. Se carga en `datos.js → familias.R`.
2. **Contrato de la estructura**: fijar juntos el orden de absorción y la prioridad de recupero (ver la tabla del motor) y el costo de cada tramo.
3. **Validar el suelo** con un caso real: valor del suelo, honorarios judiciales y de mensura, y qué porcentaje aceptaría un propietario.
4. **Scoring con datos alternativos** (lección de Quipu): pagos del lote, fotos del avance de obra y referencias del técnico, para reemplazar la elasticidad fija de la mora.
5. **Vista territorio** (`#territorio`): priorizar barrios para las gestiones.
   - Polígonos de barrios del RENABAP, en CSV y GeoJSON en datos.gob.ar.
   - Radios del Censo 2022 con la calidad constructiva y de materiales (REDATAM o portal geoestadístico del INDEC).
   - Corralones desde OpenStreetMap.
   - Índice simple: familias del barrio × % de viviendas con calidad constructiva baja en los radios que lo cruzan × cercanía a un corralón. Mapa con Leaflet.
6. **Precios de corralón**: planilla mensual que alimente el catálogo en lugar de los precios fijos.
7. **Pedidos y entrega con QR**: el técnico genera la lista de materiales desde el presupuesto y el pago al corralón se libera contra la entrega confirmada.
8. **Calibración con cosechas** del piloto (PAR30/60/90 y roll rates) para reemplazar la mora base.
9. **Operador de cobranza**: reemplazar `opRed`, `opRec`, `opFee` y `opSucc` con datos de un operador real.
