"""Relógio dos robôs. O agendamento do próprio GitHub atrasa horas (ou pula), então um serviço de fora (cron-job.org)
chama este robô a cada 15 minutos. Para cada robô com horário marcado (cron), ele confere se o robô já rodou desde o último
horário; se não rodou (e não está rodando), dispara agora. Horário perdido há mais de 36 h fica para a próxima vez."""
import os, glob, datetime as dt, requests, yaml
from croniter import croniter
REPO, TOK = os.environ["GITHUB_REPOSITORY"], os.environ["GH_TOKEN"]
H = {"Authorization": f"Bearer {TOK}", "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28"}
API = f"https://api.github.com/repos/{REPO}"
agora = dt.datetime.now(dt.timezone.utc)
for f in sorted(glob.glob(".github/workflows/*.yml")):
    nome = os.path.basename(f)
    if nome == "relogio.yml": continue
    d = yaml.safe_load(open(f)); on = d.get("on", d.get(True)) or {}
    if not isinstance(on, dict) or "workflow_dispatch" not in on: continue
    crons = [c["cron"] for c in (on.get("schedule") or [])]
    if not crons: continue
    ult = max(croniter(c, agora).get_prev(dt.datetime) for c in crons)   # último horário marcado (UTC)
    if agora - ult > dt.timedelta(hours=36): print(nome, "horário antigo, espera o próximo"); continue
    try:
        runs = requests.get(f"{API}/actions/workflows/{nome}/runs", headers=H, params={"per_page": 5}, timeout=30).json().get("workflow_runs", [])
    except Exception as e:
        print(nome, "sem resposta do GitHub:", e); continue
    if any(x["status"] != "completed" for x in runs): print(nome, "já está rodando"); continue
    ultimo = max((dt.datetime.fromisoformat(x["created_at"].replace("Z", "+00:00")) for x in runs), default=None)
    if ultimo and ultimo >= ult - dt.timedelta(minutes=2): print(nome, "em dia (rodou", ultimo.strftime("%d/%m %H:%M"), "UTC)"); continue
    r = requests.post(f"{API}/actions/workflows/{nome}/dispatches", headers=H, json={"ref": "main"}, timeout=30)
    print(nome, "DISPARADO", r.status_code, "· horário perdido:", ult.strftime("%d/%m %H:%M"), "UTC", r.text[:120])
