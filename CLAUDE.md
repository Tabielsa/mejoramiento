# Motor de mejoramiento habitacional (Zenobia Studio)

Producto para institutos provinciales de vivienda (IPV): una línea de microcrédito para refacciones en barrios populares que se sostenga financieramente. Tiene cuatro vistas en una sola página:

- **Para el instituto** (`#instituto`): motor de la línea. Cuota, mora, indexación, cobranza, estructura de capital (filantrópico, público y senior), recupero, fondo revolvente, matriz de estrés mora × inflación y tablero operativo con umbrales.
- **Suelo** (`#suelo`): regularización negociada en suelo privado, con el esquema de Terra Nova (Brasil). Las familias pagan el lote en cuotas, el propietario cobra una parte en vez de seguir en juicio y el acuerdo se homologa. La vista muestra la caja del regularizador (descalce, recuperación, TIR) y cuántas familias llegan al mes 24 con el lote al día. Ese historial puede pasar al motor como cartera y mora base.
- **Territorio** (`#territorio`): barrios populares del RENABAP en un mapa (Leaflet), con un índice simple de prioridad, ranking y ficha por barrio (familias, superficie, registro). Las familias del barrio elegido pueden pasar al motor como cartera.
- **Para las familias** (`#familias`): catálogo de mejoras con presupuesto por partida, días de obra y cuota. Al final tiene una sección para el instituto que calcula el ticket promedio de una cartera y lo carga en el motor.

Idioma: español rioplatense, con voseo. Moneda: pesos de hoy por defecto; el motor calcula en USD reales y convierte para mostrar.

## Estructura

```
index.html        marcado de las cuatro vistas y navegación
css/leaflet/      estilos e íconos de Leaflet 1.9.4 (copia de unpkg)
js/vendor/leaflet.js  Leaflet 1.9.4 con LEAFLET-LICENSE (BSD-2)
css/estilos.css   estilos; las reglas de cada vista van con prefijo #v-instituto o #v-familias
js/datos.js       TODOS los supuestos y referencias (campos del motor, catálogo, mora de referencia, presets)
js/modelo.js      lógica pura sin DOM: unit(), port(), cascada(), umbral(), presupuesto(), cuota(), ticketCartera(), suelo(), tir(), prioridad()
js/motor.js       interfaz del motor
js/familias.js    interfaz del catálogo
js/suelo.js       interfaz de la regularización del suelo (gráfico de caja en SVG)
js/territorio.js  interfaz del territorio: mapa Leaflet, ranking, ficha y puente al motor
js/territorio-datos.js  360 barrios de Mendoza con polígonos, censo y servicios, GENERADO por tools/renabap.js (no editar a mano)
js/corralones-datos.js  corralones y ferreterías de OpenStreetMap, GENERADO por tools/corralones.js
js/territorio-dinamica.js  dinámica del suelo (Dynamic World) y edificaciones (Open Buildings) por barrio, GENERADO por tools/dinamica.js; hoy vale null (sin datos)
js/app.js         navegación por hash, arranque y puentes al motor (ticket del catálogo, cartera del suelo y del territorio)
tools/renabap.js  convierte el GeoJSON del RENABAP en js/territorio-datos.js (filtra una provincia y guarda el centro de cada barrio)
tools/corralones.js  consulta Overpass y escribe js/corralones-datos.js
tools/dinamica_gee.py  script para Colab con Earth Engine: construido, suelo desnudo y árboles por barrio y en un anillo de 250 m, verano 2019 contra verano 2025, más edificaciones de Open Buildings V3 y 2.5D Temporal (2016 contra 2023); exporta un CSV a Drive
tools/dinamica.js  convierte ese CSV en js/territorio-dinamica.js (con --salida escribe en otro archivo)
tools/censo.js    lee radios (shapefile) e indicadores de hogares (CSV) del Censo 2022, escribe datos/radios-<prov>.json y cruza radios con barrios
datos/radios-50.json  radios de Mendoza con hogares y proporciones sin techo, piso y cielorraso de tipo 1 (2,6 MB, solo lo usa tools/renabap.js)
tests/check.js    chequeos del modelo con valores de referencia
REFERENCIAS.md    fuentes y valores detrás de cada supuesto, con fecha; qué es dato y qué es estimación
entrega-expertos/ entregable para testear: mejoramiento.zip (index.html, css/, js/, img/) y LEEME.txt; rearmar el zip desde la raíz cuando cambie la app
.claude/launch.json  servidor de vista previa estatico (puerto 8765, la app)
```

