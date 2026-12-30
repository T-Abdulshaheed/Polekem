from pathlib import Path
from html.parser import HTMLParser
import subprocess, json, re
root=Path(__file__).resolve().parents[1]/'public'
class Scan(HTMLParser):
 def __init__(self):
  super().__init__(); self.typ=None; self.ids=set();self.scripts=[]
 def handle_starttag(self, tag, attrs):
  a=dict(attrs)
  if 'id' in a:
   assert a['id'] not in self.ids,(page,a['id'])
   self.ids.add(a['id'])
  for attr in ['src','href']:
   link=a.get(attr,'')
   if link and link.startswith('./'):
    assert (root/link.split('#')[0].split('?')[0]).exists(),(page,link)
  if tag=='script':self.typ=a.get('type','');self.parts=[]
 def handle_data(self,d):
  if self.typ!=None:self.parts.append(d)
 def handle_endtag(self,tag):
  if tag=='script':
   if self.typ in ('','module','text/javascript') and self.parts:
    self.scripts.append((self.typ=='module',''.join(self.parts)))
   self.typ=None
scripts=[]
for page in [*root.glob('*.html'),root.parent/'tools'/'legacy.html']:
 scan=Scan();scan.feed(page.read_text());scripts+=scan.scripts
for path in [root/'sw.js',*root.glob('assets/js/*.js')]:
 scripts.append((path.name in ('firebase-sync.js','firebase-config.js'),path.read_text()))
for module,src in scripts:
 subprocess.run(['node','--check','--input-type='+('module' if module else 'commonjs')],text=True,input=src,check=True)
for path in [root/'manifest.webmanifest',*root.parent.glob('*.json')]:json.loads(path.read_text())
for link in re.findall("'(\\./[^']+)'",(root/'sw.js').read_text().split('];')[0]):
 assert (root/link).exists(),link
print('PASS',len(scripts),'JS syntax checks, static IDs, local links, JSON and service worker assets')
