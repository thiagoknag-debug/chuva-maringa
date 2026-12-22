"""2ª geração da chance por hora: árvores de decisão (gradient boosting) somadas à fórmula de hora.py + correção pelo que o aeroporto
acabou de registrar. Usa só o que já está em lab/cache (não baixa nada). Validação em blocos de mês, no período inteiro.
Só grava um alvo se ele ganhar da fórmula atual fora da amostra. Saída: arvores.json (o site soma as árvores no aparelho)."""
import os, json, glob, numpy as np, pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier as HGB
CIDADE = os.environ.get("CIDADE", ""); CACHE = f"lab/cache/{CIDADE}" if CIDADE else "lab/cache"; OUTD = f"lab/cidades/{CIDADE}" if CIDADE else "lab"
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "hora.py")).read(); ns = {"np": np, "pd": pd}
exec(src[src.index("def feats(D):"):src.index("def confiab")], ns); feats, CONJ, fit, pred, auc, bs = [ns[k] for k in ("feats", "CONJ", "fit", "pred", "auc", "bs")]
MS = ["ecmwf_ifs", "ecmwf_ifs025", "ecmwf_aifs025_single", "gfs_seamless", "icon_seamless", "meteofrance_seamless", "ukmo_seamless", "jma_seamless", "gem_seamless", "cma_grapes_global", "best_match"]
GB = dict(max_iter=120, learning_rate=.06, max_leaf_nodes=8, min_samples_leaf=80, l2_regularization=5, max_features=.4, random_state=0, early_stopping=False)
W = 0.6   # peso das árvores na média com a fórmula
def feats2(d):
    X = feats(d); P = d[[f"p_{m}" for m in MS if f"p_{m}" in d]]; C = d[[c for c in d if c.startswith("c_")]]; n = P.notna().sum(axis=1).replace(0, np.nan)
    for m in MS: X["r_" + m] = np.log1p(P[f"p_{m}"].rolling(3, center=True, min_periods=1).mean()) if f"p_{m}" in P else np.nan
    fr = (P >= .1).sum(axis=1) / n
    for k in (-3, -2, -1, 1, 2, 3): X[f"b{k}"] = fr.shift(k)
    X["pmean"] = np.log1p(P.mean(axis=1)); X["cshr"] = C.median(axis=1).diff(3)
    return X.round(4)   # o site arredonda igual: sem isso, empates de ponto flutuante mandavam para o galho errado (até 28 pontos de diferença)
OBS = pd.read_csv(glob.glob(f"{CACHE}/metar_*_hora.csv.gz")[0], index_col=0, parse_dates=True)
def exporta(m):
    out = []
    for (t,) in m._predictors:
        n = t.nodes; q = np.round(np.where(n["is_leaf"], 0, np.minimum(n["num_threshold"], 1e9)), 6)   # inf = "tem dado x falta dado"; JSON do navegador não aceita Infinity
        # [coluna, limiar, vai p/ esquerda se faltar, esquerda, direita]; folha = [valor]
        out.append([[round(float(x["value"]), 4)] if x["is_leaf"] else [int(x["feature_idx"]), float(q[i]), int(x["missing_go_to_left"]), int(x["left"]), int(x["right"])] for i, x in enumerate(n)])
    return {"base": round(float(np.ravel(m._baseline_prediction)[0]), 4), "t": out}
def aplica(o, x):
    z = o["base"]
    for t in o["t"]:
        i = 0
        while len(t[i]) > 1:
            c, q, me, l, r = t[i]; v = x[c]; i = (l if me else r) if v != v else (l if v <= q else r)
        z += t[i][0]
    return 1 / (1 + np.exp(-z))
OOF = {}
S = {"gerado": str(pd.Timestamp.now().date()), "w": W, "leads": {}}; oof0 = None; TV = []
for l in (0, 1, 2):
    fn = f"{CACHE}/hora_d{l}.csv.gz"
    if not os.path.exists(fn): continue
    X = feats2(pd.read_csv(fn, index_col=0, parse_dates=True)); cols = list(X.columns); S["cols"] = cols
    T = X.join(OBS[["chuva", "trov"]], how="inner").dropna(subset=["f01", "fr1d", "cape", "capemax"]); h = T.index.hour.values
    u = {b: i % 6 for i, b in enumerate(T.index.to_period("M").unique())}; f = np.array([u[b] for b in T.index.to_period("M")])
    for a in ("chuva", "trov"):
        y = T[a].astype(float).values
        if y.sum() < 60: continue
        p0, g, cl = np.zeros(len(y)), np.zeros(len(y)), np.zeros(len(y)); L = T[CONJ["D"]].values; Z = T[cols].values.astype(float)
        for k in range(6):
            te = f == k; tr = ~te; p0[te] = pred(fit(L[tr], y[tr]), L[te]); g[te] = HGB(**GB).fit(Z[tr], y[tr]).predict_proba(Z[te])[:, 1]
            cl[te] = pd.Series(h[te]).map(pd.Series(y[tr]).groupby(h[tr]).mean()).fillna(y[tr].mean()).values
        mx = (1 - W) * p0 + W * g; r = bs(cl, y); s0, s1 = 1 - bs(p0, y) / r, 1 - bs(mx, y) / r
        rel = [[round(float(mx[k].mean()), 2), round(float(y[k].mean()), 2), int(k.sum())] for q, z in ((0, .05), (.05, .15), (.15, .3), (.3, .5), (.5, .7), (.7, 1.01)) for k in [(mx >= q) & (mx < z)] if k.sum() >= 30]
        print(CIDADE or "maringa", "d", l, a, f"antes {s0:.3f} depois {s1:.3f} auc {auc(p0, y):.3f}->{auc(mx, y):.3f}", "confiabilidade", rel, flush=True)
        OOF[l, a] = pd.DataFrame({"p": mx, "y": y}, index=T.index)
        if a == "chuva" and l == 0: oof0 = pd.Series(mx, T.index)
        if s1 < s0 + .005 or s1 < .02: continue
        m = HGB(**GB).fit(Z, y); e = exporta(m); j = np.random.default_rng(0).integers(0, len(y), 300)
        d_ = np.abs(np.array([aplica(e, Z[i]) for i in j]) - m.predict_proba(Z[j])[:, 1]); assert d_.max() < .002, f"exportação não bate {d_.max()}"
        if a == "chuva" and l == 0: TV = [(Z[i].tolist(), aplica(e, Z[i])) for i in j[:12]]
        hss = {}
        for x in (.1, .15, .2, .25, .3, .35, .4):
            q, o = mx >= x, y > 0; A, B, C_, D_ = (q & o).sum(), (q & ~o).sum(), (~q & o).sum(), (~q & ~o).sum(); hss[x] = 2 * (A * D_ - B * C_) / ((A + C_) * (C_ + D_) + (A + B) * (B + D_))
        S["leads"].setdefault(f"d{l}", {})[a] = {**e, "coef": [round(float(v), 4) for v in fit(L, y)], "hab": [round(s0, 3), round(s1, 3)], "lim": max(hss, key=hss.get)}
