# Dinámica del suelo por barrio con Dynamic World (Google y WRI, Sentinel-2, 10 m).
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

def medir(ft):
    g = ft.geometry()
    anillo = g.buffer(ANILLO_M).difference(g, 1)
    dentro = img.reduceRegion(ee.Reducer.mean(), g, 10, maxPixels=1e9)
    fuera = img.select(['c1', 'c2', 's1', 's2']).reduceRegion(ee.Reducer.mean(), anillo, 10, maxPixels=1e9)
    return ft.set(dentro).set(ee.Dictionary(fuera).rename(['c1', 'c2', 's1', 's2'], ['rc1', 'rc2', 'rs1', 'rs2'])).setGeometry(None)

tabla = barrios.map(medir)
tarea = ee.batch.Export.table.toDrive(
    collection=tabla, description='dinamica_barrios', folder=CARPETA, fileNamePrefix='dinamica_barrios',
    fileFormat='CSV', selectors=['id', 'c1', 'c2', 's1', 's2', 'a1', 'a2', 'obs1', 'obs2', 'rc1', 'rc2', 'rs1', 'rs2'])
tarea.start()
print('Tarea iniciada. Períodos', P1, 'y', P2, '- seguila en https://code.earthengine.google.com/')