Son scripts clásicos que cuelgan de `window.Zen`, sin módulos ni build, para que funcionen abriendo `index.html` directo desde el disco y con drag and drop en Netlify. No agregar dependencias sin necesidad. La única externa es Leaflet 1.9.4, que va copiada en el repo (`js/vendor/leaflet.js` con su licencia BSD-2 y `css/leaflet/`), porque el visor de artifacts bloquea estilos externos; son los mismos archivos de unpkg (coinciden los hashes SRI). Montserrat y los mosaicos del mapa siguen necesitando internet; si Leaflet no carga, el territorio muestra el ranking sin mapa.

## Cómo trabajar

- Abrir `index.html` en el navegador. No hace falta servidor.
- Después de tocar `datos.js`, `modelo.js` o `tools/renabap.js`: `node tests/check.js`. Si un cambio de supuestos es intencional, actualizar los valores esperados del test y anotar por qué en el commit.
- Datos del territorio: hoy salen de la capa del IGN `ign_riesgo:barrios_renabap_2023` (el servidor de datos.gob.ar daba 502). Para regenerarlos:
  1. Bajar el recuadro de Mendoza del WFS: `https://wms.ign.gob.ar/geoserver/ign_riesgo/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=ign_riesgo:barrios_renabap_2023&outputFormat=application/json&srsName=EPSG:4326&bbox=-70.6,-37.6,-66.5,-32.0` (unos 380 KB, 373 barrios).
  2. `node tools/renabap.js ign_mendoza.geojson --provincia Mendoza --fuente "RENABAP 2023, capa del Instituto Geográfico Nacional (ign_riesgo:barrios_renabap_2023)"`.
  La capa no trae provincia ni departamento: el script se queda con los barrios cuyo centro (o la mayoría de sus vértices, para franjas sobre un límite) cae en un radio de `datos/radios-50.json`, y toma el departamento de ese radio. Con el GeoJSON de datos.gob.ar, que sí trae provincia, el mismo comando sin `--fuente`.
- Conversión general: `node tools/renabap.js <barrios.geojson> --provincia Mendoza`. El script detecta los nombres de campo entre varios candidatos (`CAMPOS`); si no encuentra uno obligatorio, se detiene y lista las propiedades del archivo. Nunca cargar barrios inventados en `territorio-datos.js`.
- Censo 2022: `node tools/censo.js --radios radios2022_v1.0.shp --indicadores "Indicadores de hogares. Radios, 2022.csv" --provincia 50` regenera `datos/radios-50.json` (los archivos de origen están en CONICET; ver REFERENCIAS.md). Al convertir barrios de Mendoza, `tools/renabap.js` usa ese archivo solo (o el que se pase con `--censo`) y completa `calidadBaja` y `censo` (techo, piso, cielorraso, radios y cobertura) en cada barrio.
- Corralones: `node tools/corralones.js --provincia AR-M` (código ISO 3166-2). Prueba overpass-api.de y después overpass.kumi.systems; con `--desde respuesta.json` usa una respuesta guardada. Corralón = `shop=trade` (sin rubro o `building_supplies`), `doityourself`, `building_materials` o "corralón" en el nombre; `shop=hardware` queda como ferretería y la vista decide si cuenta. Licencia ODbL: la atribución a OpenStreetMap tiene que quedar visible en el mapa.
- Dinámica del suelo (Dynamic World): en un Colab con cuenta de Earth Engine, subir el mismo GeoJSON del RENABAP que usa `tools/renabap.js`, cambiar `PROYECTO` en `tools/dinamica_gee.py` y correrlo; cuando termine la tarea, bajar `dinamica_barrios.csv` de Drive y correr `node tools/dinamica.js dinamica_barrios.csv`. Los ids son el `gid` de la capa, los mismos de `territorio-datos.js`. La capa se ve en la ficha del barrio (con las edificaciones, las familias por edificación y el cambio 2016-2023 en cantidad y altura) y en la lista de capas, pero no entra en `M.prioridad`. `Zen.territorio.prueba.dinamica(id)` devuelve esa ficha para los tests.
- Revisión de corralones: `datos.js → territorio.CORR_AJUSTES` saca del índice (o pasa a ferretería) los puntos de OSM que no son corralones y les pone el nombre real a los confirmados (`tipo: 'corralon'`), y `CORR_VERIFICAR` marca los dudosos, que siguen contando pero se ven con borde terracota en el mapa y "a verificar" en la ficha. Se aplican con `modelo.corralonesUsables()`.
- Corralones propios: `datos.js → territorio.CORR_PROPIOS` lista los que faltan en OSM, con nombre, dirección y fuente. `modelo.sumarPropios()` los suma a los de OSM solo si tienen `lat` y `lon`; si no tienen `verificado: true`, quedan a verificar. Las coordenadas salen del pin de la ficha de Google Maps (la que tiene el mismo nombre y dirección; `verificado: true` si además no figura cerrada y el nombre o la categoría dicen materiales), de un Plus Code, de un relevamiento en terreno o de Nominatim solo si devuelve el mismo número de puerta y código postal: no usar el centro de la calle ni las coordenadas de directorios, que suelen ser genéricas. No se corrige OSM desde acá: si se confirma un error, corregirlo en OSM y volver a bajar.
- Fondo del mapa: CARTO claro pide una clave gratuita desde 2026. Se carga en `datos.js → territorio.cartoKey`; mientras esté vacía, se usa el mapa estándar de OpenStreetMap.
- Estado: cada vista guarda sus inputs en localStorage (`zen-motor-3`, desde la asistencia técnica pública por defecto; `zen-familias`, `zen-suelo`, `zen-territorio`); el ticket viaja en `zen-ticket`, y las carteras en `zen-suelo-cartera` y `zen-territorio-cartera`. Si se cambia la forma de los datos guardados, cambiar la clave para no romper estados viejos.