S["colsL"] = CONJ["D"]
# chance do dia (inteiro ou do que falta dele) a partir das chances por hora: mesma fonte, então dia e horas não se contradizem
lg = lambda x: np.log(np.clip(x, .002, .998) / (1 - np.clip(x, .002, .998))); S["dia"] = {}
for (l, a), O in OOF.items():
    if f"d{l}" not in S["leads"] or a not in S["leads"][f"d{l}"]: continue
    R = []
    for d, g in O.groupby(O.index.normalize()):
        if len(g) < 11: continue
        h, p, y = g.index.hour.values, g.p.values, g.y.values > 0
        for h0 in (-1, 3, 6, 9, 12, 15, 18, 21):
            k = h > h0
            if k.sum() >= 2: R.append((d, h0, p[k].max(), p[k].sum(), y[k].any()))
    R = pd.DataFrame(R, columns=["d", "h0", "mx", "so", "y"]); y = R.y.values.astype(float); Q = np.c_[lg(R.mx), np.log(R.so + .01)]
    f = np.array([u.get(b, 0) for b in R.d.dt.to_period("M")]); p = np.zeros(len(y))
    for k in range(6): p[f == k] = pred(fit(Q[f != k], y[f != k]), Q[f == k])
    def hab(k):
        k = k.values; q = R[k].groupby("h0").y.transform("mean").values.astype(float); return round(1 - bs(p[k], y[k]) / bs(q, y[k]), 3)
    S["dia"].setdefault(f"d{l}", {})[a] = {"coef": [round(float(v), 4) for v in fit(Q, y)], "hab": hab(R.h0 == -1), "hab_resto": hab(R.h0.between(9, 18))}
    print("  dia", l, a, S["dia"][f"d{l}"][a], flush=True)
# correção pelas últimas horas do aeroporto (1 a 3 h à frente)
if oof0 is not None:
    lo = np.log(oof0.clip(.002, .998) / (1 - oof0.clip(.002, .998))); idx = pd.date_range(OBS.index.min(), OBS.index.max(), freq="h"); o = OBS.reindex(idx)[["chuva", "trov"]].astype(float); S["obs"] = {}
    for k in (1, 2, 3):
        E = pd.DataFrame({"c0": o.chuva, "t0": o.trov, "c3": o.chuva.rolling(3, min_periods=1).mean()}).shift(k).join(lo.rename("lo"), how="inner").join(o.chuva.rename("y")).dropna()
        E["cl"] = E.c0 * E.lo; cc = ["lo", "c0", "t0", "c3", "cl"]; y = E.y.values; f = np.array([u.get(b, 0) for b in E.index.to_period("M")]); q = np.zeros(len(y))
        for j in range(6): q[f == j] = pred(fit(E[cc].values[f != j], y[f != j], lam=3), E[cc].values[f == j])
        p = 1 / (1 + np.exp(-E.lo.values)); c = E.c0 == 1; r = bs(np.full(len(y), y.mean()), y); s0, s1 = 1 - bs(p, y) / r, 1 - bs(q, y) / r
        print("  aeroporto +%dh: %.3f -> %.3f | chovendo agora: real %.2f antes %.2f depois %.2f" % (k, s0, s1, y[c].mean(), p[c].mean(), q[c].mean()), flush=True)
        if s1 > s0 + .004: S["obs"][str(k)] = [round(float(v), 4) for v in fit(E[cc].values, y, lam=3)]
os.makedirs(OUTD, exist_ok=True); S["teste"] = [[None if v != v else v for v in Zt] + [round(float(q), 4)] for Zt, q in TV]; json.dump(S, open(f"{OUTD}/arvores.json", "w"), separators=(",", ":"), allow_nan=False); print("arquivo", os.path.getsize(f"{OUTD}/arvores.json") // 1024, "KB")
