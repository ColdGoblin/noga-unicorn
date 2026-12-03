# 2 Dec 2026: the one-time reset, with real reloads, in a fresh Chrome profile. usage: python tools/t_reset_20261202.py
import subprocess,tempfile,re,os
proj=os.path.dirname(os.path.dirname(os.path.abspath(__file__))).replace('\\','/')
for case in ('old_no21','old','fresh'):
    seed='localStorage.setItem("nogaUnicorn2",JSON.stringify({done:[true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true],party:["bird"],sup:true,half:{"2":{it:[1],bn:4}}}));'+('localStorage.setItem("nogaReset20261121","1");' if case=='old' else '')+'localStorage.setItem("nogaMusic","0");' if case!='fresh' else ''
    pre='<script>window.__e=[];addEventListener("error",e=>__e.push(e.message));if(!sessionStorage.getItem("n")){localStorage.clear();'+seed+'}</script>'
    post='''<script>setTimeout(()=>{const n=+sessionStorage.getItem("n")||0,r=JSON.parse(sessionStorage.getItem("r")||"[]");const b=localStorage.getItem("nogaUnicorn2.before20261202");
r.push({load:n+1,done:save.done.filter(Boolean).length,sup:save.sup,half:Object.keys(save.half).length,party:save.party,backupDone:b?JSON.parse(b).done.filter(Boolean).length:null,music:localStorage.getItem("nogaMusic"),flag:localStorage.getItem("nogaReset20261202"),errs:__e});
sessionStorage.setItem("r",JSON.stringify(r));sessionStorage.setItem("n",n+1);if(n<2){save.done[0]=true;if(n==1)save.done[1]=true;persist();location.reload();}else document.title="RESULT "+JSON.stringify(r)},800)</script></body>'''
    html=open(proj+'/index.html',encoding='utf-8').read().replace('<head>','<head>'+pre,1).replace('</body>',post)
    f=proj+'/_reset_test.html'; open(f,'w',encoding='utf-8').write(html)
    r=subprocess.run([r'C:\Program Files\Google\Chrome\Application\chrome.exe','--headless=new','--disable-gpu','--user-data-dir='+tempfile.mkdtemp(),'--no-first-run','--allow-file-access-from-files','--virtual-time-budget=15000','--dump-dom','file:///'+f],capture_output=True)
    m=re.search(rb'<title>([^<]*)',r.stdout); print(case,m.group(1).decode().replace('&quot;','"') if m else 'NO TITLE'); os.remove(f)
