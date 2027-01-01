"""Alertas oficiais da Europa (MeteoAlarm/EUMETNET) para as cidades da viagem → lab/alertas_eu.json (o site lê esse arquivo)."""
import json, re, time, datetime as dt, requests
UA = {"User-Agent": "chuva-maringa-alertas"}
PAIS = {"barcelona": "spain", "paris": "france", "viena": "austria", "bruxelas": "belgium", "londres": "united-kingdom", "lisboa": "portugal", "madrid": "spain"}
CHAVE = {"barcelona": r"litoral.*barcelona", "paris": r"^paris$|\bparis\b", "viena": r"\bwien\b|vienna", "bruxelas": r"bruxelles|brussel|brussels",
         "londres": r"london", "lisboa": r"lisboa", "madrid": r"metropolitana y henares|^madrid$"}
TIPO = {"1": "vento", "2": "neve/gelo", "3": "tempestades", "4": "nevoeiro", "5": "calor", "6": "frio", "7": "mar agitado", "8": "incêndio florestal",
        "9": "avalanches", "10": "chuva", "12": "inundação", "13": "chuva/inundação"}
NIVEL = {"yellow": "amarelo", "orange": "laranja", "red": "vermelho"}
def infos(o):
    if isinstance(o, dict):
        if isinstance(o.get("info"), list):
            for x in o["info"]: yield x
        for v in o.values(): yield from infos(v)
    elif isinstance(o, list):
        for v in o: yield from infos(v)
def par(info, nome):
    for p in info.get("parameter") or []:
        if str(p.get("valueName", "")).lower() == nome: return str(p.get("value", ""))
    return ""
saida = {"gerado": dt.datetime.now(dt.timezone.utc).isoformat(timespec="minutes"), "fonte": "MeteoAlarm (EUMETNET)", "cidades": {}, "status": {}}
cache = {}
try: ANT = json.load(open("lab/alertas_eu.json")).get("cidades", {})   # se um país falhar, mantém o que já havia
except Exception: ANT = {}
for cid, pais in PAIS.items():
    if pais not in cache:
        j = None
        for k in range(3):
            try:
                r = requests.get(f"https://feeds.meteoalarm.org/api/v1/warnings/feeds-{pais}", headers=UA, timeout=60)
                if r.status_code == 200: j = r.json(); saida["status"][pais] = "ok"; break
                saida["status"][pais] = r.status_code
            except Exception as e: saida["status"][pais] = str(e)[:80]
            time.sleep(5)
        cache[pais] = j
    j = cache[pais]; lst = []
    if j is None: saida["cidades"][cid] = [x for x in ANT.get(cid, []) if x.get("fim", "") >= dt.date.today().isoformat()]; continue
    grupos = {}
    for info in infos(j):   # agrupa as línguas do mesmo alerta: prefere português, depois inglês
        areas = [a.get("areaDesc", "") for a in info.get("area") or []]
        if not any(re.search(CHAVE[cid], a, re.I) for a in areas): continue
        nivel = par(info, "awareness_level"); tipo = par(info, "awareness_type").split(";")[0].strip()
        cor = next((v for k, v in NIVEL.items() if k in nivel.lower()), None)
        if not cor: continue
        try:   # aviso já vencido fica de fora
            if dt.datetime.fromisoformat(str(info.get("expires")).replace("Z", "+00:00")) < dt.datetime.now(dt.timezone.utc): continue
        except Exception: pass
        ini, fim = str(info.get("onset") or info.get("effective") or "")[:10], str(info.get("expires") or "")[:10]
        fimd = fim   # até que dia o aviso marca o dia: se termina antes das 6h (hora local do aviso), não conta o dia seguinte
        try: fimd = max(ini, (dt.datetime.fromisoformat(str(info.get("expires")).replace("Z", "+00:00")) - dt.timedelta(hours=6)).date().isoformat())
        except Exception: pass
        k = (cor, tipo, ini, fim); lang = str(info.get("language", "")).lower()
        pr = 0 if lang.startswith("pt") else 1 if lang.startswith("en") else 2
        txt = (info.get("headline") or info.get("description") or info.get("event") or "").strip().replace("\n", " ")[:220]
        if k not in grupos or pr < grupos[k][0]: grupos[k] = (pr, {"lvl": cor, "tit": TIPO.get(tipo, info.get("event", "aviso")).lower(), "ini": ini, "fim": fim or ini, "fimd": fimd or fim or ini, "txt": txt})
    lst = sorted((v[1] for v in grupos.values()), key=lambda a: (a["ini"], ["amarelo", "laranja", "vermelho"].index(a["lvl"])))
    saida["cidades"][cid] = lst
    saida["status"].setdefault(pais, "ok")
json.dump(saida, open("lab/alertas_eu.json", "w"), ensure_ascii=False, indent=1)
print(json.dumps({c: [(a["lvl"], a["tit"], a["ini"], a["fim"]) for a in v] for c, v in saida["cidades"].items()}, ensure_ascii=False), saida["status"])
