# Reescribe data/campanas/kits.json con formato compacto y legible (un campo por línea).
# Uso: python3 scripts/kits/formatear-kits.py [data/campanas/kits.json]
import json,sys
p=sys.argv[1] if len(sys.argv)>1 else 'data/campanas/kits.json';k=json.load(open(p))
c=lambda v: json.dumps(v,ensure_ascii=False,separators=(', ',': '))
L=['{','  "version": %s,'%c(k['version']),'  "nota": %s,'%c(k['nota']),'  "kits": {']
items=list(k['kits'].items())
for i,(kid,v) in enumerate(items):
    L.append('    %s: {'%c(kid))
    f=list(v.items())
    for j,(a,b) in enumerate(f): L.append('      %s: %s%s'%(c(a),c(b),',' if j<len(f)-1 else ''))
    L.append('    }'+(',' if i<len(items)-1 else ''))
L.append('  },'); L.append('  "campanas": {')
cs=list(k['campanas'].items())
for i,(cid,v) in enumerate(cs):
    L.append('    %s: {'%c(cid)); L.append('      "porDefecto": %s,'%c(v['porDefecto'])); L.append('      "partidos": {')
    ps=list(v['partidos'].items())
    for j,(mid,m) in enumerate(ps): L.append('        %s: %s%s'%(c(mid),c(m),',' if j<len(ps)-1 else ''))
    L.append('      }'); L.append('    }'+(',' if i<len(cs)-1 else ''))
L.append('  }'); L.append('}')
extra=set(k)-{'version','nota','kits','campanas'}
assert not extra,extra
open(p,'w').write('\n'.join(L)+'\n'); json.load(open(p)); print('formatted')
