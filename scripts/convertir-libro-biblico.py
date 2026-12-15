"""Convierte un Word de un libro bíblico (capítulos 'LIBRO N', versículos numerados) a JSON para la app.
Uso: python3 scripts/convertir-libro-biblico.py APOCALIPSIS.docx public/apocalipsis.json Apocalipsis"""
import re, sys, json, docx

src, out, titulo = sys.argv[1], sys.argv[2], sys.argv[3]
paras = [p.text.strip() for p in docx.Document(src).paragraphs if p.text.strip()]
head = re.compile(r'^' + re.escape(titulo.upper()) + r'\s+(\d+)$')
END = tuple('.,;:!?»”)')

def is_sub(t):  # subtítulo: corto, sin puntuación final, empieza con mayúscula
    return not t[0].isdigit() and len(t.split()) <= 9 and not t.endswith(END) and t[0].isupper()

caps, cur, v = [], None, None
for idx, t in enumerate(paras):
    nxt_t = paras[idx + 1] if idx + 1 < len(paras) else ''
    m = head.match(t.upper())
    if m:
        cur = {'n': int(m.group(1)), 'titulo': '', 'items': []}; caps.append(cur); v = None; continue
    if cur is None:
        continue
    if is_sub(t) and nxt_t[:1].isdigit():   # un subtítulo siempre va seguido de un versículo numerado
        cur['items'].append({'k': 's', 't': t}); v = None
        if not cur['titulo']: cur['titulo'] = t
        continue
    m = re.match(r'^(\d+)\s+(.*)$', t, re.S)
    if m:
        n, rest = int(m.group(1)), m.group(2)
        if not any(i['k'] == 'v' for i in cur['items']) and n == cur['n']:
            n = 1                      # el versículo 1 de algunos capítulos viene escrito con el número del capítulo
        v = {'k': 'v', 'n': n, 't': rest}; cur['items'].append(v)
    elif v is not None:
        v['t'] += '\n' + t            # línea de poesía que continúa el versículo
    else:
        cur['items'].append({'k': 'p', 't': t}); continue
    # versículos pegados dentro del mismo párrafo: se separan por número consecutivo
    while True:
        k = v['n'] + 1
        s = re.search(r'(?<=[\s.,;:!?»”])' + str(k) + r'\s+(?=\S)', v['t'])
        if not s:
            break
        nxt = {'k': 'v', 'n': k, 't': v['t'][s.end():]}
        v['t'] = v['t'][:s.start()].rstrip()
        cur['items'].append(nxt); v = nxt

json.dump({'titulo': titulo, 'tipo': 'biblia', 'capitulos': caps}, open(out, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(caps), 'capítulos')
