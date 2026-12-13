"""Create a self-contained offline HTML game using only the Python standard library."""
import base64
from pathlib import Path
web=Path('web')
s=(web/'index.html').read_text().replace('<link rel="stylesheet" href="book.css">','<style>'+(web/'book.css').read_text()+'</style>')
for p in web.glob('*.png'):
    s=s.replace(p.name,'data:image/png;base64,'+base64.b64encode(p.read_bytes()).decode())
for f in ['world','art','ui']:
    s=s.replace(f'<script src="{f}.js"></script>','<script>'+(web/(f+'.js')).read_text()+'</script>')
s=s.replace('<script>window.onerror','<script>window.tours=['+Path('Orchard.json').read_text()+','+Path('Highgarden.json').read_text()+']</script><script>window.onerror')
Path('Hearth.html').write_text(s)

