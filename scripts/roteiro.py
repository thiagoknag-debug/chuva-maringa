"""Resumo do tempo para o roteiro da viagem: previsão dos modelos (até 16 dias), conjuntos (ECMWF 15 dias, GFS 35 dias)
e o clima normal da época (30 anos de ERA5) para cada cidade nos dias em que o Thiago vai estar lá → lab/roteiro.json"""
import json, time, datetime as dt, statistics as st, requests
UA = {"User-Agent": "chuva-maringa-roteiro"}
CID = {"Barcelona": (41.389, 2.159, "Europe/Madrid"), "Paris": (48.857, 2.352, "Europe/Paris"), "Viena": (48.208, 16.373, "Europe/Vienna"),
       "Bruxelas": (50.847, 4.357, "Europe/Brussels"), "Londres": (51.507, -0.128, "Europe/London"), "Lisboa": (38.722, -9.139, "Europe/Lisbon")}
ROT = [("Barcelona", "2026-12-17", "2026-12-19"), ("Paris", "2026-12-19", "2026-12-23"), ("Viena", "2026-12-23", "2026-12-26"),
       ("Bruxelas", "2026-12-26", "2026-12-29"), ("Londres", "2026-12-29", "2027-01-03"), ("Lisboa", "2027-01-03", "2027-01-05")]
ICAO = {"Barcelona": "LEBL", "Paris": "LFPO", "Viena": "LOWW", "Bruxelas": "EBBR", "Londres": "EGLL", "Lisboa": "LPPT", "Madri": "LEMD"}
def metar(icao, tz, d1, d2):
    """o que o aeroporto registrou, por dia local: mínima/máxima, horas com chuva, trovoada, rajada máxima"""
    a, b = dt.date.fromisoformat(d1), dt.date.fromisoformat(d2) + dt.timedelta(days=1)
    try:
        r = requests.get("https://mesonet.agron.iastate.edu/cgi-bin/request/asos.py", headers=UA, timeout=90, params={"station": icao, "data": ["tmpf", "sknt", "gust", "wxcodes"],
            "year1": a.year, "month1": a.month, "day1": a.day, "year2": b.year, "month2": b.month, "day2": b.day, "tz": tz, "format": "onlycomma", "latlon": "no",
            "missing": "M", "trace": "T", "direct": "no", "report_type": [3, 4]})
        linhas = r.text.strip().splitlines()[1:]
    except Exception as e:
        print("metar", e); return {}
    import re
    dias = {}
    for ln in linhas:
        x = ln.split(","); d, h = x[1][:10], x[1][11:13]; o = dias.setdefault(d, {"t": [], "g": [], "hc": set(), "ts": False, "wx": set()})
        if x[2] not in ("M", ""): o["t"].append((float(x[2]) - 32) * 5 / 9)
        for v in (x[3], x[4]):
            if v not in ("M", ""): o["g"].append(float(v) * 1.852)
        wx = x[5] if len(x) > 5 else ""
        for c in wx.split():
            if c.startswith("VC"): continue
            if re.search(r"(RA|DZ|SN|PL|GR|GS)", c): o["hc"].add(h); o["wx"].add(c)
            if "TS" in c: o["ts"] = True; o["wx"].add(c)
    return {d: {"tn": round(min(o["t"])) if o["t"] else None, "tx": round(max(o["t"])) if o["t"] else None, "horas_chuva": len(o["hc"]),
                "de": (min(o["hc"]) + "h") if o["hc"] else None, "ate": (max(o["hc"]) + "h") if o["hc"] else None, "trovoada": o["ts"],
                "rajada": round(max(o["g"])) if o["g"] else None, "codigos": sorted(o["wx"])[:8], "boletins": len(o["t"])} for d, o in dias.items()}
MOD = ["ecmwf_ifs025", "gfs_seamless", "icon_seamless", "meteofrance_seamless", "ukmo_seamless"]
def get(url, p):
    for k in range(4):
        try:
            r = requests.get(url, params=p, headers=UA, timeout=120)
            if r.status_code == 200: return r.json()
            print("HTTP", r.status_code, r.text[:150])
        except Exception as e: print("erro", e)
        time.sleep(10 * (k + 1))
    return None
