"""Sample Mapzen Terrarium elevation codes from cached z6 tiles, without interpolating heights."""
from pathlib import Path
from PIL import Image
import math, json, sys
root = Path(__file__).resolve().parents[1]
cache = Path(sys.argv[1])
tiles = {}
def elevation(lon,lat):
    x=int((lon+180)/360*16384)
    y=int((1-math.asinh(math.tan(math.radians(lat)))/math.pi)*8192)
    key=(x//256,y//256)
    if key not in tiles:
        tiles[key]=Image.open(cache/f'terrain-{key[0]}-{key[1]}.png')
        assert tiles[key].mode in ('RGB','RGBA')
    r,g,b=tiles[key].getpixel((x%256,y%256))[:3]
    return round(256*r+g+b/256-32768)
cols, rows = 481, 333
grid=dict(schema=1,columns=cols,rows=rows,units='metres',order='north-to-south rows, west-to-east columns',
          bounds=dict(west=89.3,east=103.1,north=39.3,south=31.5),
          source=dict(dataset='Mapzen Terrain Tiles / Terrarium',url='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/6/{x}/{y}.png',sample='nearest pixel, rounded metres'),
          elevations=[elevation(89.3+13.8*i/(cols-1),39.3-7.8*j/(rows-1)) for j in range(rows) for i in range(cols)])
print(len(grid['elevations']),min(grid['elevations']),max(grid['elevations']))
(root/'assets/earth/qinghai-relief.json').write_text(json.dumps(grid,separators=(',',':')),encoding='utf8')
