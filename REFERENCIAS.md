# Referencias de calibración (nov 2026)

Fuentes y valores detrás de los supuestos de `js/datos.js`. Las cifras de terceros vienen de la fuente indicada; las marcadas como "estimación de Zenobia" no están validadas. Antes de presentar a un instituto, verificar las que tengan fecha vieja o estado legal incierto.

## Estructura de capital propuesta (análisis del 26 nov 2026)
- Propuesta preliminar: tramo filantrópico 20% y público 10%, subordinado total de 30%, que comparten las primeras pérdidas 2:1; senior 70%. El orden exacto de absorción y la prioridad de recupero quedan para el contrato.
- Método: el margen financiero de la línea absorbe la mora primero; los tramos subordinados cubren solo el déficit de un ciclo de cartera.
- Con los supuestos del motor, la línea cubre la mora con su margen hasta una mora base de 14,1%.
- El senior empieza a perder desde una mora base de 19,4% si lo recuperado se reparte en proporción a lo perdido, de 23,9% si repone primero al público y de 28,4% si repone primero al senior.
- La regla de 2:1 por tamaño hace que los dos tramos pierdan el mismo porcentaje. La prioridad de recupero pesa tanto como el orden de absorción: hay que fijar las dos juntas en el contrato.
- Margen para sobrecosto de obra con presupuesto cerrado: 6,7% por obra. Hitos de desembolso sugeridos: 40% al inicio, 40% con obra gruesa verificada y 20% con conformidad de la familia (estimación de Zenobia, a validar).

## Mora (bandas, no son mediciones idénticas)
- Fundación Vivienda Digna, microcrédito para refacción: incobrabilidad cercana al 5% (El Cronista, sep 2023). Evalúa con informes SIISA (pagos en canales no bancarios).
- Vivenda (Brasil): PAR90 7% en el piloto (ficha BID BR-G1012).
- IPV Mendoza (Gobierno de Mendoza, ene 2025): Construyo Mi Casa 7% (CVS + tasa, bimestral); Mendoza Construye Línea I 26% (cuota 15% del ingreso, CVS); Línea 2 3,6%; promedio de programas provinciales 18%; cartera general 36% sobre 16.989 créditos. Mora = más de 3 cuotas adeudadas (IPV Mi Casa).
- Crédito a familias, total del sistema: 17,5% (Universidad Austral y EcoGo, jun 2026).
- Fintech: mora total 30,5% (Cámara Argentina Fintech e ITBA, 2026).
- Recupero IPV San Juan: 83,86% (Diario de Cuyo); históricamente en torno al 50%, con unos 30% en pandemia.
- Neuquén: refacción hasta $75 M, con cuota de hasta 30% del ingreso (abr 2026).

## Cobranza
- Karlan, Morten y Zinman, "A Personal Touch: Text Messaging for Loan Repayment" (NBER w17952): los recordatorios por SMS solo mejoran el pago cuando llevan el nombre del oficial de crédito, y solo con clientes que ya lo conocían (−5,5 pp de impagos a 30 días del vencimiento, un 41%). En el diseño, los mensajes los firma el técnico de la obra.
- Primo (Buenos Aires, 2024): agentes de IA para cobranza, comisiones y conciliación de aseguradoras; procesa más de US$300 M en primas (Life Seguros, Provincia ART, La Segunda). Posible operador de cobranza más seguro de saldo deudor.
- Supuestos del operador en el motor (25% de mora evitada, 45% de recupero, comisiones de 4% y 15%): estimación de Zenobia, a reemplazar con datos de un operador real.

## Capital catalítico
- GIIN, "Catalytic First-Loss Capital" (2013): un inversor o donante acepta absorber las primeras pérdidas para atraer coinversores que de otro modo no entrarían.
- Quipu (Colombia): préstamos sin garantía a microempresas informales, con 90% de clientes en listas negras de los burós; scoring con IA y datos alternativos (incluidas fotos y videos). BID Lab CO-G1050: US$700.000 (47% del proyecto) como recuperación contingente. Préstamo Kiva de US$50.000 para más de 1.800 microempresarios. Piloto DeFi con Mercy Corps.

