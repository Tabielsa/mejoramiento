// Datos y supuestos del motor de mejoramiento habitacional (Zenobia Studio).
// Todo lo que es un número de entrada vive acá; la lógica está en modelo.js.
window.Zen = window.Zen || {};

Zen.datos = {
  // ---------- Motor de la línea (instituto) ----------
  motor: {
    G: { obra: 'La obra', fam: 'La familia', cred: 'El crédito', ctx: 'El contexto', cobr: 'La cobranza', fon: 'El fondeo', ope: 'La operación' },
    // id, etiqueta, grupo, valor por defecto (USD si m=1), paso, unidad, monetario
    F: [
      { id: 'mat', l: 'Materiales', g: 'obra', v: 1000, s: 50, u: 'por familia', m: 1 },
      { id: 'mo', l: 'Mano de obra', g: 'obra', v: 600, s: 50, u: 'por familia', m: 1 },
      { id: 'hon', l: 'Honorarios técnicos', g: 'obra', v: 12, s: 1, u: '% de la obra, se financian' },
      { id: 'ing', l: 'Ingreso familiar', g: 'fam', v: 450, s: 10, u: 'por mes', m: 1 },
      { id: 'tope', l: 'Tope de afectación', g: 'fam', v: 20, s: 1, u: '% del ingreso' },
      { id: 'elas', l: 'Mora extra sobre el tope', g: 'fam', v: 1, s: .1, u: 'pp por cada punto de exceso' },
      { id: 'plazo', l: 'Plazo', g: 'cred', v: 30, s: 1, u: 'meses' },
      { id: 'tasa', l: 'Tasa real', g: 'cred', v: 1.8, s: .1, u: '% mensual sobre el ajuste' },
      { id: 'fee', l: 'Comisión de otorgamiento', g: 'cred', v: 3, s: .5, u: '%' },
      { id: 'pact', l: 'Inflación pactada', g: 'cred', v: 22, s: 1, u: '% anual, solo pesos fijos' },
      { id: 'infl', l: 'Inflación realizada', g: 'ctx', v: 22, s: 1, u: '% anual' },
      { id: 'rez', l: 'Rezago de ingresos', g: 'ctx', v: 4, s: 1, u: 'meses entre ajustes' },
      { id: 'pd', l: 'Mora base', g: 'ctx', v: 8, s: .5, u: '% de familias por año' },
      { id: 'rec', l: 'Recupero tras reestructurar', g: 'ctx', v: 30, s: 5, u: '% del saldo' },
      { id: 'opRed', l: 'Mora que evita el operador', g: 'cobr', v: 25, s: 5, u: '% de la mora base' },
      { id: 'opRec', l: 'Recupero con operador', g: 'cobr', v: 45, s: 5, u: '% del saldo en mora' },
      { id: 'opFee', l: 'Comisión sobre lo cobrado', g: 'cobr', v: 4, s: .5, u: '% de cada cuota' },
      { id: 'opSucc', l: 'Comisión sobre lo recuperado', g: 'cobr', v: 15, s: 1, u: '% de lo que rescata de la mora' },
      { id: 'segPrima', l: 'Prima del seguro de saldo', g: 'cobr', v: .15, s: .01, u: '% mensual sobre el saldo' },
      { id: 'segCob', l: 'Mora que cubre el seguro', g: 'cobr', v: 20, s: 5, u: '% de los casos: muerte o desempleo' },
      { id: 'fil', l: 'Tramo filantrópico', g: 'fon', v: 20, s: 1, u: '% de la cartera, subordinado' },
      { id: 'filCost', l: 'Costo del tramo filantrópico', g: 'fon', v: 0, s: .5, u: '% real anual' },
      { id: 'pub', l: 'Tramo público', g: 'fon', v: 10, s: 1, u: '% de la cartera, subordinado' },
      { id: 'pubCost', l: 'Costo del tramo público', g: 'fon', v: 0, s: .5, u: '% real anual' },
      { id: 'sen', l: 'Tramo senior', g: 'fon', v: 6, s: .5, u: '% real anual, el resto de la cartera' },
      { id: 'sub', l: 'Aporte no reembolsable', g: 'fon', v: 0, s: 5000, u: 'por año', m: 1 },
      { id: 'hor', l: 'Horizonte del fondo', g: 'fon', v: 10, s: 1, u: 'años' },
      { id: 'N', l: 'Familias', g: 'ope', v: 600, s: 50, u: 'por año' },
      { id: 'fijo', l: 'Estructura central', g: 'ope', v: 90000, s: 5000, u: 'por año', m: 1 },
      { id: 'otec', l: 'Obras por técnico', g: 'ope', v: 60, s: 5, u: 'por año' },
      { id: 'stec', l: 'Costo de un técnico', g: 'ope', v: 9000, s: 500, u: 'por año', m: 1 },
      { id: 'ctec', l: 'Capacitación', g: 'ope', v: 800, s: 50, u: 'por técnico', m: 1 },
      { id: 'eval', l: 'Evaluación', g: 'ope', v: 35, s: 5, u: 'por familia', m: 1 },
      { id: 'cob', l: 'Cobranza', g: 'ope', v: 3, s: .5, u: 'por mes', m: 1 }
    ],
    extra: { idx: 'uva', cur: 'ARS', tc: 1550, op: 'int', seg: 'no', orden: 'prorata', prio: 'prorata' },
    IDX: { uva: 'UVA / CER', sal: 'Salarios (CVS)', pesos: 'Pesos fijos' },
    ORDEN: { prorata: 'En proporción al tamaño (2:1)', fil: 'Primero el filantrópico', pub: 'Primero el público' },
    PRIO: { prorata: 'En proporción a lo perdido', sen: 'Primero se repone el senior', pub: 'Primero se repone el público' },
    // Referencias de mora (no son mediciones idénticas: sirven como bandas)
    REFS: [
      { v: 5, n: 'Fundación Vivienda Digna', d: 'Microcrédito para refacción, incobrabilidad declarada, 2023' },
      { v: 7, n: 'Vivenda, Brasil', d: 'Piloto de microcrédito para reformas, PAR90' },
      { v: 7, n: 'IPV Mendoza, Construyo Mi Casa', d: 'Crédito con ajuste CVS más tasa, morosidad 2025' },
      { v: 17.5, n: 'Crédito a familias, total del sistema', d: 'Bancos y no bancarios, junio de 2026' },
      { v: 18, n: 'Programas provinciales del IPV Mendoza', d: 'Promedio de las líneas provinciales, 2025' },
      { v: 26, n: 'IPV Mendoza, Mendoza Construye Línea I', d: 'Cuota del 15% del ingreso con ajuste CVS, 2025' },
      { v: 30.5, n: 'Cartera fintech', d: 'Mora total, 2026' },
      { v: 36, n: 'IPV Mendoza, cartera general', d: '16.989 créditos, 2025' }
    ],
    PRE: {
      'Piloto provincial': {},
      'Escala provincial': { N: 4000, fijo: 220000 },
      'Tasa social': { tasa: .6 },
      'Estrés tipo 2024': { infl: 200, pact: 120, rez: 5, pd: 12 },
      'Sin capital subordinado': { fil: 0, pub: 0, sen: 10 },
      'Con operador y seguro': { op: 'ext', seg: 'si' }
    }
  },

  // ---------- Catálogo de mejoras (familias) ----------
  familias: {
    // mat: materiales por unidad ($ nov 2026); h: horas de cuadrilla (oficial + ayudante) por unidad; mix: % por defecto en la cartera
    R: [
      { id: 'techo', nombre: 'Techo nuevo de chapa', desc: 'Cambio de chapas, aislación, zinguería y arreglo de tirantes. Termina con las goteras.', unidad: 'm²', q: 30, min: 6, max: 120, paso: 2, mat: 35000, h: 1.3, mix: 30, cal: 'Los Andes (jul 2026): cambio de cubierta de $6 a $14 M para unos 110 m²' },
      { id: 'humedad', nombre: 'Paredes sin humedad', desc: 'Picado, revoque hidrófugo y pintura en los muros que se mojan.', unidad: 'm²', q: 25, min: 5, max: 120, paso: 5, mat: 9000, h: .8, mix: 20, cal: 'Revoque y pintura de muro, estándar económico' },
      { id: 'piso', nombre: 'Contrapiso y piso cerámico', desc: 'Contrapiso, carpeta y cerámica donde hoy hay tierra o cemento roto.', unidad: 'm²', q: 15, min: 4, max: 80, paso: 1, mat: 18000, h: .9, mix: 15, cal: 'iProfesional (oct 2026): carpeta y contrapiso de $11.000 a $28.100 por m² de mano de obra' },
      { id: 'elec', nombre: 'Instalación eléctrica segura', desc: 'Tablero con disyuntor y térmicas, cables nuevos y 8 bocas. Evita incendios y descargas.', unidad: 'vivienda', q: 1, min: 1, max: 2, paso: 1, mat: 450000, h: 16, mix: 15, cal: 'iProfesional (oct 2026): punto eléctrico de $13.000 a $22.000; térmica o disyuntor de $24.000 a $42.000' },
      { id: 'bano', nombre: 'Baño básico', desc: 'Inodoro, lavatorio y ducha, cañerías nuevas, impermeabilización y cerámica en la zona húmeda.', unidad: 'baño', q: 1, min: 1, max: 2, paso: 1, mat: 1400000, h: 120, mix: 10, cal: 'Reporte Inmobiliario (oct 2026): baño de 3,75 m² estándar medio a $9,4 M; este es estándar económico' },
      { id: 'aber', nombre: 'Ventanas y puerta', desc: 'Ventana de aluminio o puerta exterior nueva, con colocación.', unidad: 'unidades', q: 2, min: 1, max: 6, paso: 1, mat: 280000, h: 6, mix: 5, cal: 'Abertura económica con colocación' },
      { id: 'pieza', nombre: 'Una pieza más', desc: 'Ampliación de una habitación con platea, muros, techo, revoque y una ventana.', unidad: 'm²', q: 9, min: 6, max: 20, paso: 1, mat: 600000, h: 22, mix: 5, cal: 'Vivienda económica en Mendoza (nov 2026): $1,63 M por m² completo' }
    ],
    // Precios de mano de obra y condiciones. of/ay: UOCRA zona A nov 2026 ($/h)
    P0: { of: 6697, ay: 5696, fac: 1.25, imp: 10, hon: 12, tasa: 1.8, tc: 1550, tope: 20 },
    PL: [12, 18, 24, 36],
    sel0: { techo: true, humedad: true }
  },

  // ---------- Suelo: regularización negociada (esquema tipo Terra Nova) ----------
  // Montos en USD. Todos los valores son supuestos de Zenobia para un barrio en suelo privado.
  suelo: {
    G: { barrio: 'El barrio', acuerdo: 'El acuerdo con el propietario', cuotas: 'Las cuotas del lote', costos: 'Los costos del regularizador' },
    F: [
      { id: 'lotes', l: 'Lotes en el barrio', g: 'barrio', v: 300, s: 10, u: 'familias' },
      { id: 'sup', l: 'Superficie del lote', g: 'barrio', v: 120, s: 10, u: 'm²' },
      { id: 'valor', l: 'Valor del suelo de referencia', g: 'barrio', v: 35, s: 1, u: 'USD por m², urbanizado', m: 1 },
      { id: 'adh', l: 'Familias que adhieren', g: 'barrio', v: 80, s: 5, u: '%' },
      { id: 'ing', l: 'Ingreso familiar', g: 'barrio', v: 450, s: 10, u: 'USD por mes', m: 1 },
      { id: 'desc', l: 'Descuento por ocupación', g: 'acuerdo', v: 40, s: 5, u: '% bajo el valor de referencia' },
      { id: 'repasse', l: 'Parte para el propietario', g: 'acuerdo', v: 60, s: 5, u: '% de lo que pagan las familias' },
      { id: 'antic', l: 'Anticipo al propietario', g: 'acuerdo', v: 25, s: 5, u: '% de su parte, al homologar' },
      { id: 'meses', l: 'Meses hasta homologar', g: 'acuerdo', v: 9, s: 1, u: 'mensura, adhesiones y juzgado' },
      { id: 'plazo', l: 'Plazo', g: 'cuotas', v: 72, s: 6, u: 'meses' },
      { id: 'tasa', l: 'Tasa real', g: 'cuotas', v: .5, s: .1, u: '% mensual' },
      { id: 'mora', l: 'Mora del lote', g: 'cuotas', v: 6, s: .5, u: '% de familias por año' },
      { id: 'rec', l: 'Recupero al reasignar', g: 'cuotas', v: 60, s: 5, u: '% del saldo' },
      { id: 'judicial', l: 'Gestión judicial y legal', g: 'costos', v: 45000, s: 5000, u: 'USD por barrio', m: 1 },
      { id: 'mensura', l: 'Mensura y plano', g: 'costos', v: 180, s: 10, u: 'USD por lote', m: 1 },
      { id: 'social', l: 'Equipo social y cobranza', g: 'costos', v: 2, s: .5, u: 'USD por lote y mes', m: 1 },
      { id: 'escr', l: 'Escrituración', g: 'costos', v: 120, s: 10, u: 'USD por lote', m: 1 }
    ],
    extra: { tc: 1550 }
  },

  // ---------- Territorio: priorización de barrios ----------
  // Los barrios vienen de js/territorio-datos.js (generado con tools/renabap.js desde el GeoJSON del RENABAP).
  // Índice = familias × déficit constructivo × cercanía a un corralón. Las capas que faltan valen 1 (neutras).
  territorio: {
    P: { dist0: 2000, minFam: 0, top: 20, depto: '', ferre: 'no' },
    // dist0: distancia en metros a la que la cercanía vale 0,5 (estimación de Zenobia, sin validar)
    centro: [-32.89, -68.83], zoom: 10,
    // Fondo del mapa: CARTO claro (light_all) pide una clave gratuita desde 2026 (carto.com/basemaps/apikey);
    // sin clave pone una marca de agua. Mientras esté vacía, la vista usa el mapa estándar de OpenStreetMap.
    cartoKey: '',
    // Revisión de los corralones de OpenStreetMap (29 nov 2026). Criterio de Zenobia; los datos de OSM no se tocan.
    // AJUSTES: tipo null saca el punto del índice; 'ferreteria' lo cuenta solo si se suman las ferreterías.
    CORR_AJUSTES: {
      'node/8057486632': { nombre: 'Sanitario Rio Plomo', tipo: null, motivo: 'Venta de sanitarios, no de materiales de obra' },
      'node/2291158585': { nombre: 'Aserradero Vidal', tipo: null, motivo: 'Aserradero: vende madera, no materiales de obra' },
      'node/4857716076': { nombre: 'Pellizzoni Repuestos', tipo: null, motivo: 'Casa de repuestos' },
      'node/2292525652': { nombre: 'Ferretería Megafer', tipo: 'ferreteria', motivo: 'Ferretería etiquetada como corralón en OSM' },
      'node/5734766204': { nombre: 'Ferretería Suni Corralón - Pinturas', tipo: 'corralon', motivo: 'En OSM es ferretería (Colombia 2059, Belgrano, Guaymallén). Confirmado por el equipo el 30 nov 2026: vende materiales de obra' },
      'way/388883259': { nombre: 'Shoping del Cereal y La Leña - Corralon de Daniel Matilla', tipo: null, motivo: 'Comercio de cereal y leña en Carril Rodríguez Peña 1780, Luzuriaga, Maipú (no Guaymallén). En OSM solo tiene building=commercial y entra por la palabra corralón del nombre; un directorio lo ubica en R. Peña 1774, pero nada indica que venda materiales de obra. Si se confirma que vende, cambiar tipo a corralon' },
      // Confirmados: tipo 'corralon' y el nombre real, que OSM no tiene
      'way/316694593': { nombre: 'Materiales Lantero', tipo: 'corralon', motivo: 'Predio sin nombre en OSM (shop=trade, cargado en 2014). Coincide con Materiales Lantero, Av. Champagnat 2564, El Challao: el punto de un directorio comercial (-32.856218, -68.890880) cae dentro del polígono. Verificado en escritorio el 29 nov 2026, no en terreno' },
      'node/1374830293': { nombre: 'FGH Construcción', tipo: 'corralon', motivo: 'FGH Construcción SA vende materiales de construcción, hierro, cal y herramientas en San Rafael; su dirección (Av. Sarmiento 450) se geocodifica a unos 65 m del punto de OSM. Verificado en escritorio el 29 nov 2026, no en terreno' }
    },
    // A VERIFICAR: siguen contando, pero la ficha y el mapa avisan que hay que confirmarlos en terreno.
    CORR_VERIFICAR: {
      'node/1373782321': 'Punto sin nombre en Av. Ingeniero Ballofet y Entre Ríos, San Rafael (OSM 2011). Sobre esa avenida hay comercios de materiales (Ladricas, Mar Mar, Instal Plac), pero no se pudo saber cuál es; pesa poco porque FGH queda a menos de 1 km',
      'way/267027954': 'Katsuda (Brasil 265, Godoy Cruz): en OSM solo tiene nombre y shop=trade, y no aparece en directorios; confirmar el rubro',
    },
    // Corralones que faltan en OSM, cargados a mano. Solo cuentan en el índice los que tienen lat y lon.
    // Para ubicarlos: buscar la dirección en Google Maps o confirmarla en terreno, copiar las coordenadas
    // y poner verificado: true si se confirmó que vende materiales de obra y está abierto.
    // No usar el centro de la calle ni coordenadas de directorios: varios dan puntos genéricos.
    CORR_PROPIOS: [
      { id: 'propio/ladricas', nombre: 'Ladricas Materiales', dir: 'Av. Ing. Balloffet 718, San Rafael', lat: -34.6191557, lon: -68.347271, verificado: true, fuente: 'Directorio argentino.com.ar (29 nov 2026): materiales, hierros, sanitarios y caños. Google Maps (30 nov 2026): ficha con el mismo nombre y dirección, proveedor de materiales de construcción.' },
      { id: 'propio/marmar', nombre: 'Mar Mar', dir: 'Av. Ing. Balloffet 893, San Rafael', lat: null, lon: null, verificado: false, fuente: 'Directorio argentino.com.ar (29 nov 2026): materiales para la construcción. No aparece en Google Maps (30 nov 2026).' },
      { id: 'propio/instalplac', nombre: 'Instal Plac', dir: 'Av. Ing. Balloffet 1066, San Rafael', lat: null, lon: null, verificado: false, fuente: 'Directorio argentino.com.ar (29 nov 2026): materiales para la construcción. No aparece en Google Maps (30 nov 2026).' },
      { id: 'propio/acerosdefer', nombre: 'Aceros Defer', dir: 'Av. Ing. Balloffet 3000, San Rafael', lat: -34.6390754, lon: -68.3705813, verificado: true, fuente: 'laguiaonline.com.ar (29 nov 2026): chapas, hierros, perfiles, caños y ferretería; también en el catálogo de proveedores del Gobierno de Mendoza. Google Maps (30 nov 2026): ficha con el mismo nombre y dirección, tienda de materiales para la construcción.' },
      { id: 'propio/madrid', nombre: 'Madrid Materiales para la Construcción', dir: 'Av. Bartolomé Mitre 1779, San Rafael', lat: -34.6248421, lon: -68.3035845, verificado: true, fuente: 'laguiaonline.com.ar (29 nov 2026). Google Maps (30 nov 2026): "Madrid - Mafra Distribuidora S.A.", Av. Bartolomé Mitre 1779.' },
      // Guaymallén y Maipú (30 nov 2026): fichas de corralonpremium.com.ar, que copia datos de Google Maps. Solo se cargan
      // coordenadas cuando Nominatim devuelve el mismo número y el mismo código postal que el directorio.
      { id: "propio/corralonmontilla", nombre: "Corralón Montilla", dir: "Av. Mathus Hoyos 5812, El Sauce", lat: -32.8626027, lon: -68.7495647, verificado: true, fuente: "corralonpremium.com.ar (30 nov 2026). Google Maps (30 nov 2026): ficha con el mismo nombre y dirección." },
      { id: "propio/corralonjesusnazareno", nombre: "Corralon Jesus Nazareno", dir: "Elpidio González, Maipú", lat: -32.9220249, lon: -68.7822559, verificado: true, fuente: "corralonpremium.com.ar (30 nov 2026). Google Maps (30 nov 2026): ficha con el mismo nombre y dirección." },
      { id: "propio/corralonsantaelvira", nombre: "CORRALON SANTA ELVIRA", dir: "Gualberto Godoy 2394, Guaymallén", lat: -32.9031189, lon: -68.810701, verificado: true, fuente: "corralonpremium.com.ar (30 nov 2026). Google Maps (30 nov 2026): ficha con el mismo nombre y dirección." },
      { id: "propio/ferreteriasuni2corralonp", nombre: "Ferreteria Suni 2 - Corralon Pinturas", dir: "Av. Pedro Molina, Guaymallén", lat: -32.8806356, lon: -68.8002039, verificado: true, fuente: "corralonpremium.com.ar (30 nov 2026). Google Maps (30 nov 2026): ficha con el mismo nombre y dirección; sucursal de Suni, confirmada como corralón." },
      { id: "propio/corralonmendoza", nombre: "Corralon Mendoza", dir: "Buenos Vecinos 600 Rodeo de la cruz, Rodeo de la Cruz", lat: -32.9136713, lon: -68.7363522, verificado: true, fuente: "corralonpremium.com.ar (30 nov 2026). Google Maps (30 nov 2026): ficha con el mismo nombre y dirección." },
      { id: "propio/materialeswrojas", nombre: "Materiales W. Rojas", dir: "RP50 993, Guaymallén", lat: -32.9538409, lon: -68.7114766, verificado: true, fuente: "corralonpremium.com.ar (30 nov 2026). Google Maps (30 nov 2026): ficha con el mismo nombre y dirección." },
      { id: "propio/corralonmatias", nombre: "Corralon Matias", dir: "9 de Julio, Maipú", lat: -32.9236218, lon: -68.7787512, verificado: true, fuente: "corralonpremium.com.ar (30 nov 2026). Google Maps (30 nov 2026): ficha con el mismo nombre y dirección." },
      { id: "propio/corralonyferreteriaromar", nombre: "CORRALON Y FERRETERIA R.O.M.A.R", dir: "Elpidio González 2597, Guaymallén", lat: -32.9216785, lon: -68.7875871, verificado: true, fuente: "corralonpremium.com.ar (30 nov 2026). Google Maps (30 nov 2026): ficha con el mismo nombre y dirección." },
      { id: "propio/corralonmontilla2", nombre: "Corralón Montilla", dir: "572J+HV, Rodeo de la Cruz", lat: -32.8485189, lon: -68.7178349, verificado: true, fuente: "corralonpremium.com.ar (30 nov 2026). Ubicado con el Plus Code 572J+HV del directorio (cae sobre Mathus Hoyos, Colonia Segovia). Es otra sucursal: la de Mathus Hoyos 5812 está a unos 3 km. Google Maps (30 nov 2026): ficha \"Corralón Montilla\" en ese mismo Plus Code." },
      { id: "propio/corralonhgexforastero", nombre: "Corralon Hg Ex Forastero", dir: "Dorrego 868, Dorrego", lat: -32.9049924, lon: -68.8286388, verificado: true, fuente: "corralonpremium.com.ar (30 nov 2026). Ubicado con Nominatim: número exacto y código postal 5519 coinciden con el directorio. Google Maps (30 nov 2026): ficha con el mismo nombre y dirección, proveedor de materiales de construcción." },
      { id: "propio/materialeswrojas2", nombre: "Materiales W. Rojas", dir: "RP50 13890, km 8", lat: -33.0306685, lon: -68.591454, verificado: true, fuente: "corralonpremium.com.ar (30 nov 2026). Google Maps (30 nov 2026): ficha con el mismo nombre y dirección." },
      { id: "propio/corralonferreteriafamati", nombre: "Corralon Ferreteria Famatina", dir: "Famatina, Guaymallén", lat: -32.9190998, lon: -68.7550077, verificado: true, fuente: "corralonpremium.com.ar (30 nov 2026). Google Maps (30 nov 2026): ficha con el mismo nombre y dirección." },
      { id: "propio/corralonferreterialospri", nombre: "Corralón ferreteria Los Primos", dir: "Sarmiento 887, Guaymallén", lat: null, lon: null, verificado: false, fuente: "corralonpremium.com.ar (30 nov 2026). No aparece en Google Maps (30 nov 2026); los resultados con ese nombre son de Buenos Aires." },
      { id: "propio/serviciosymaterialescuyo", nombre: "Servicios Y Materiales Cuyo Sa", dir: "Pascual Toso 642, San José", lat: -32.8908436, lon: -68.8228674, verificado: false, fuente: "corralonpremium.com.ar (30 nov 2026). Google Maps (30 nov 2026): misma dirección, pero una de sus dos fichas es Oficinas de empresa; confirmar que venda al público." },
      { id: "propio/corraloncecilia", nombre: "Corralón cecilia", dir: "Miguel Azcuénaga 2301, Guaymallén", lat: -32.9257953, lon: -68.803284, verificado: true, fuente: "corralonpremium.com.ar (30 nov 2026). Google Maps (30 nov 2026): ficha con el mismo nombre y dirección." },
      { id: "propio/4hnosferreteraycorralon", nombre: "4 HNOS. FERRETERA y CORRALON", dir: "Gral. Lavalle 247, Maipú", lat: -32.9675195, lon: -68.788589, verificado: true, fuente: "corralonpremium.com.ar (30 nov 2026). Google Maps (30 nov 2026): ficha con el mismo nombre y dirección." },
      { id: "propio/materialesdesparte", nombre: "MATERIALES DESPARTE", dir: "J. A. Maza 2823, Gutiérrez", lat: -32.9520534, lon: -68.7877373, verificado: true, fuente: "corralonpremium.com.ar (30 nov 2026). Google Maps (30 nov 2026): ficha con el mismo nombre y dirección." },
      { id: "propio/corralonfiochettiferrete", nombre: "Corralon Fiochetti - Ferreteria Todo Para la Construccion", dir: "Urquiza 2970, Coquimbito", lat: null, lon: null, verificado: false, fuente: "corralonpremium.com.ar (30 nov 2026). Google Maps (30 nov 2026) solo muestra Ferretería Fiochetti en Urquiza 1351, no en Urquiza 2970: no se usa." },
      { id: "propio/nuevodepositoferreteriai", nombre: "Nuevo Deposito - Ferretería industrial - Mat. De construcción", dir: "Ruta Provincial 50 4452 esquina, Rubén Darío, Rodeo del Medio", lat: -32.9895966, lon: -68.6888318, verificado: true, fuente: "corralonpremium.com.ar (30 nov 2026). Google Maps (30 nov 2026): ficha con el mismo nombre y dirección." },
      { id: "propio/corralonferreteriaelturi", nombre: "Corralon ferreteria el turi", dir: "RP50 3566, Maipú", lat: -32.980146, lon: -68.6961278, verificado: true, fuente: "corralonpremium.com.ar (30 nov 2026). Google Maps (30 nov 2026): ficha con el mismo nombre y dirección." },
      { id: "propio/corralonyferreteriarios", nombre: "Corralon Y Ferreteria Rios", dir: "Videla aranda y calle pública, Maipú 290, Cruz de Piedra", lat: -33.0302516, lon: -68.8060533, verificado: true, fuente: "corralonpremium.com.ar (30 nov 2026). Google Maps (30 nov 2026): ficha con el mismo nombre y dirección (Materiales de construcción Rios)." },
      { id: "propio/corralones", nombre: "Corralones", dir: "Barcala 1416, Maipú", lat: -32.9855716, lon: -68.7742086, verificado: true, fuente: "corralonpremium.com.ar (30 nov 2026). Google Maps (30 nov 2026): ficha con el mismo nombre y dirección." },
      { id: "propio/ferreteriaycorralon", nombre: "FERRETERIA Y CORRALON", dir: "Juan Isidro Maza 1424, Colonia Bombal 5529, Rodeo del Medio", lat: -32.9871982, lon: -68.6623938, verificado: true, fuente: "corralonpremium.com.ar (30 nov 2026). Google Maps (30 nov 2026): Construyamás Ferretería y Corralón, J. I. Maza 1424, Colonia Bombal." },
      { id: "propio/todoconstruccion", nombre: "Todo Construccion", dir: "Acceso Este 228, San roque", lat: -33.0223471, lon: -68.589796, verificado: true, fuente: "corralonpremium.com.ar (30 nov 2026). Google Maps (30 nov 2026): ficha con el mismo nombre y dirección." },
      { id: "propio/ferreteriaycorralonespin", nombre: "Ferretería y corralón Espinosa", dir: "RP50 al 3353, Maipú", lat: -32.9778393, lon: -68.6982242, verificado: true, fuente: "corralonpremium.com.ar (30 nov 2026). Google Maps (30 nov 2026): ficha con el mismo nombre y dirección." },
      { id: "propio/ferreteriaycorralonaguil", nombre: "Ferretería y Corralon Aguilera", dir: "Colonia Bombal, Roma 5900, Maipú", lat: -32.960499, lon: -68.6557361, verificado: true, fuente: "corralonpremium.com.ar (30 nov 2026). Google Maps (30 nov 2026): ficha con el mismo nombre y dirección." },
      { id: "propio/corralonmaipu", nombre: "CORRALON MAIPU", dir: "Padre Vásquez 732, Maipú", lat: -32.976588, lon: -68.7868292, verificado: true, fuente: "corralonpremium.com.ar (30 nov 2026). Google Maps (30 nov 2026): ficha con el mismo nombre y dirección." },
      { id: "propio/corralonyferreteriaaveni", nombre: "Corralon y Ferreteria Avenida", dir: "Ruta Nacional 7 Km 1186, Fray Luis Beltrán", lat: -33.0020661, lon: -68.650468, verificado: true, fuente: "corralonpremium.com.ar (30 nov 2026). Google Maps (30 nov 2026): ficha con el mismo nombre en Fray Luis Beltrán (B° Martín Güemes); la dirección difiere de la del directorio." },
      { id: "propio/corraloncrifermateriales", nombre: "Corralon Cri-fer - Materiales para la Construccion", dir: "Independencia 238, Maipú", lat: -32.9542413, lon: -68.7861302, verificado: true, fuente: "corralonpremium.com.ar (30 nov 2026). Nominatim da Independencia 238 en Fray Luis Beltrán (CP 5531), no en Maipú (CP 5515): no se usa. Google Maps (30 nov 2026): ficha con el mismo nombre y dirección. Nominatim lo ubicaba mal, en Fray Luis Beltrán." },
      { id: 'propio/ncmateriales', nombre: "NC Materiales", dir: "Av. Domingo F. Sarmiento 689, San Rafael", lat: -34.6232907, lon: -68.3432438, verificado: true, fuente: 'Google Maps (30 nov 2026): aparece como tienda de materiales para la construcción al buscar los de la lista' },
      { id: 'propio/zumimat', nombre: "Zumi Mat", dir: "Av. Hipólito Yrigoyen 2990, San Rafael", lat: -34.6034366, lon: -68.3658532, verificado: true, fuente: 'Google Maps (30 nov 2026): aparece como tienda de materiales para la construcción al buscar los de la lista' },
      { id: 'propio/ferreyramateriales', nombre: "Ferreyra Materiales", dir: "Tropero Sosa 1399, Maipú", lat: -32.989308, lon: -68.771651, verificado: true, fuente: 'Google Maps (30 nov 2026): aparece como tienda de materiales para la construcción al buscar los de la lista' },
      { id: 'propio/quesada', nombre: "Corralón y Contenedores Quesada", dir: "Maipú 2010, San José, Guaymallén", lat: -32.8795786, lon: -68.8177528, verificado: true, fuente: 'Google Maps (30 nov 2026): aparece como tienda de materiales para la construcción al buscar los de la lista' },
      { id: 'propio/comercialmontilla', nombre: "Comercial Montilla", dir: "Barcala 601-649, Maipú", lat: -32.9813301, lon: -68.7793355, verificado: true, fuente: 'Google Maps (30 nov 2026): aparece como tienda de materiales para la construcción al buscar los de la lista' }
    ],
    // Capas pendientes: campo del barrio que completan y fuente prevista
    CAPAS: [
      { id: 'calidadBaja', l: 'Materiales de baja calidad', d: 'Hogares sin techo ni piso de calidad: promedio de los que no tienen cubierta tipo 1 (membrana, baldosa, losa o teja) y de los que no tienen piso tipo 1, en los radios del Censo 2022 que cruzan el barrio, ponderados por los hogares de la parte superpuesta', f: 'Censo 2022 por radio (indicadores de De Grande y Salvia y radios de Rodríguez y De Grande, CONICET, desde el REDATAM del INDEC), con tools/censo.js' },
      { id: 'cubiertaPrecaria', l: 'Cubiertas precarias', d: 'Porcentaje de parcelas con techo de chapa o materiales precarios', f: 'Relevamiento por parcela, a definir (imagen satelital o catastro)' },
      { id: 'distCorralon', l: 'Distancia al corralón', d: 'Metros en línea recta desde el centro del barrio al corralón más cercano', f: 'OpenStreetMap vía Overpass, con tools/corralones.js (shop=trade, doityourself o building_materials, o "corralón" en el nombre; shop=hardware cuenta como ferretería)' }
    ]
  }
};
