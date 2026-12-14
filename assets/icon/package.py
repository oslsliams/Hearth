# Package PNG representations without changing the source artwork.
from pathlib import Path
from struct import pack
import subprocess,tempfile
root=Path(__file__).parent
with tempfile.TemporaryDirectory() as tmp:
    parts=[]
    for n,tag in [(16,b'icp4'),(32,b'icp5'),(64,b'icp6'),(128,b'ic07'),(256,b'ic08'),(512,b'ic09'),(1024,b'ic10'),(32,b'ic11'),(64,b'ic12'),(256,b'ic13'),(512,b'ic14')]:
        path=Path(tmp)/'size.png'
        subprocess.run(['sips','-z',str(n),str(n),root/'Kile.png','--out',path],check=True,stdout=subprocess.DEVNULL)
        data=path.read_bytes()
        parts.append(tag+pack('>I',len(data)+8)+data)
        if n==256:(root/'Hearth.png').write_bytes(data)
    data=b''.join(parts)
    (root/'Hearth.icns').write_bytes(b'icns'+pack('>I',len(data)+8)+data)