## Modelo (resumen)

- **Crédito** (`unit`): cuota francesa en términos reales sobre obra × (1 + honorarios). Hay tres ajustes: UVA (la cuota real es constante), CVS (la cuota sigue a los salarios con rezago) y pesos fijos (la cuota se licúa con la inflación realizada frente a la pactada). El ingreso real cae en promedio por el rezago de ajuste de L meses. La mora anual es la base más `elas` puntos por cada punto de cuota/ingreso sobre el tope, y baja `opRed`% si cobra un operador. Al caer en mora se recupera `rec` (o `opRec`) del saldo; si hay seguro, `segCob` de los casos se cobra completo.
- **Obra inicial** (motor.js, 8 dic 2026): sale del catálogo de Familias. `CAT` calcula `ticketCartera` con la mezcla por defecto y `P0` y pisa `mat`, `mo` y `hon` en `DEF` (USD 643 + 469, honorarios 12%; los mismos valores quedan en `datos.js → F`). Así el motor y el catálogo parten del mismo costo. Con esa obra, una línea que paga sus técnicos pierde; por eso el diseño central es la asistencia técnica pública (abajo). Si la línea pierde y no hay cartera vinculada, `escala()` muestra las palancas en el encabezado. Ver REFERENCIAS.md.
- **Asistencia técnica pública** (motor.js, 11 dic 2026, diseño central): el instituto paga la asistencia técnica y la línea financia la obra. `p.at` vale `pub` por defecto (select "Asistencia técnica" en La operación; `linea` para comparar). `tecPub(q) = ceil(N / otec) × (stec + ctec)` y el `port` del motor envuelve a `M.port` sumando ese costo al aporte `sub`: todo el motor calcula a través del envoltorio y `modelo.js` no cambia. Como el aporte crece con N, `minN()` busca el mínimo de créditos recalculando la línea y `conBe()` pisa `R.be`. La card "Lo que pone el instituto" muestra el aporte por familia, la obra por cada $ 1 público, las familias contra un subsidio directo, la mora base que aguanta contra el 18% de REFS y el aporte con 100 obras por técnico. El KPI principal, las celdas de la matriz, el texto copiado y la tolerancia de sobrecosto usan `res / N` (con aporte). `Zen.motor.prueba` expone `port`, `tecPub` y `minN` para los tests.
- **Línea** (`port`): estructura fija + técnicos (uno cada `otec` obras), estructura de capital propuesta (tramo filantrópico `fil` 20% y público `pub` 10%, subordinados, con sus costos; senior por el resto), punto de equilibrio en créditos por año y fondo revolvente (lo que vuelve por peso prestado, en ciclos de `plazo` meses).
- **Cascada** (`cascada`): el margen de la línea absorbe la mora primero; los tramos solo cubren el **déficit** de un ciclo (`−res × plazo/12`). El déficit bruto (antes de recuperos) se reparte según `orden` (`prorata` 2:1 por tamaño, `fil` primero o `pub` primero, y después el senior); lo que se recupera reestructurando vuelve según `prio` (`prorata`, `sen` primero o `pub` primero). Neto = bruto − recuperado. El contrato todavía no define orden ni prioridad, por eso son opciones.
- **Umbrales** (`umbral`): bisección sobre la mora base. La vista calcula desde qué mora la línea consume capital y desde cuál pierde el senior. Con la asistencia técnica pública: la línea pierde desde 17,3% y el senior desde 21,5% con recupero proporcional. A cargo de la línea: 3,7% y 12,8%, o 18,6% si lo recuperado repone primero al senior (con la obra vieja de USD 1.000 + 600 eran 14,1%, 19,4% y 28,4%). El título de la matriz usa el resultado anual con aporte (`port(q).res < 0`), y las celdas y el KPI muestran el resultado por crédito con el aporte (`res / N`). Esto alimenta el tablero de control.
- **Suelo** (`suelo`): caja mensual del regularizador en USD. Antes de homologar paga gestión judicial y mensura; al homologar, el anticipo al propietario. Después cobra las cuotas, pasa al propietario su parte y paga el equipo social; al final, la escrituración. La mora del lote reasigna una parte de los lotes a otra familia que sigue pagando. Devuelve el capital necesario (punto más bajo de la caja), el mes de recuperación, la TIR anual y las familias al día en el mes 24.
- **Territorio** (`prioridad`): índice = familias × déficit × cercanía. El déficit es el promedio de los indicadores que haya (`calidadBaja` del Censo 2022 por radio, `cubiertaPrecaria` por parcela). `calidadBaja` es el promedio de la proporción de hogares sin cubierta de techo tipo 1 (incluye la chapa) y sin piso tipo 1, en los radios que cruzan el barrio, ponderados por los hogares de la parte superpuesta (grilla de unos 400 puntos dentro del barrio × densidad de hogares del radio). No es la variable INMAT del INDEC, que no está publicada por radio en la fuente usada; la cercanía es `dist0 / (dist0 + distCorralon)`, con `dist0` = 2.000 m. `distCorralon` es la distancia en línea recta (haversine, `distMin`) del centro del barrio al corralón más cercano; la vista la calcula al cargar con `conCorralones`, salvo que el barrio ya traiga el dato. Una capa sin datos vale 1, así que hoy el ranking ordena solo por familias. Filtra por departamento y familias mínimas; `rel` es el índice relativo al primer barrio.
- **Cartera de un barrio** (motor.js): un barrio es un stock de familias. Al llegar desde Territorio o Suelo, `vincular()` guarda `p.cartera` y pone `N = porAnio(stock) = max(1, round(stock × toma / 100 / anios))`, con `toma` 35% y `anios` 3 (estimación de Zenobia, editables en el recuadro). Si se edita N a mano, el vínculo se suelta. `escala()` avisa si la cartera cubre la estructura central (`R.be`) y cuántas carteras como esa harían falta. `Zen.motor.prueba` expone la conversión para los tests.
- **Palancas** (motor.js, pestaña Cada crédito): `cero()` barre el rango en 40 pasos hasta el primer cambio de signo de `port().res` y después bisecta (algunas palancas no son monótonas: una obra más cara sube la cuota y, sobre el tope, la mora). Si la línea pierde, muestra qué hace falta para que cierre (créditos por año, obra × 1 a 4, tasa hasta 5%, obras por técnico hasta 400 y aporte por crédito); si deja, los mínimos (obra × 0,2 a 1, tasa desde 0, obras por técnico desde 5). `calcPal()` calcula sin DOM y `Zen.motor.prueba.palancas()` lo expone para los tests.
- **Catálogo** (`presupuesto`): por mejora, materiales por unidad más horas de cuadrilla × (oficial + ayudante UOCRA) × factor. Encima, imprevistos y honorarios.