## Suelo
- Terra Nova Regularizações Fundiárias (Brasil): empresa social que media en conflictos de tierra en suelo privado ocupado; las familias pagan el lote, el propietario cobra una parte y el acuerdo se homologa en el juzgado (Albuquerque, "Regularizador Social", Lincoln Institute, 2013). Según la prensa, el modelo arrastra un descalce de caja crónico.
- Ley 27.453 (y modificatorias 27.488 y 27.694): los inmuebles de los barrios del RENABAP están declarados de utilidad pública y sujetos a expropiación; sin avenimiento, la AABE debe iniciar la acción judicial.
- Proyecto de ley de inviolabilidad de la propiedad privada (2026): propone derogar la mayoría de los artículos del esquema de expropiación y delegar en las provincias. **Verificar su estado antes de usarlo en una presentación.**
- Valores del módulo Suelo (USD 35/m², USD 45.000 de gestión judicial, USD 180 por lote de mensura, 60% para el propietario): estimación de Zenobia.

## Territorio
- Registro Nacional de Barrios Populares: polígonos en CSV y GeoJSON en datos.gob.ar; barrios de al menos 8 familias donde más de la mitad no tiene título.
  - Dataset `registro-nacional-de-barrios-populares` (Subsecretaría de Integración Socio Urbana), corte del 5 dic 2023, ficha modificada en ago 2025. Archivos en `https://archivo.infraestructura.gob.ar/dataset/ssisu/`: `20231205_info_publica.geojson`, `20231205_info_publica_datos_barrios.csv`, `20231205_info_publica_referencias.csv` (diccionario de campos) y `.gpkg`.
  - **28 y 29 nov 2026: el servidor devolvía 502 para todos los archivos y datos.gob.ar no tiene copia propia (redirige al mismo servidor).** El Internet Archive guarda el CSV de barrios (captura del 12 dic 2025) pero no el GeoJSON.
- Barrios cargados (29 nov 2026): capa "Registro Barrios Populares RENABAP 2023" del Instituto Geográfico Nacional, WFS `ign_riesgo:barrios_renabap_2023` en wms.ign.gob.ar (Capas SIG, colección Vulnerabilidad Social). Metadato del IGN: creada el 1 feb 2024, georreferencia los barrios del RENABAP 2023 a partir del Observatorio de Barrios Populares (SISU, Ministerio de Desarrollo Social); libre uso citando al IGN. Cada barrio dice "Ministerio de Desarrollo Social, Secretaría de Integración Socio Urbana - 2023".
  - 6.467 barrios en el país. Campos: `gid`, `nombre_bar`, `cantidad_f` (familias aproximadas), energía, efluentes, agua, cocina, calefacción, `clasificac` (villa o asentamiento) y `categoria` (vulnerabilidad estructural del IGN en cinco clases, cortes de Jenks sobre el acceso a servicios). No trae provincia, departamento, superficie ni situación dominial, aunque el metadato los menciona.
  - Mendoza: 373 barrios en el recuadro, 360 con el centro (o la mayoría de los vértices) dentro de los radios 2022 de la provincia, con 26.432 familias. Los 13 restantes son de Neuquén, San Juan y La Pampa. La superficie se calcula del polígono y el departamento sale del radio del censo.
  - No es el archivo `20231205_info_publica` de datos.gob.ar: es la versión del IGN del mismo registro 2023. Conviene compararlas cuando vuelva el servidor.
- Censo 2022 (INDEC): resultados difundidos hasta fracción y radio censal. La variable del INDEC es la calidad de los materiales (INMAT, de Calidad I a IV según piso y techo).
  - Indicadores por radio: De Grande y Salvia, "Indicadores del Censo Nacional de Población, Hogares y Viviendas, 2022", CONICET, 2025 (hdl.handle.net/11336/277944), CC BY. Archivo `Indicadores_de_hogares__2022.zip` (11,1 MB), CSV de 66.422 radios con conteos de hogares, procesados desde el REDATAM del INDEC (plataforma Poblaciones). No trae INMAT: trae por separado los hogares sin cubierta de techo tipo 1 (membrana, baldosa, losa o teja), sin piso tipo 1 y sin cielorraso.
  - Radios: Rodríguez y De Grande, "Base cartográfica de radios del censo argentino 2022: primera versión revisada y corregida", CONICET (hdl.handle.net/11336/238198), CC BY-SA 2.5 AR. Archivo `RADIOS_2022_v1_0.rar` (54 MB), shapefile WGS84 con campo `LINK` de 9 dígitos que une con el código de radio del CSV. `datos/radios-50.json` es una obra derivada (radios de Mendoza simplificados a unos 5 m) y queda bajo la misma licencia CC BY-SA.
  - Mendoza (29 nov 2026): 2.379 radios (2 sin indicadores), 652.184 hogares. Hogares sin techo tipo 1: 30,7%; sin piso tipo 1: 13,0%; sin cielorraso: 41,9%. Mediana por radio del indicador de calidad baja: 16,5%; los radios más altos son rurales (Lavalle, General Alvear, Malargüe).
  - Criterio de Zenobia: calidad baja = promedio de las proporciones sin techo tipo 1 y sin piso tipo 1. La chapa cuenta como techo que no es tipo 1, lo que coincide con la mejora de techo del catálogo pero no necesariamente con una vivienda precaria.
