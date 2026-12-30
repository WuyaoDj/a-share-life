"""Package the game as a self-contained HTML file with the Python standard library."""
from pathlib import Path
from base64 import b64encode
import re, json
root=Path(__file__).resolve().parents[1]
def url(path,mime):
    return f'data:{mime};base64,' + b64encode((root/path).read_bytes()).decode('ascii')
html=(root/'source.html').read_text()
style=(root/'style.css').read_text()
font=next((root/'assets').glob('*.woff2')).relative_to(root)
style=style.replace(str(font),url(font,'font/woff2'))
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+style+'</style>')
html=re.sub(r'<script src="([^"]+)"[^>]*></script>',lambda match: '<script>\n'+(root/match.group(1)).read_text()+'\n</script>',html)
# Keep the embedded backgrounds in one place to avoid duplicate binary payloads.
images={p:url('assets/'+p+'.png','image/png') for p in ('room','home','rain','cottages','villas','clubs','towers')}
html=html.replace('src="assets/room.png"','').replace("const roomImage=file=>'assets/'+file+'.png'", "const roomImage=file=>ROOMS[file]")
html=html.replace('<!-- embedded scenes -->','<script>const ROOMS='+json.dumps(images)+'</script>')
licenses='\n'.join(p.read_text() for p in sorted((root/'assets').rglob('*.txt')) if 'prompt' not in p.name)
html=html.replace('</body>','<!-- Fusion Pixel Font licenses\n'+licenses.replace('--','- -')+'\n-->\n</body>')
(root.parent/'大A人生.html').write_text(html)
