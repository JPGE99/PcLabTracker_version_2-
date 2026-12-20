"""Comprueba estructura del ZIP y paginación del informe de revisión."""
from pathlib import Path, PurePosixPath
from zipfile import ZipFile
import hashlib
import json
import re
from pypdf import PdfReader

output = Path(__file__).resolve().parents[1] / 'output'
archive = output / "Prototipo_NombreEquipo.zip"
report = output / "pdf/ProyectoIntegrador_NombreEquipo.pdf"
with ZipFile(archive) as z:
    assert z.testzip() is None
    paths = [f for f in z.namelist() if not f.endswith('/')]
    assert len(paths) == len(set(paths))
    for name in paths:
        path = PurePosixPath(name)
        assert not path.is_absolute() and not set(path.parts).intersection({
            '..', 'node_modules', 'dist', '.angular', '.git', 'data', 'backups', 'tmp', 'output'
        }), name
        assert not re.search(r'\.sqlite|\.db$|\.(pem|key|log|bak)$',name,re.I), name
        assert not path.name.startswith('.env') or path.name=='.env.example'
    for name in ['.env.example','README.md','package.json','package-lock.json','angular.json',
                 'server/start.js','server/migrations/001.sql','server/migrations/002.sql',
                 'web/main.ts','docs/TRAZABILIDAD.md','test/ui.js','tools/informe.py']:
        assert name in paths, name
    data=json.loads(z.read('docs/evidencias/carga.json'))
    for channel in ('ui','api'):
        row=data[channel]
        assert len(row['samples'])==100 and sorted(row['samples'])[94]==row['p95']
        assert row['within']==sum(v<=3000 for v in row['samples'])
    print("ZIP",len(paths),"archivos")
pdf=PdfReader(report)
assert len(pdf.pages)==26
assert len(pdf.pages[1]['/Annots'])==14
for index, page in enumerate(pdf.pages,1):
    value=page.extract_text()
    assert len(value)>100 and '\ufffd' not in value, index
    if index>1:
        assert str(index).zfill(2) in value[:130],index
    assert any('Arial' in str(font.get_object().get('/BaseFont')) for font in page['/Resources']['/Font'].get_object().values())
print("PDF",len(pdf.pages),"páginas, 14 enlaces de índice")
for path in (report,archive):
    print(hashlib.sha256(path.read_bytes()).hexdigest(),path.name)
