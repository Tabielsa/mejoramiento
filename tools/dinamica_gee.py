# Dinámica del suelo y edificaciones por barrio, con tres fuentes abiertas de Google en Earth Engine:
#   Dynamic World V1 (Google y WRI): uso del suelo a 10 m, para construido, suelo desnudo y árboles.
#   Open Buildings V3 polígonos (Google Research): huellas de edificaciones detectadas sobre imágenes de 50 cm, mayo 2023.
#   Open Buildings 2.5D Temporal V1 (Google Research): cantidad y altura de edificaciones por año 2016-2023, 4 m efectivos.
# Adaptado del taller "Monitoreando cambio de uso del suelo con IA y satélites" (AI Cities Week, BID).
#
# Qué hace: para cada barrio del RENABAP y para un anillo de 250 m alrededor, mide qué parte del suelo
# era construida, suelo desnudo y árboles en dos períodos. Exporta un CSV a Google Drive que después
# convierte tools/dinamica.js en js/territorio-dinamica.js.
#
# Cómo correrlo: en un Colab con cuenta de Earth Engine (https://earthengine.google.com/signup/).
#   1. Subí el mismo GeoJSON del RENABAP que usa tools/renabap.js (por ejemplo ign_mendoza_bbox.geojson).
#   2. Cambiá PROYECTO, y si querés los períodos. Conviene comparar los mismos meses de cada año
#      para que la estación no se confunda con un cambio.
#   3. Corré el script y esperá la tarea en https://code.earthengine.google.com/ (pestaña Tasks).
#   4. Bajá dinamica_barrios.csv de Drive y corré: node tools/dinamica.js dinamica_barrios.csv
#
# Open Buildings reemplaza al notebook open_buildings_download_region_polygons.ipynb: en vez de bajar el CSV
# de todo el país, cuenta las edificaciones dentro de cada barrio directamente en Earth Engine.
#
# Límites: a 10 m no se ve una casa ni un techo. Sirve para ver si un barrio se consolida, se expande
# o pierde verde, no para verificar una obra. Es una clasificación automática: validar en terreno.

import json
import ee

PROYECTO = 'tu-proyecto-de-earth-engine'
GEOJSON = 'ign_mendoza_bbox.geojson'
CAMPO_ID = 'gid'                    # el mismo campo que tools/renabap.js usa como id
P1 = ('2019-01-01', '2019-03-31')   # verano 2019
P2 = ('2025-01-01', '2025-03-31')   # verano 2025
ANILLO_M = 250
CARPETA = 'zenobia_dinamica'

ee.Initialize(project=PROYECTO)

with open(GEOJSON, encoding='utf-8') as f:
    gj = json.load(f)
feats = []
for ft in gj['features']:
    if not ft.get('geometry'):
        continue
    feats.append(ee.Feature(ee.Geometry(ft['geometry']), {'id': str(ft['properties'][CAMPO_ID])}))
barrios = ee.FeatureCollection(feats)
zona = barrios.geometry().bounds().buffer(ANILLO_M * 2)

# Clases de Dynamic World: 1 árboles, 6 construido, 7 suelo desnudo
def mapa(p):
    dw = ee.ImageCollection('GOOGLE/DYNAMICWORLD/V1').filterBounds(zona).filterDate(*p)
    lab = dw.select('label').mode()
    n = dw.select('label').count().rename('obs')
    return ee.Image.cat([lab.eq(6).rename('c'), lab.eq(7).rename('s'), lab.eq(1).rename('a'), n])

def sufijo(img, s):
    return img.rename([b + s for b in ['c', 's', 'a', 'obs']])

img = sufijo(mapa(P1), '1').addBands(sufijo(mapa(P2), '2'))

# Open Buildings V3: edificaciones con confianza alta (0,75 o más, la banda superior del ejemplo de Google)
OB = ee.FeatureCollection('GOOGLE/Research/open-buildings/v3/polygons').filterBounds(zona).filter(ee.Filter.gte('confidence', 0.75))

# Open Buildings 2.5D Temporal: un mosaico por año (las imágenes de cada año tienen fecha del 30 de junio).
# Cantidad = suma del conteo fraccional sobre los píxeles de 0,5 m = media × área ÷ 0,25 m².
# Sin verificar: el catálogo dice que la banda es la base para contar edificaciones y remite a un script de ejemplo
# que pide iniciar sesión; el informe técnico (arXiv 2310.11622) no da la escala. El máximo de la banda (0,0216 por
# píxel) es coherente con sumar píxeles. Antes de usar las cantidades, compararlas con ob_n en unos barrios.
# Altura: solo donde building_presence > 0,5; el informe técnico usa umbrales de 0,34 a 0,45, así que 0,5 es más estricto.
TEMP = ee.ImageCollection('GOOGLE/Research/open-buildings-temporal/v1').filterBounds(zona)
def anio(a):
    m = TEMP.filterDate(f'{a}-01-01', f'{a + 1}-01-01').mosaic()
    alt = m.select('building_height').updateMask(m.select('building_presence').gt(0.5))
    return m.select('building_fractional_count').rename(f'fc{a}').addBands(alt.rename(f'h{a}'))
A1, A2 = 2016, 2023
temp = anio(A1).addBands(anio(A2))

def medir(ft):
    g = ft.geometry()
    anillo = g.buffer(ANILLO_M).difference(g, 1)
    dentro = img.reduceRegion(ee.Reducer.mean(), g, 10, maxPixels=1e9)
    fuera = img.select(['c1', 'c2', 's1', 's2']).reduceRegion(ee.Reducer.mean(), anillo, 10, maxPixels=1e9)
    ob = OB.filterBounds(g)   # filterBounds usa el polígono: cuenta las huellas que tocan el barrio
    t = temp.reduceRegion(ee.Reducer.mean(), g, 4, maxPixels=1e10)
    area = g.area(1)
    # Un barrio sin mosaico temporal devuelve nulo: queda vacío en el CSV en vez de cortar la exportación.
    cuenta = lambda k: ee.Algorithms.If(t.get(k), ee.Number(t.get(k)).multiply(area).divide(0.25), None)
    return (ft.set(dentro)
              .set(ee.Dictionary(fuera).rename(['c1', 'c2', 's1', 's2'], ['rc1', 'rc2', 'rs1', 'rs2']))
              .set({'ob_n': ob.size(), 'ob_m2': ob.aggregate_mean('area_in_meters'),
                    'tn1': cuenta(f'fc{A1}'), 'tn2': cuenta(f'fc{A2}'),
                    'th1': t.get(f'h{A1}'), 'th2': t.get(f'h{A2}'), 'ha': area.divide(1e4)})
              .setGeometry(None))

tabla = barrios.map(medir)
tarea = ee.batch.Export.table.toDrive(
    collection=tabla, description='dinamica_barrios', folder=CARPETA, fileNamePrefix='dinamica_barrios',
    fileFormat='CSV', selectors=['id', 'c1', 'c2', 's1', 's2', 'a1', 'a2', 'obs1', 'obs2', 'rc1', 'rc2', 'rs1', 'rs2', 'ob_n', 'ob_m2', 'tn1', 'tn2', 'th1', 'th2', 'ha'])
tarea.start()
print('Tarea iniciada. Dynamic World', P1, 'contra', P2, '; Open Buildings 2023 y temporal', A1, 'contra', A2, '. Seguila en https://code.earthengine.google.com/')
