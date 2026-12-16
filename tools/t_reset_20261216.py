# 16 Dec 2026 reset, real reloads, scratch Chrome profile. usage: python tools/t_reset_20261216.py
import json, pathlib
from playwright.sync_api import sync_playwright
URL = (pathlib.Path(__file__).resolve().parent.parent / 'index.html').as_uri()
KEYS = ['nogaUnicorn2', 'nogaFlowers', 'nogaFlowersBouquet', 'nogaFairyQueenV1', 'nogaFairySpoolBonusV1', 'nogaMaccabees']
seed = {k: json.dumps({'seed': k, 'done': [True, True]}) for k in KEYS}
keepers = {'nogaMusic': '0', 'nogaLang': 'en'}
for f in ('nogaReset20261121', 'nogaReset20261202', 'nogaReset20261215'): keepers[f] = '1'
for k in KEYS: keepers[k + '.before20261215'] = 'old15-' + k
keepers['nogaUnicorn2.before20261202'] = 'old02'
INIT = "if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');localStorage.clear();const d=%s;for(const k in d)localStorage.setItem(k,d[k]);}" % json.dumps({**seed, **keepers})
FAIL = "const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='nogaMaccabees.before20261216')throw new Error('quota');return o.call(this,k,v)};"
DUMP = "Object.fromEntries(Object.entries(localStorage))"
count = lambda d: sum(k.endswith('.before20261216') for k in d)
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome')
    for case in ('normal', 'backup_fails'):
        pg = b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:120]))
        pg.add_init_script(INIT + (FAIL if case == 'backup_fails' else ''))
        pg.goto(URL); pg.wait_for_timeout(1500); a = pg.evaluate(DUMP)
        kept = all(a.get(k) == v for k, v in keepers.items())
        if case == 'normal':
            print(case, 'backups_exact', all(a.get(k + '.before20261216') == seed[k] for k in KEYS), 'old_progress_gone', all(a.get(k) != seed[k] for k in KEYS),
                  'marker', a.get('nogaReset20261216'), 'new_backups', count(a), 'prefs_and_old_backups_kept', kept)
            print(' progress keys after load', {k: a[k][:90] for k in KEYS if k in a})
            pg.evaluate("save.done[0]=true; persist(); localStorage.setItem('nogaFlowers', JSON.stringify({probe:1}))")
            pg.reload(); pg.wait_for_timeout(1500); c = pg.evaluate(DUMP)
            print(' reload: done0', pg.evaluate("save.done[0]"), 'flowers', c.get('nogaFlowers'), 'backups_unchanged', all(c.get(k + '.before20261216') == seed[k] for k in KEYS), 'new_backups', count(c))
        else:
            print(case, 'progress_keys_present', {k: k in a for k in KEYS}, 'exact', sum(a.get(k) == seed[k] for k in KEYS), 'marker', a.get('nogaReset20261216'), 'kept', kept)
        print(' errors', errs); pg.close()
    b.close()