- Corralones: OpenStreetMap vía Overpass API, licencia ODbL (© OpenStreetMap contributors). Consulta en `tools/corralones.js` sobre el área ISO 3166-2 `AR-M`. La cobertura de OSM es despareja: un corralón sin mapear agranda la distancia del barrio. La distancia es en línea recta, no por calle.
  - Consulta del 29 nov 2026 (base de OSM 2026-11-29T16:05Z): 228 elementos en Mendoza, 21 clasificados como corralón y 207 como ferretería (`shop=hardware`). Hay corralones duplicados (mapeados como punto y como área) y comercios mal etiquetados en OSM (por ejemplo, un sanitario y una casa de repuestos con `shop=doityourself`). No se corrigen a mano: hay que corregirlos en OSM o validarlos en terreno. Con 21 corralones para toda la provincia, la distancia está sobreestimada en muchos barrios.
  - Revisión del 29 nov 2026 sobre los corralones de los 20 primeros barrios (criterio de Zenobia, en `datos.js`):
    - Excluidos por no ser corralones: Sanitario Rio Plomo (sanitarios), Aserradero Vidal (madera) y Pellizzoni Repuestos; Ferretería Megafer pasa a ferretería. Quedan 17 corralones.
    - Confirmado: el predio sin nombre de Las Heras (`way/316694593`, `shop=trade`, cargado en dic 2014 en una edición masiva de El Challao y nunca modificado, unos 2.900 m² sobre Av. Champagnat) es Materiales Lantero, Av. Champagnat 2564, El Challao: el punto de un directorio comercial (ar.latinoplaces.com, -32.856218, -68.890880) cae dentro del polígono, y varios directorios lo describen como corralón con áridos y alquiler de máquinas. Verificación de escritorio, no en terreno. Es el corralón más cercano de 8 de los 20 primeros barrios. Conviene cargarle el nombre en OSM.
    - Confirmado: FGH (`node/1374830293`, OSM 2011) es FGH Construcción SA, que vende materiales de construcción, hierro, cal y herramientas en San Rafael (argentino.com.ar, Facebook de la empresa). Su dirección, Av. Sarmiento 450, se geocodifica a unos 65 m del punto. Es el corralón más cercano de 33 barrios, entre ellos El Molino, Isla Río Diamante y Las Vías Cuadro Nacional (puestos 1, 2 y 9). Verificación de escritorio.
    - Excluido: "Shoping del Cereal y La Leña - Corralon de Daniel Matilla" (`way/388883259`, OSM 2015), Carril Rodríguez Peña 1780, Luzuriaga, Maipú (no Guaymallén). En OSM solo tiene `building=commercial` y entraba por la palabra corralón del nombre. Existe (un directorio lo ubica en R. Peña 1774), pero ninguna fuente dice que venda materiales de obra; el nombre indica cereal y leña. Era el corralón más cercano de 63 barrios del este de Guaymallén y de Maipú: al sacarlo, Castro pasa del puesto 11 al 32 y Estación Buena Nueva del 18 al 26, y entran al top 20 Sierras Altas (Capital) y Loteo Las Viñas (Las Heras). Si se confirma que vende materiales, vuelve con `tipo: 'corralon'`.
    - Revisión del 30 nov 2026 de los que quedaban a verificar:
      - "Corralón Uspallata" (`node/4852684549`) no está mal ubicado: está en General Alvear, en Leandro N. Alem y calle Uspallata (CP 5620). OSM tiene descripción ("Venta de materiales de construcción y ferretería"), horario y medios de pago, cargados en dos ediciones de 2021. Sale de la lista a verificar.
      - "Corralón Las Catitas" (`node/10991149336`) tampoco: es un local en 25 de Mayo, Villa Nueva, La Paz (OSM 2023, con teléfono y WhatsApp de característica 2626). El otro punto con el mismo nombre está en Las Catitas (Santa Rosa). Sale de la lista a verificar.
      - Katsuda (`way/267027954`, Brasil 265, Godoy Cruz): en OSM solo tiene nombre y `shop=trade` (2015) y no aparece en directorios. Sigue a verificar; pesa poco (6 barrios, el mejor en el puesto 21).
      - Corralón HG Ex Forastero (lista propia, Dorrego 868): la dirección está confirmada y el nombre dice corralón, pero no tiene presencia fuera del directorio. Sigue a verificar; es el corralón de 23 barrios, el mejor en el puesto 11 (Grilli, que conserva el puesto sin él).
      - El punto sin nombre de Av. Ballofet sigue igual (7 barrios; sin él, Costa Canal El Toledano pasa del 13 al 18).
      - Ninguno de los que quedan a verificar cambia el top 10.
    - Sigue a verificar el punto sin nombre de Av. Ingeniero Ballofet y Entre Ríos, San Rafael (`node/1373782321`, OSM 2011). Sobre esa avenida hay comercios de materiales (Ladricas Materiales en el 718, Mar Mar en el 893, Instal Plac en el 1066), pero no se pudo saber cuál es. Corralón Florida ("Julio Balloffet 2411") no coincide: un directorio lo da como panadería y la numeración no corresponde. El punto pesa poco: FGH queda a menos de 1 km, y sin él el barrio más afectado (Costa Canal El Toledano) pasa del puesto 14 al 20.
    - A verificar: FGH (la empresa existe en San Rafael, CUIT 30-52901405-4, pero no está confirmado su rubro), el comercio de cereal y leña que dice corralón, Katsuda, "Corralón Uspallata" (ubicado en el sur de la provincia) y uno de los dos "Corralón Las Catitas" (a unos 50 km del pueblo).
    - Samaco sí vende materiales de construcción en Cuyo (más de 75 años, según Diario de Cuyo).
    - Sensibilidad: los 7 primeros barrios quedan entre los 10 primeros con o sin la capa de corralones y con o sin ferreterías. El Progreso y Milagros de Tunuyán estaban en los puestos 13 y 14 solo por el aserradero; sin él caen a 225 y 245. Con los ajustes, 15 de los 20 primeros dependían de un corralón a verificar; con Lantero y FGH confirmados y el de cereal y leña excluido, queda 1, fuera del top 10.
    - Lista propia (`CORR_PROPIOS`, 29 nov 2026): Ladricas Materiales (Av. Balloffet 718), Mar Mar (Balloffet 893), Instal Plac (Balloffet 1066), Aceros Defer (Balloffet 3000) y Madrid Materiales para la Construcción (Av. B. Mitre 1779), todos en San Rafael, según argentino.com.ar y laguiaonline.com.ar. Sin coordenadas: ni Nominatim ni Georef (apis.datos.gob.ar) tienen numeración en San Rafael, y los directorios dan puntos genéricos (Aceros Defer y Madrid, en calles distintas, tienen la misma longitud). Estimar por la numeración tampoco sirve: Balloffet no cruza Av. Mitre, no se sabe dónde empieza la numeración y la avenida tiene más de 3 km. No cuentan en el índice hasta que se ubiquen.
    - Guaymallén y Maipú (30 nov 2026): de 168 comercios que corralonpremium.com.ar lista en los dos departamentos (todos bajo la categoría ferretería; el sitio copia fichas de Google Maps), 30 tienen corralón o materiales en el nombre y dirección en Mendoza. Se cargaron en `CORR_PROPIOS`; se descartaron dos fichas de otras provincias y los que solo venden sanitarios o eléctricos. Nominatim devolvió el número exacto en tres: Corralón HG Ex Forastero (Dorrego 868, CP 5519, coincide y se usa), Ferretería Suni (Colombia 2059, ya está en OSM como ferretería) y Cri-fer (Independencia 238, pero en Fray Luis Beltrán, CP 5531, y no en Maipú, CP 5515: no se usa). Georef no tiene numeración en esos departamentos.
    - Suni (`node/5734766204`): el directorio lo llama "Ferretería Suni Corralón - Pinturas". Pasarlo a corralón acercaría el corralón más cercano en 96 barrios y metería tres en el top 20 (Diecisiete de Abril, Estación Buena Nueva, Manzana 7 Vieja), pero la evidencia es solo el nombre y puede ser una pinturería: queda como ferretería hasta confirmarlo.
      Revisión del 30 nov 2026: en OSM es `shop=hardware` con descripción "Ferretería pinturería" (2018, actualizado en jun 2026). El comercio se llama a sí mismo "Ferretería Suni Corralón - Pinturas" en su aviso de la Gran Guía y en su ficha de Google, y una ficha resume "venta de pinturas, materiales"; el resumen de reseñas solo menciona ferretería y pinturas. Los textos que hablan de áridos, cemento y obra gruesa parecen generados por los directorios. No alcanza para confirmar que venda materiales de obra gruesa: se resuelve con una llamada al (0261) 426-0664 preguntando por cemento, cal, ladrillo y áridos.
    - Efecto de la lista con lo que tiene coordenadas: 19 barrios de Guaymallén con el corralón 0,2 a 0,9 km más cerca; el top 20 no cambia.
    - Distancia mediana de un barrio al corralón más cercano: 9,2 km (249 de 360 barrios a más de 5 km); sumando ferreterías, 3,3 km.