## Diseño

- Paleta de los motores: pizarra `#2E3E46` protagonista, oliva `#5A6B49`, arena `#EDE8DF`, terracota `#9a5a3a`. Tipografía única: Montserrat.
- Sin puntos separadores en la interfaz; la información se separa con planos llenos, no con líneas divisorias.
- Nada que parezca generado por IA: sin gradientes violetas, sin emojis, sin etiquetas en mayúsculas espaciadas.
- Los títulos dicen el hallazgo ("Con 600 créditos por año, la línea deja…"; el motor habla de créditos por año, una familia cada uno), no el tema.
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
- Territorio: barrios del RENABAP 2023 desde la capa del IGN (360 barrios y 26.432 familias en Mendoza); el GeoJSON de datos.gob.ar daba 502 en nov 2026. Censo 2022 por radio: indicadores de hogares de De Grande y Salvia y radios de Rodríguez y De Grande (CONICET, desde REDATAM del INDEC). Corralones de OpenStreetMap. Fondo CARTO `light_all` con clave gratuita; sin clave, OpenStreetMap. Los pesos del índice son estimación de Zenobia.
- Los valores del motor (estructura central, obras por técnico, elasticidad de la mora, efecto del operador) y las cantidades y rendimientos del catálogo son **estimaciones de Zenobia sin validar**.

