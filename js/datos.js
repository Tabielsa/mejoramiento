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
      { id: 'propio/comercialmontilla', nombre: "Comercial Montilla", dir: "Barcala 601-649, Maipú", lat: -32.9813301, lon: -68.7793355, verificado: true, fuente: 'Google Maps (30 nov 2026): aparece como tienda de materiales para la construcción al buscar los de la lista' },
      // Las Heras, Capital y Godoy Cruz (30 nov 2026): búsquedas de Google Maps; también aparecieron corralones de Guaymallén y Maipú que faltaban
      { id: 'propio/corralonlosmellizos', nombre: "Corralon Los Mellizos", dir: "San Miguel 641, Las Heras", lat: -32.85954, lon: -68.841676, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción." },
      { id: 'propio/fugamc', nombre: "FUGAMC", dir: "Independencia y Álvarez Condarco 2101, Las Heras", lat: -32.842392, lon: -68.811741, verificado: false, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción; el nombre no dice corralón ni materiales, confirmar que vende materiales de obra." },
      { id: 'propio/corralonindependencia', nombre: "CORRALON INDEPENDENCIA", dir: "Independencia 2012, Las Heras", lat: -32.842027, lon: -68.812538, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción." },
      { id: 'propio/comercialsanmartin', nombre: "Comercial San Martin", dir: "Dr. Moreno 3424, Las Heras", lat: -32.831951, lon: -68.840723, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción." },
      { id: 'propio/corralonyferreteriaelp', nombre: "Corralon Y Ferreteria El Puntano", dir: "Dorrego 839, Las Heras", lat: -32.832588, lon: -68.822641, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: ferretería." },
      { id: 'propio/comercialpanquehua', nombre: "Comercial Panquehua", dir: "Perú 2960, Las Heras", lat: -32.839722, lon: -68.84692, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción." },
      { id: 'propio/corralonyferreteriaelp2', nombre: "Corralon y Ferreteria El Puntano 2", dir: "E. de San Martín 2581, Las Heras", lat: -32.841526, lon: -68.809946, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de herramientas." },
      { id: 'propio/corraloncomercialcemen', nombre: "Corralón Comercial Cemento", dir: "Lavalle 4848, El Algarrobal, Las Heras", lat: -32.839556, lon: -68.772581, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción." },
      { id: 'propio/corralones2', nombre: "Corralones", dir: "Independencia 448, Las Heras", lat: -32.84193, lon: -68.82884, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: proveedor de materiales de construcción." },
      { id: 'propio/comercialfervicsadisen', nombre: "COMERCIAL FERVIC S.A. - DISENSA", dir: "Ejército Argentino 770, Las Heras", lat: -32.856981, lon: -68.826681, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción." },
      { id: 'propio/materialesdelvallesas', nombre: "Materiales del valle s.a.s", dir: "Aristóbulo del Valle 1389, Las Heras", lat: -32.842188, lon: -68.773422, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción." },
      { id: 'propio/5hermanosmaterialesdec', nombre: "5 Hermanos - Materiales de Construcción", dir: "José Granados, lote 2, Las Heras", lat: -32.849864, lon: -68.861568, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: ferretería." },
      { id: 'propio/mmateriales', nombre: "M materiales", dir: "Av. San Martín 3725, Las Heras", lat: -32.828111, lon: -68.832423, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción." },
      { id: 'propio/corralonmyg', nombre: "Corralón M y G", dir: "Tandil, manzana C, casa 27, Las Heras", lat: -32.841983, lon: -68.864044, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: mercado de materiales de construcción." },
      { id: 'propio/corralonyferreteriabla', nombre: "Corralon y Ferreteria BLANCO", dir: "Juncal y Florida, Las Heras", lat: -32.841183, lon: -68.774514, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: ferretería." },
      { id: 'propio/corralonyferreteriamex', nombre: "Corralón y Ferretería MEXICO", dir: "México 669, Las Heras", lat: -32.822316, lon: -68.823432, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: ferretería." },
      { id: 'propio/materialesgodoycruz', nombre: "Materiales Godoy Cruz", dir: "Jorge Newbery 680, Godoy Cruz", lat: -32.923549, lon: -68.839357, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción." },
      { id: 'propio/mcmaterialesyservicios', nombre: "MC Materiales y Servicios Construcción", dir: "Joaquín V. González 890, Godoy Cruz", lat: -32.934788, lon: -68.85869, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: proveedor de materiales de construcción." },
      { id: 'propio/corralonflordecuyo', nombre: "Corralón Flor de Cuyo", dir: "Luis Braile 3023, Godoy Cruz", lat: -32.955591, lon: -68.85549, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: proveedor de materiales de construcción." },
      { id: 'propio/corraloncarlitos', nombre: "Corralón Carlitos", dir: "Dr. Salvador Civit 1433, Godoy Cruz", lat: -32.931699, lon: -68.862306, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción." },
      { id: 'propio/corralonyferreterialas', nombre: "Corralon y Ferretería Las Palmeras", dir: "Lago Hermoso y Juan Isuani, Godoy Cruz", lat: -32.946204, lon: -68.866873, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: ferretería." },
      { id: 'propio/corraloncgc', nombre: "CORRALÓN CGC", dir: "Acceso Sur, lateral este 2172, Godoy Cruz", lat: -32.952579, lon: -68.833171, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción." },
      { id: 'propio/corralonya', nombre: "Corralón YA", dir: "Lateral Acceso Sur 70, Godoy Cruz", lat: -32.923366, lon: -68.823351, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: proveedor de materiales de construcción." },
      { id: 'propio/corralondeloeste', nombre: "Corralon del oeste", dir: "Revolución de Mayo, Godoy Cruz", lat: -32.90139, lon: -68.873619, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: proveedor de materiales de construcción." },
      { id: 'propio/abbamaterialesdeconstr', nombre: "ABBA Materiales De Construcción", dir: "Juan Manuel Fangio 1957, Godoy Cruz", lat: -32.949902, lon: -68.83366, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción." },
      { id: 'propio/comercialoesteferreter', nombre: "Comercial Oeste Ferreteria Corralon", dir: "Chuquisaca 415, Godoy Cruz", lat: -32.920859, lon: -68.871245, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: ferretería." },
      { id: 'propio/corralonbeltran', nombre: "Corralon Beltrán", dir: "Pedro Zanni 2794, Godoy Cruz", lat: -32.91957, lon: -68.872397, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción." },
      { id: 'propio/montenegromaterialesde', nombre: "Montenegro Materiales de Construccion", dir: "Pedro Zanni 2669, Godoy Cruz", lat: -32.918646, lon: -68.870997, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: proveedor de materiales de construcción." },
      { id: 'propio/pannocchiasrlferreteri', nombre: "Pannocchia S.R.L. Ferretería & Construcción", dir: "Rivadavia 849, Godoy Cruz", lat: -32.923637, lon: -68.849005, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción." },
      { id: 'propio/bayvicorralonyferreter', nombre: "Bayvi corralón y ferretería", dir: "San Justo 1365, Godoy Cruz", lat: -32.936415, lon: -68.870521, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: ferretería." },
      { id: 'propio/corralonyferreteriabel', nombre: "Corralón y ferretería bella vista", dir: "Cayetano Silva 763, Godoy Cruz", lat: -32.91734, lon: -68.870859, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: ferretería." },
      { id: 'propio/nexamaterialesferreter', nombre: "NEXA Materiales Ferretería Sanitaria", dir: "Javier Morales 2711, Godoy Cruz", lat: -32.956995, lon: -68.848289, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción." },
      { id: 'propio/cimientosmendoza', nombre: "CIMIENTOS MENDOZA", dir: "Carril Rodríguez Peña 2550, Godoy Cruz", lat: -32.929623, lon: -68.806427, verificado: false, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: proveedor de materiales de construcción; el nombre no dice corralón ni materiales, confirmar que vende materiales de obra." },
      { id: 'propio/corraloncer', nombre: "Corralon C.E.R", dir: "Rivadavia 1613, Godoy Cruz", lat: -32.923813, lon: -68.858261, verificado: false, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: comercio; la ficha no dice el rubro, confirmar que vende materiales de obra." },
      { id: 'propio/materialesmendoza', nombre: "Materiales Mendoza", dir: "Carril Urquiza 2011, Guaymallén", lat: -32.926348, lon: -68.794321, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: proveedor de materiales de construcción." },
      { id: 'propio/casacastro', nombre: "CASA CASTRO", dir: "Beltrán 499, Capital", lat: -32.879219, lon: -68.829674, verificado: false, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción; el nombre no dice corralón ni materiales, confirmar que vende materiales de obra." },
      { id: 'propio/comercialmendoza', nombre: "Comercial Mendoza", dir: "Cristóbal Colón 1847, Guaymallén", lat: -32.882325, lon: -68.802506, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción." },
      { id: 'propio/saavedramaterialesguay', nombre: "SAAVEDRA MATERIALES- GUAYMALLEN", dir: "Saavedra 285, Guaymallén", lat: -32.891797, lon: -68.827203, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción." },
      { id: 'propio/comercialsancayetano', nombre: "COMERCIAL SAN CAYETANO", dir: "Av. Mitre 2724, Guaymallén", lat: -32.873791, lon: -68.811219, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: proveedor de materiales de construcción." },
      { id: 'propio/corralondiegolantero', nombre: "Corralon Diego Lantero", dir: "Barrio La Favorita, Capital", lat: -32.889287, lon: -68.904652, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: ferretería." },
      { id: 'propio/corralonbenenatti', nombre: "Corralon Benenatti", dir: "Lisandro Moyano 431, Las Heras", lat: -32.861989, lon: -68.82154, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción." },
      { id: 'propio/corralonelabuelo', nombre: "Corralón el abuelo", dir: "Prof. Mathus, Guaymallén", lat: -32.875871, lon: -68.771921, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de herramientas." },
      { id: 'propio/hierrosmaldonadotodopa', nombre: "Hierros Maldonado - Todo para la construcción", dir: "Pedro del Castillo 3721, Guaymallén", lat: -32.897202, lon: -68.791818, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: proveedor de materiales de construcción." },
      { id: 'propio/pierandrei', nombre: "Pierandrei", dir: "Libertad 310, Guaymallén", lat: -32.903611, lon: -68.789498, verificado: false, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: proveedor de materiales de construcción; el nombre no dice corralón ni materiales, confirmar que vende materiales de obra." },
      { id: 'propio/corralongossos', nombre: "Corralón Gossos", dir: "Murialdo 1375, Guaymallén", lat: -32.895624, lon: -68.781952, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción." },
      { id: 'propio/corralonvh', nombre: "Corralon Vh", dir: "Islas Malvinas 535, Maipú", lat: -32.950529, lon: -68.788254, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: proveedor de materiales de construcción." },
      { id: 'propio/comercialandacollosa', nombre: "COMERCIAL ANDACOLLO S.A.", dir: "Cristóbal Colón 1617, Guaymallén", lat: -32.884492, lon: -68.802556, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: proveedor de materiales de construcción." },
      { id: 'propio/corraloncarmelo', nombre: "Corralon carmelo", dir: "Barrio San Martín, Capital", lat: -32.866755, lon: -68.86485, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción." },
      { id: 'propio/corralonyferreterialap', nombre: "CORRALON Y FERRETERIA LA PUEBLA", dir: "Aconquija 35, Guaymallén", lat: -32.915427, lon: -68.752513, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: proveedor de materiales de construcción." },
      { id: 'propio/casafacilciudad', nombre: "Casa Fácil Ciudad", dir: "Salta 1843, Capital", lat: -32.88185, lon: -68.833555, verificado: false, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción; el nombre no dice corralón ni materiales, confirmar que vende materiales de obra." },
      { id: 'propio/ferreteriamendoza', nombre: "FERRETERIA MENDOZA", dir: "Ropolo 6340, Guaymallén", lat: -32.897341, lon: -68.762827, verificado: false, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción; el nombre no dice corralón ni materiales, confirmar que vende materiales de obra." },
      { id: 'propio/corralonavenida', nombre: "CORRALON AVENIDA", dir: "J. A. Maza 1367, Maipú", lat: -32.967538, lon: -68.791719, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción." },
      { id: 'propio/corralonyferreteriapar', nombre: "Corralon Y Ferreteria Paraiso", dir: "Cooperativa 700, Capital", lat: -32.867194, lon: -68.865172, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: ferretería." },
      { id: 'propio/corralonloshermanos', nombre: "Corralón Los Hermanos", dir: "Carril Rodríguez Peña 1710, Maipú", lat: -32.933809, lon: -68.788412, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción." },
      { id: 'propio/victorgullosrl', nombre: "VICTOR GULLO SRL", dir: "Urquiza 398, Capital", lat: -32.881253, lon: -68.831113, verificado: false, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción; el nombre no dice corralón ni materiales, confirmar que vende materiales de obra." },
      { id: 'propio/materialesandinos', nombre: "MATERIALES ANDINOS", dir: "Carril Rodríguez Peña 2552, Godoy Cruz", lat: -32.928458, lon: -68.812131, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: proveedor de materiales de construcción." },
      { id: 'propio/comercialsantilli', nombre: "Comercial Santilli", dir: "Azcuénaga y J. G. Godoy, Guaymallén", lat: -32.907306, lon: -68.79671, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: proveedor de materiales de construcción." },
      { id: 'propio/comercialpallotti', nombre: "Comercial Pallotti", dir: "Gualberto Godoy 1860, Guaymallén", lat: -32.902437, lon: -68.816945, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción." },
      { id: 'propio/comercialsgroi', nombre: "Comercial Sgroi", dir: "Buenos Vecinos 3959, Guaymallén", lat: -32.8852, lon: -68.724592, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción." },
      { id: 'propio/comerciallossauces', nombre: "COMERCIAL LOS SAUCES", dir: "Tirasso 5175, Guaymallén", lat: -32.868129, lon: -68.750757, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción." },
      { id: 'propio/corralonelgringo', nombre: "Corralón EL GRINGO", dir: "Luis Tirasso 3288, Guaymallén", lat: -32.88775, lon: -68.756616, verificado: false, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: comercio; la ficha no dice el rubro, confirmar que vende materiales de obra." },
      { id: 'propio/materialessantaana', nombre: "Materiales Santa Ana", dir: "Godoy Cruz 6480, Guaymallén", lat: -32.900996, lon: -68.762469, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de herramientas." },
      { id: 'propio/materialesrodriguezpen', nombre: "Materiales Rodríguez Peña", dir: "Maza 3560, Maipú", lat: -32.943125, lon: -68.783633, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: proveedor de materiales de construcción." },
      { id: 'propio/rolandodiaz', nombre: "ROLANDO DIAZ", dir: "J. A. Maza 3543, Maipú", lat: -32.943692, lon: -68.783852, verificado: false, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: proveedor de materiales de construcción; el nombre no dice corralón ni materiales, confirmar que vende materiales de obra." },
      { id: 'propio/materialesparalaconstr', nombre: "Materiales para la construcción Nueva Era", dir: "Lisandro Moyano 3020, Las Heras", lat: -32.835695, lon: -68.816066, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: proveedor de materiales de construcción." },
      { id: 'propio/casafacillasheras', nombre: "Casa Fácil Las Heras", dir: "Acceso Norte y Manuel A. Sáez, Las Heras", lat: -32.856046, lon: -68.806112, verificado: false, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: proveedor de materiales de construcción; el nombre no dice corralón ni materiales, confirmar que vende materiales de obra." },
      { id: 'propio/solarmateriales', nombre: "Solar Materiales", dir: "Barrionuevo 607, Las Heras", lat: -32.858392, lon: -68.799528, verificado: true, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción." },
      { id: 'propio/ferreterianacho', nombre: "FERRETERÍA NACHO", dir: "Independencia 429, Las Heras", lat: -32.842199, lon: -68.829436, verificado: false, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción; el nombre no dice corralón ni materiales, confirmar que vende materiales de obra." },
      { id: 'propio/carsilmarferreteria', nombre: "Carsilmar Ferretería", dir: "Av. San Martín 2534, Las Heras", lat: -32.840413, lon: -68.833969, verificado: false, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: tienda de materiales para la construcción; el nombre no dice corralón ni materiales, confirmar que vende materiales de obra." },
      { id: 'propio/disamaderasyconstrucci', nombre: "DISA Maderas y construcción", dir: "Parque Industrial, calle 6, lotes 21 y 22, Las Heras", lat: -32.818698, lon: -68.805068, verificado: false, fuente: "Google Maps (30 nov 2026), búsqueda de corralones en Las Heras, Capital y Godoy Cruz: comercio; la ficha no dice el rubro, confirmar que vende materiales de obra." }
    ],
    // Capas pendientes: campo del barrio que completan y fuente prevista
    CAPAS: [
      { id: 'calidadBaja', l: 'Materiales de baja calidad', d: 'Hogares sin techo ni piso de calidad: promedio de los que no tienen cubierta tipo 1 (membrana, baldosa, losa o teja) y de los que no tienen piso tipo 1, en los radios del Censo 2022 que cruzan el barrio, ponderados por los hogares de la parte superpuesta', f: 'Censo 2022 por radio (indicadores de De Grande y Salvia y radios de Rodríguez y De Grande, CONICET, desde el REDATAM del INDEC), con tools/censo.js' },
      { id: 'cubiertaPrecaria', l: 'Cubiertas precarias', d: 'Porcentaje de parcelas con techo de chapa o materiales precarios', f: 'Relevamiento por parcela, a definir (imagen satelital o catastro)' },
      { id: 'distCorralon', l: 'Distancia al corralón', d: 'Metros en línea recta desde el centro del barrio al corralón más cercano', f: 'OpenStreetMap vía Overpass, con tools/corralones.js (shop=trade, doityourself o building_materials, o "corralón" en el nombre; shop=hardware cuenta como ferretería)' }
    ]
  }
};