- Índice de prioridad (familias × déficit × cercanía, cercanía 0,5 a 2.000 m del corralón): estimación de Zenobia, sin validar.
- Mapa: Leaflet 1.9.4 (unpkg, con SRI). Fondo CARTO `light_all`: desde 2026 pide una clave gratuita (carto.com/basemaps/apikey; no comercial hasta 5 M de pedidos por mes, comercial hasta 1 M; atribución "© OpenStreetMap contributors, © CARTO"). Sin clave pone marca de agua, por eso el fondo por defecto es el estándar de OpenStreetMap (tile.openstreetmap.org, uso liviano con atribución).

## Inflación, salarios y costos
- REM BCRA oct 2026: 2026 en 30,4%, 2027 en 21,9%, 2028 en 15,3%.
- Índice de salarios INDEC: el no registrado creció 59,5% interanual contra 29,6% del privado registrado (jun 2026), pero se estima con la EPH y tiene un rezago de cinco meses.
- ICC GBA sep 2026: 31,3% interanual; mano de obra 38,7% y materiales 22,8%.

## Costos de obra (nov 2026)
- UOCRA zona A, noviembre: oficial $6.697/h, ayudante $5.696/h. En el catálogo, la cuadrilla se valúa al convenio × 1,25 (estimación de Zenobia).
- Colocación (iProfesional, oct 2026): cerámica de $13.200 a $30.900/m²; carpeta y contrapiso de $11.000 a $28.100/m²; pintura de $5.600 a $17.600/m²; punto eléctrico de $13.000 a $22.000.
- Techo (Los Andes, jul 2026): cambio de cubierta de una casa de 100 m² entre $6 y $14 M; chapa galvanizada de $14.000 a $22.000/m².
- Baño testigo de 3,75 m² estándar medio: $9,43 M (Reporte Inmobiliario, oct 2026).
- Vivienda económica en Mendoza: $1,63 M/m² (nov 2026).
- Resultado del catálogo con la mezcla por defecto: ticket de unos $1,9 M (USD 1.245) por familia, 58% en materiales, 8 días de obra. Cantidades por partida y rendimientos: estimación de Zenobia, falta validarlos con presupuestos reales.