## Próximos pasos

1. **Validar costos** con 3 a 5 presupuestos reales de un corralón y de cuadrillas de barrio en el municipio del piloto. Se carga en `datos.js → familias.R`.
2. **Contrato de la estructura**: fijar juntos el orden de absorción y la prioridad de recupero (ver la tabla del motor) y el costo de cada tramo.
3. **Validar el suelo** con un caso real: valor del suelo, honorarios judiciales y de mensura, y qué porcentaje aceptaría un propietario.
4. **Scoring con datos alternativos** (lección de Quipu): pagos del lote, fotos del avance de obra y referencias del técnico, para reemplazar la elasticidad fija de la mora.
5. **Datos del territorio** (la vista `#territorio` ya tiene barrios, censo y corralones; falta lo que sigue):
   - Barrios: cargados desde la capa del IGN (RENABAP 2023). Cuando vuelva el servidor de datos.gob.ar, comparar con `20231205_info_publica.geojson` (trae superficie, provincia y departamento oficiales).
   - Censo 2022: ya está (`datos/radios-50.json`). Se cruza solo al convertir los barrios. Si se quiere la variable INMAT exacta, bajarla del REDATAM del INDEC por radio y reemplazar el criterio.
   - Cubiertas por parcela: definir la fuente y completar `cubiertaPrecaria`.
   - Corralones: ya están (OpenStreetMap), con 5 excluidos (el último, el comercio de cereal y leña de Luzuriaga, Maipú), 3 confirmados (Materiales Lantero en El Challao, FGH Construcción en San Rafael y Ferretería Suni en Guaymallén) y 1 a verificar (un punto sin nombre en San Rafael). Katsuda quedó confirmado. De la lista propia quedan 17 a verificar (ver REFERENCIAS.md); ninguno pesa en el top 20 (Ferretería Mendoza, la única que pesaba, quedó confirmada por el equipo). Los que faltan en OSM van en `CORR_PROPIOS`: 170, de los que 166 tienen coordenadas de Google Maps (30 nov 2026), en los 18 departamentos. Faltan Mar Mar, Instal Plac, Los Primos y Fiochetti. Para actualizar, repetir las búsquedas por departamento (ver REFERENCIAS.md).
   - Pedir la clave gratuita de CARTO y cargarla en `territorio.cartoKey`.
   - Dinámica del suelo: correr `tools/dinamica_gee.py` en Earth Engine y convertir el CSV (ver Cómo trabajar).
6. **Precios de corralón**: planilla mensual que alimente el catálogo en lugar de los precios fijos.
7. **Pedidos y entrega con QR**: el técnico genera la lista de materiales desde el presupuesto y el pago al corralón se libera contra la entrega confirmada.
8. **Calibración con cosechas** del piloto (PAR30/60/90 y roll rates) para reemplazar la mora base.
9. **Operador de cobranza**: reemplazar `opRed`, `opRec`, `opFee` y `opSucc` con datos de un operador real.