q = lambda a, x: (sorted(a)[min(len(a) - 1, int(round(x * (len(a) - 1))))] if a else None)
hoje = dt.date.today(); saida = {"gerado": dt.datetime.utcnow().isoformat(timespec="minutes"), "roteiro": []}
for nome, ini, fim in ROT:
    lat, lon, tz = CID[nome]; B = {"latitude": lat, "longitude": lon, "timezone": tz}
    datas = [(dt.date.fromisoformat(ini) + dt.timedelta(days=i)).isoformat() for i in range((dt.date.fromisoformat(fim) - dt.date.fromisoformat(ini)).days + 1)]
    # 1) modelos (até 16 dias)
    f = get("https://api.open-meteo.com/v1/forecast", {**B, "daily": "temperature_2m_max,temperature_2m_min,precipitation_sum,snowfall_sum,wind_gusts_10m_max", "models": ",".join(MOD), "forecast_days": 16, "past_days": 3})
    # 2) conjuntos: ECMWF (15 dias) e GFS (35 dias), por hora → por dia
    ens = []
    for m, nd in (("ecmwf_ifs025", 15), ("gfs05", 35)):
        j = get("https://ensemble-api.open-meteo.com/v1/ensemble", {**B, "hourly": "precipitation,temperature_2m,snowfall", "models": m, "forecast_days": nd})
        if not j or "hourly" not in j: continue
        H = j["hourly"]; t = H["time"]
        for k in H:
            if not k.startswith("precipitation"): continue
            suf = k[len("precipitation"):]; pr, te, sn = H[k], H.get("temperature_2m" + suf), H.get("snowfall" + suf)
            dia = {}
            for i, ti in enumerate(t):
                d = ti[:10]; o = dia.setdefault(d, {"p": [], "t": [], "s": []})
                if pr[i] is not None: o["p"].append(pr[i])
                if te and te[i] is not None: o["t"].append(te[i])
                if sn and sn[i] is not None: o["s"].append(sn[i])
            ens.append((m, {d: o for d, o in dia.items() if len(o["p"]) >= 20 or (len(o["p"]) >= 4 and m == "gfs05")}))
    hoje_loc = dt.datetime.now(dt.timezone.utc).astimezone(__import__("zoneinfo").ZoneInfo(tz)).date()
    OBS = metar(ICAO[nome], tz, datas[0], min(datas[-1], hoje_loc.isoformat())) if dt.date.fromisoformat(datas[0]) <= hoje_loc else {}
    dias = []
    for d in datas:
        lead = (dt.date.fromisoformat(d) - hoje_loc).days; o = {"d": d, "lead": lead}
        if d in OBS: o["obs"] = {**OBS[d], "parcial": d == hoje_loc.isoformat()}
        if f and "daily" in f and d in f["daily"]["time"]:
            i = f["daily"]["time"].index(d); D = f["daily"]
            v = lambda var: [D.get(f"{var}_{m}", [None] * 99)[i] for m in MOD if D.get(f"{var}_{m}") and D[f"{var}_{m}"][i] is not None]
            tx, tn, mm, sn, gu = v("temperature_2m_max"), v("temperature_2m_min"), v("precipitation_sum"), v("snowfall_sum"), v("wind_gusts_10m_max")
            if tx: o["mod"] = {"n": len(tx), "tx": round(st.median(tx)), "tn": round(st.median(tn)) if tn else None, "mm": round(st.median(mm), 1) if mm else None,
                               "chovem": f"{sum(x >= 1 for x in mm)}/{len(mm)}" if mm else None, "neve_cm": round(max(sn), 1) if sn else 0, "raj": round(st.median(gu)) if gu else None}
        P, TX, TN, SN = [], [], [], []
        for m, dia in ens:
            if d in dia:
                x = dia[d]; P.append(sum(x["p"])); SN.append(sum(x["s"]))
                if x["t"]: TX.append(max(x["t"])); TN.append(min(x["t"]))
        if P: o["ens"] = {"n": len(P), "p1": round(100 * sum(p >= 1 for p in P) / len(P)), "mm50": round(q(P, .5), 1), "mm90": round(q(P, .9), 1),
                          "tx": [round(q(TX, .1)), round(q(TX, .5)), round(q(TX, .9))] if TX else None, "tn": [round(q(TN, .1)), round(q(TN, .5)), round(q(TN, .9))] if TN else None,
                          "neve": round(100 * sum(s >= 0.5 for s in SN) / len(SN))}
        dias.append(o)
    # 3) clima normal da época (ERA5, 1996–2025), mesmos dias do calendário ±3
    c = get("https://archive-api.open-meteo.com/v1/archive", {**B, "start_date": "1995-12-01", "end_date": "2026-01-31", "daily": "temperature_2m_max,temperature_2m_min,precipitation_sum,snowfall_sum,wind_gusts_10m_max"})
    clima = None
    if c and "daily" in c:
        D = c["daily"]; alvo = set()
        for d in datas:
            x = dt.date.fromisoformat(d)
            for k in range(-3, 4): y = x + dt.timedelta(days=k); alvo.add((y.month, y.day))
        sel = [i for i, t in enumerate(D["time"]) if (int(t[5:7]), int(t[8:10])) in alvo and D["precipitation_sum"][i] is not None]
        g = lambda k: [D[k][i] for i in sel if D[k][i] is not None]
        tx, tn, pr, sn, gu = g("temperature_2m_max"), g("temperature_2m_min"), g("precipitation_sum"), g("snowfall_sum"), g("wind_gusts_10m_max")
        clima = {"dias": len(sel), "tx": round(st.mean(tx), 1), "tn": round(st.mean(tn), 1), "tx_frio10": round(q(tx, .1), 1), "tn_frio10": round(q(tn, .1), 1),
                 "p_chuva": round(100 * sum(p >= 1 for p in pr) / len(pr)), "mm_dia_chuvoso": round(st.mean([p for p in pr if p >= 1]), 1),
                 "p_neve": round(100 * sum(s >= 0.5 for s in sn) / len(sn), 1), "p_raj60": round(100 * sum(x >= 60 for x in gu) / len(gu)) if gu else None,
                 "p_geada": round(100 * sum(x <= 0 for x in tn) / len(tn))}
    saida["roteiro"].append({"cidade": nome, "ini": ini, "fim": fim, "dias": dias, "clima": clima})
    print(nome, json.dumps(saida["roteiro"][-1], ensure_ascii=False)[:600], flush=True)
json.dump(saida, open("lab/roteiro.json", "w"), ensure_ascii=False, indent=1)