## Pendientes
- Comparar los barrios del IGN con el GeoJSON oficial de datos.gob.ar cuando vuelva el servidor (familias, superficie y departamentos).
- Decidir si conviene la variable INMAT exacta del REDATAM del INDEC en lugar del criterio propio de calidad baja.
- Ubicar los 34 corralones sin coordenadas de la lista propia (San Rafael, Guaymallén y Maipú) desde Google Maps o en terreno, y seguir la lista en los otros departamentos.
- Confirmar si Ferretería Suni (Colombia 2059, Guaymallén) vende materiales de obra: si es así, pasarla a corralón cambia el top 20.
- Verificar los 3 corralones que quedan marcados (Katsuda, HG Ex Forastero y el punto sin nombre de San Rafael); ninguno cambia el top 10. Cargar corralones en el este de Guaymallén y en Maipú: sin el de cereal y leña, esos barrios quedan a 5 a 15 km del más cercano. y cargar los que faltan en los municipios del piloto: hoy hay 17 en toda la provincia.
- Pedir la clave de CARTO y definir si el uso es comercial (cambia el tope gratuito).
- Fijar en el contrato el orden de absorción, la prioridad de recupero y el costo de cada tramo.
- Calibrar con las cosechas de un piloto (PAR30/60/90, roll rates).
- Validar costos con 3 a 5 presupuestos reales de corralones y cuadrillas de barrio.
- Fuente exacta del déficit habitacional cualitativo (~27%, dato de Angelo).
