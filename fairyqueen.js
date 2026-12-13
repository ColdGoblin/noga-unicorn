/* Fairy Queen level20 core: size, helpers, safe recall, thread/spool and crown finale.
   Isolated review copy; actual Queen/sticker20 registered. Semantic canvas interaction art remains provisional.
   Core route and cross-level item checks passed; no live merge, reset or launcher change. */
(function () {
  'use strict';
  if (LEVELS.length !== 19 || LEVELS[18].name !== 'flowers') throw Error('Fairy Queen requires Flowers at level 19');
  const IDX = LEVELS.length, KEY = 'nogaFairyQueenV1';
  const CROWN_TESTED = true;
  const starKinds=['sun','moon','leaf'];
  let completed=false;
  let crown=[null,null,null], crownPick=null, crowned=false, finaleSeen=false, celebration=0;
  try { const v=JSON.parse(localStorage.getItem(KEY)||'{}'); const used=new Set();
    if(Array.isArray(v.crown)&&v.crown.length===3) crown=v.crown.map(k=>{if(starKinds.includes(k)&&!used.has(k)){used.add(k);return k;}return null;});
    crowned=v.first===true&&v.leaf===true&&v.woven===true&&crown.every(Boolean)&&v.crowned===true;
    finaleSeen=crowned&&v.finaleSeen===true;completed=finaleSeen&&v.completed===true;
  } catch(e) {}
  let state = { size: 'normal', first: false, assignments: {}, leaf: false, woven: false, spool: false }, selected = null, message = '', tool = false, threadStart = null;
  try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); state.first = v.first === true; state.leaf = state.first && v.leaf === true; if(state.first && ['moon','ahead'].includes(v.assignments?.moon)) state.assignments.moon=v.assignments.moon; if(state.leaf && v.assignments?.leaf === 'leaf') state.assignments.leaf='leaf'; state.woven=state.leaf && v.woven===true; state.spool=state.woven && v.spool===true; } catch(e) {}
  if(state.spool && !(save.bag||[]).includes('moonspool')) (save.bag=save.bag||[]).push('moonspool');
  load('fqQueen','art/ui/sticker_20.png');FH.fqQueen=170;
  LEVELS.push(NWL('fairyqueen', 20, 'fqQueen', { stars: [], lv: {
    stations: [{id:'fq_size',kind:'fqsize',x:1800,done:false},
               {id:'fq_moon',kind:'fqassign',x:2700,done:false},
               {id:'fq_leaf',kind:'fqassign',x:3700,done:false},
               {id:'fq_ahead',kind:'fqassign',x:4900,done:false},
               {id:'fq_spool',kind:'fqthread',x:5900,done:false},
               {id:'fq_remaining',kind:'fqpending',x:6500,done:false}],
    pops:[], haz:[], cues:[], finSay:[], noIns:true, len:7600, friend:{kind:'fqQueen',x:7100}, auto:true
  }}));
  if(completed)save.done[IDX]=true;
  MAP_PAGE2.push(IDX); MAP2_POS.push([38.8,83]);
  const here = () => mode === 'play' && li === IDX;
  function keep() { localStorage.setItem(KEY, JSON.stringify({version:2,crown,crowned,finaleSeen,completed,first:state.first,assignments:state.assignments,leaf:state.leaf,woven:state.woven,spool:state.spool,size:'normal',safe_spawn:140})); persist(); }
  function label(t,x,y,n) { ctx.font=n+'px sans-serif';ctx.textAlign='center';ctx.fillStyle='#58326d';ctx.fillText(t,x,y); }
  function change() {
    if (Math.min(Math.abs(p.x-850),Math.abs(p.x-1630))>230 || Math.abs(p.y-G)>25) {
      message='נחליף גודל ליד שער הפרפר'; return false;
    }
    const next=state.size==='tiny'?'normal':'tiny';
    if(next==='normal' && p.x>1030 && p.x<1510) {message='קודם נצא מבין השורשים';return false;}
    state.size=next; message=next==='tiny'?'קטנים! אפשר לעבור בין השורשים':'גדולים! אפשר להוריד את העלה';
    sfx.sup(); return true;
  }
  const oldStart=startLevel;
  startLevel=function(i) {const r=oldStart.apply(this,arguments);if(i===IDX){
    state.size='normal'; selected=null;tool=false;threadStart=null;crownPick=null; message='בחרי בפרפר כדי לשנות גודל';
    L.logs=(L.logs||[]).filter(l=>l.x>2500);
    sts.find(s=>s.id==='fq_size').done=state.first;
    ['moon','leaf'].forEach(k=>sts.find(s=>s.id==='fq_'+k).done=!!state.assignments[k]);
    sts.find(s=>s.id==='fq_ahead').done=state.assignments.moon==='ahead';
    sts.find(s=>s.id==='fq_spool').done=state.woven;
    syncCrown();
  }return r;};
  function syncCrown(){
    const ready=CROWN_TESTED&&crowned&&state.first&&state.leaf&&state.woven;
    sts.find(s=>s.id==='fq_remaining').done=ready;
    if(ready) sts.forEach(s=>s.done=true);
  }
  function crownSticker(host){if(!host||!completed)return;const badge=document.createElement('span');badge.textContent=crown.map(k=>({sun:'☀',moon:'☾',leaf:'♧'}[k])).join(' ');badge.style.cssText='display:block;font-size:24px;color:#58326d;background:#ffe7a2;border-radius:12px';badge.setAttribute('aria-label','chosen crown: '+crown.join(', '));host.appendChild(badge);}
  const oldFinishLevel=finishLevel;
  finishLevel=function(){if(here()){if(!CROWN_TESTED||!crowned)return;completed=true;keep();}const r=oldFinishLevel.apply(this,arguments);if(li===IDX)crownSticker(document.getElementById('sticker'));return r;};
  const oldShowMap=showMap;
  showMap=function(){const r=oldShowMap.apply(this,arguments);crownSticker(document.querySelector('#stops .stop[data-i="'+IDX+'"]'));return r;};
  const oldFinish=finish;
  finish=function(){if(!here())return oldFinish.apply(this,arguments);
    if(!CROWN_TESTED||!crowned||!state.woven||fin)return;
    if(finaleSeen){finishLevel();return;}
    finaleSeen=true;celebration=300;keep();return oldFinish.apply(this,arguments);
  };
  const oldHero=drawHero;
  drawHero=function(){if(!here()||state.size!=='tiny')return oldHero.apply(this,arguments);
    ctx.save();ctx.translate(p.x,p.y);ctx.scale(.42,.42);ctx.translate(-p.x,-p.y);
    const r=oldHero.apply(this,arguments);ctx.restore();return r;};
  const oldTap=worldTap;
  worldTap=function(w){if(here()){
    if(p.x>=6200 && state.woven){
      const hit=(x,y)=>Math.hypot(w.x-x,w.y-y)<70;
      for(let i=0;i<3;i++){
        if(hit(6400+i*180,G-100)){
          if(crowned)return true;
          crownPick=starKinds[i];selected=null;tool=false;threadStart=null;return true;
        }
        if(hit(6400+i*180,G-300)){
          if(crowned)return true;
          if(crownPick){const old=crown.indexOf(crownPick);if(old>=0)crown[old]=null;crown[i]=crownPick;crownPick=null;keep();}
          else if(crown[i]){crownPick=crown[i];crown[i]=null;keep();}
          return true;
        }
      }
      if(hit(7000,G-180)){
        if(crown.every(Boolean)&&new Set(crown).size===3){crowned=true;crownPick=null;syncCrown();keep();}
        return true;
      }
      crownPick=null;return true;
    }
    const hud=(x,y)=>Math.hypot(w.x-camX-x,w.y-camY-y)<70;
    if(hud(VW-90,330)) {
      if(p.x<5100 && !state.spool){message='נמצא את חוט הירח בהמשך הדרך';return true;}
      tool=!tool;selected=null;threadStart=null;message='בחרי את שני קצות החוט';return true;
    }
    for(const [i,k] of ['moon','leaf'].entries()) if(hud(VW/2-90+i*180,160)) {
      const ranges=k==='moon'?(state.assignments.moon==='ahead'?[[4700,5050]]:[[2700,3050]]):[[3700,4050]];
      if(!state.assignments[k]){message='הפיה כבר פנויה';return true;}
      const safe=state.size==='normal' && Math.abs(p.y-G)<25 &&
        ![[1030,1510],[2700,3050],[3700,4050],[4700,5050],[5700,6000]].some(([a,b])=>p.x>=a-30&&p.x<=b+30);
      if(!safe || ranges.some(([a,b])=>p.x>=a-30&&p.x<=b+30)){message='קודם נעמוד על מקום בטוח';return true;}
      delete state.assignments[k];selected=null;tool=false;threadStart=null;
      sts.find(s=>s.id==='fq_'+k).done=false;
      if(k==='moon')sts.find(s=>s.id==='fq_ahead').done=false;
      keep();message='הפיה חזרה. נבחר לה עוגן חדש';return true;
    }
    if(Math.min(...[4550,5150].map(x=>Math.hypot(w.x-x,w.y-(G-110))))<75){
      if(tool){tool=false;threadStart=null;message='זה עוגן לפיה. נבחר חוט מתאים';return true;}
      if(Math.min(Math.abs(p.x-4550),Math.abs(p.x-5150))>650 || selected!=='moon'){message='בחרי את פיית הירח ואת העוגן';return true;}
      state.assignments.moon='ahead';selected=null;sts.find(s=>s.id==='fq_ahead').done=true;keep();message='הדרך קדימה פתוחה';return true;
    }
    for(const x of [5550,6100]) if(Math.hypot(w.x-x,w.y-(G-110))<75){
      if(!tool || Math.abs(p.x-x)>650){message='בחרי בחוט הירח ונתקרב לעוגן';return true;}
      if(threadStart===null){threadStart=x;message='הקצה הראשון מוכן. בחרי קצה אחר';return true;}
      if(threadStart===x){message='זה אותו קצה. בחרי קצה שני';return true;}
      state.woven=true;state.spool=true;threadStart=null;tool=false;
      if(!(save.bag||[]).includes('moonspool'))(save.bag=save.bag||[]).push('moonspool');
      sts.find(s=>s.id==='fq_spool').done=true;keep();message='יש דרך מחוט ירח! החוט נשאר בתיק';return true;
    }
    if(tool){threadStart=null;tool=false;message='זה עוגן לפיה. נבחר חוט מתאים';return true;}

    for(const [i,k] of ['moon','leaf'].entries()) {
      if(Math.hypot(w.x-camX-(100+i*180),w.y-camY-250)<70) {
        if(!state.first || (k==='leaf'&&!state.leaf)) {message='קודם נעזור לפיה';return true;}
        if(state.assignments[k]) {message='הפיה מחזיקה את הדרך';return true;}
        selected=k;tool=false;threadStart=null;message='בחרי עוגן עם אותו סימן';return true;
      }
    }
    for(const [k,x] of [['moon',2550],['moon',3150],['leaf',3550],['leaf',4150]]) {
      if(Math.hypot(w.x-x,w.y-(G-110))<75) {
        if(Math.abs(p.x-x)>650) {message='נתקרב לעוגן';return true;}
        if(!selected) {message='קודם בחרי פיה';return true;}
        if(selected!==k) {selected=null;message='♡ ננסה סימן אחר';return true;}
        state.assignments[k]=k;selected=null;sts.find(s=>s.id==='fq_'+k).done=true;keep();
        message='הפיה מחזיקה! הדרך פתוחה';return true;
      }
    }
    if(Math.hypot(w.x-camX-(VW-90),w.y-camY-160)<55){change();return true;}
    if(Math.abs(w.x-1800)<110 && Math.abs(w.y-(G-80))<100 && Math.abs(p.x-1800)<260){
      if(state.size==='normal'){state.first=true;sts.find(s=>s.id==='fq_size').done=true;keep();message='העלה ירד! הפיה הראשונה חופשייה';}
      else message='נגדל ליד הפרפר כדי להוריד את העלה';
      return true;
    }
  }return oldTap.apply(this,arguments);};
  const oldUpdate=update;
  update=function(dt){const before=here()?p.x:null;const r=oldUpdate.apply(this,arguments);
    if(here()){
      // Solid root barrier for an ordinary rider; tiny rider fits the opening.
      if(state.size==='normal' && p.x>1030 && p.x<1510){p.x=before<=1030?1030:1510;p.vx=0;}
      // Invisible traversal is blocked at each visibly unsupported crossing, even while jumping.
      if(!state.first && p.x>2150){p.x=2150;p.vx=0;}
      for(const [k,a,b] of [['moon',2700,3050],['leaf',3700,4050]]) {
        if(state.assignments[k]!==k && p.x>a && p.x<b) {p.x=before<=a?a:b;p.vx=0;}
      }
      if(state.assignments.moon && p.x>=3100 && !state.leaf){state.leaf=true;keep();message='פיית העלה מצטרפת';}
      for(const [open,a,b] of [[state.assignments.moon==='ahead',4700,5050],[state.woven,5700,6000]]) {
        if(!open && p.x>a && p.x<b){p.x=before<=a?a:b;p.vx=0;}
      }
      // The Queen waits until all three unique stars are placed and confirmed.
      syncCrown();
      if((!CROWN_TESTED||!crowned) && p.x>6800){p.x=6800;p.vx=0;}
      celebration=Math.max(0,celebration-dt);
    }return r;};
  const oldDraw=draw;
  draw=function(){oldDraw.apply(this,arguments);if(!here())return;
    ctx.save();ctx.setTransform(S,0,0,S,0,0);ctx.translate(-camX,-camY);
    if(IMG.fqRootsTunnel)ctx.drawImage(IMG.fqRootsTunnel,1030,G-300,480,300);
    else {ctx.fillStyle='#845836';ctx.fillRect(1100,G-250,350,155);ctx.strokeStyle='#5fbd74';ctx.lineWidth=15;ctx.strokeRect(1100,G-250,350,155);}
    label('🌿',1275,G-260,70);
    [850,1630].forEach(x=>label('🦋',x,G-170,68));
    ctx.fillStyle=state.first?'#79c87a':'#b4d275';ctx.beginPath();ctx.ellipse(1800,G-65,100,state.first?18:55,0,0,Math.PI*2);ctx.fill();
    label(state.first?'✓':'⬇',1800,G-75,50);
    ctx.restore();ctx.save();ctx.setTransform(S,0,0,S,0,0);
    if(p.x<6200||!state.woven){ctx.fillStyle='#fff0ff';ctx.beginPath();ctx.arc(VW-90,160,55,0,Math.PI*2);ctx.fill();
    label(state.size==='tiny'?'🦄':'🦋',VW-90,178,48);}
    label(message,VW/2,90,28);
    if(p.x<6200||!state.woven)['moon','leaf'].forEach((k,i)=>{ctx.fillStyle=selected===k?'#ffe59a':'#fff0ff';ctx.beginPath();ctx.arc(100+i*180,250,70,0,Math.PI*2);ctx.fill();ctx.globalAlpha=state.first&&(k==='moon'||state.leaf)?1:.35;label(k==='moon'?'☾':'♧',100+i*180,266,48);if(state.assignments[k])label('✓',145+i*180,225,25);ctx.globalAlpha=1;});
    ctx.restore();ctx.save();ctx.setTransform(S,0,0,S,0,0);ctx.translate(-camX,-camY);
    for(const [k,x,a,b] of [['moon',2550,2700,3050],['leaf',3550,3700,4050]]) {
      ctx.fillStyle='#d8d0eb';ctx.fillRect(a,G-5,b-a,45);
      ctx.strokeStyle=state.assignments[k]===k?'#7654ac':'#b5a6c7';ctx.lineWidth=state.assignments[k]===k?18:3;ctx.setLineDash(state.assignments[k]===k?[]:[12,12]);ctx.beginPath();ctx.moveTo(a,G);ctx.quadraticCurveTo((a+b)/2,G-35,b,G);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle='#fff4d8';ctx.beginPath();ctx.arc(x,G-110,70,0,Math.PI*2);ctx.fill();label(k==='moon'?'☾':'♧',x,G-92,60);
      if(selected===k){ctx.strokeStyle='#e2b851';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,G-110);ctx.quadraticCurveTo(x+140,G-220,b,G);ctx.stroke();}
      if(state.assignments[k])label('✦',x,G-210,50);
    }ctx.restore();
  };

  const sliceDraw=draw;
  draw=function(){sliceDraw.apply(this,arguments);if(!here())return;
    ctx.save();ctx.setTransform(S,0,0,S,0,0);ctx.translate(-camX,-camY);
    for(const [a,b,open] of [[4700,5050,state.assignments.moon==='ahead'],[5700,6000,state.woven]]){
      ctx.fillStyle='#d8d0eb';ctx.fillRect(a,G-5,b-a,45);ctx.strokeStyle=open?'#7654ac':'#b5a6c7';ctx.lineWidth=open?18:3;ctx.setLineDash(open?[]:[12,12]);ctx.beginPath();ctx.moveTo(a,G);ctx.quadraticCurveTo((a+b)/2,G-35,b,G);ctx.stroke();ctx.setLineDash([]);
    }
    for(const [x,t] of [[3150,'☾'],[4150,'♧'],[4550,'☾'],[5150,'☾'],[5550,'✦'],[6100,'✦']]){ctx.fillStyle=threadStart===x?'#ffe59a':'#fff4d8';ctx.beginPath();ctx.arc(x,G-110,70,0,Math.PI*2);ctx.fill();label(t,x,G-92,60);}
    label('🌿',3250,G-150,48);label('🧵',5200,G-150,64);
    ctx.restore();ctx.save();ctx.setTransform(S,0,0,S,0,0);
    if(p.x<6200||!state.woven)for(const [i,k] of ['moon','leaf'].entries()){ctx.fillStyle='#fff0ff';ctx.beginPath();ctx.arc(VW/2-90+i*180,160,70,0,Math.PI*2);ctx.fill();label('↶ '+(k==='moon'?'☾':'♧'),VW/2-90+i*180,177,40);}
    if(p.x<6200||!state.woven){ctx.fillStyle=tool?'#ffe59a':'#fff0ff';ctx.beginPath();ctx.arc(VW-90,330,70,0,Math.PI*2);ctx.fill();label('🧵',VW-90,347,48);}
    ctx.restore();
  };
  function star(k,x,y,n){
    const colors={sun:'#f3b72c',moon:'#8567c7',leaf:'#45a76a'};
    ctx.fillStyle=colors[k]||'#eee';ctx.strokeStyle='#58326d';ctx.lineWidth=4;ctx.beginPath();
    for(let j=0;j<10;j++){const a=-Math.PI/2+j*Math.PI/5,r=j%2?n*.45:n;ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}ctx.closePath();ctx.fill();ctx.stroke();
    label(k==='sun'?'☀':k==='moon'?'☾':'♧',x,y+14,30);
  }
  const crownDraw=draw;
  draw=function(){crownDraw.apply(this,arguments);if(!here()||p.x<6000)return;
    ctx.save();ctx.setTransform(S,0,0,S,0,0);ctx.translate(-camX,-camY);
    ctx.fillStyle='#ffe7a2';ctx.fillRect(6310,G-280,540,50);
    for(let i=0;i<3;i++){
      ctx.fillStyle='#fff0ff';ctx.beginPath();ctx.arc(6400+i*180,G-300,70,0,Math.PI*2);ctx.fill();star(crown[i],6400+i*180,G-300,52);
      ctx.globalAlpha=crown.includes(starKinds[i])?.35:1;star(starKinds[i],6400+i*180,G-100,crownPick===starKinds[i]?65:52);ctx.globalAlpha=1;
    }
    ctx.fillStyle=crown.every(Boolean)?'#b9ecbc':'#e8dce8';ctx.beginPath();ctx.arc(7000,G-180,70,0,Math.PI*2);ctx.fill();label('✓',7000,G-160,62);
    if(crowned){crown.forEach((k,i)=>star(k,7030+i*65,G-330,28));}
    if(celebration>0)for(let i=0;i<7;i++){const x=6200+((300-celebration)*6+i*180)%1400;star(starKinds[i%3],x,G-450-Math.sin(i+celebration/30)*40,25);}
    ctx.restore();
  };
  window.FAIRYQUEEN={index:IDX,state:()=>JSON.parse(JSON.stringify({...state,crown,crowned,finaleSeen,completionGate:!CROWN_TESTED})),message:()=>message,selected:()=>selected,threadStart:()=>threadStart,tool:()=>tool,button:()=>({x:camX+VW-90,y:camY+160})};
})();


/* Optional cross-level moon-thread bridge. Own save key; all old routes remain usable without the tool. */
(function(){
  'use strict';
  const KEY='nogaFairySpoolBonusV1',A=1700,B=1970;
  let bridge=false,selected=false,first=null;
  try{bridge=JSON.parse(localStorage.getItem(KEY)||'{}').gardenBridge===true;}catch(e){}
  const owns=()=>Array.isArray(save.bag)&&save.bag.includes('moonspool');
  const here=()=>mode==='play'&&li===0&&owns();
  function install(){if(!here()||!bridge||plats.some(q=>q.fqBonus))return;plats.push({x:1730,w:210,top:G,kind:'cloud',dw:252,h:252*PB.cloud[3]/PB.cloud[2],dx:0,fqBonus:true});}
  const start=startLevel;startLevel=function(){const r=start.apply(this,arguments);selected=false;first=null;install();return r;};
  const tap=worldTap;worldTap=function(w){if(here()){
    if(Math.hypot(w.x-camX-(VW-90),w.y-camY-330)<70){selected=!selected;first=null;return true;}
    if(selected){const x=[A,B].find(x=>Math.hypot(w.x-x,w.y-(G-110))<70);
      if(x===undefined||Math.abs(p.x-x)>650){selected=false;first=null;return true;}
      if(first===null){first=x;return true;}if(first===x)return true;
      bridge=true;selected=false;first=null;localStorage.setItem(KEY,JSON.stringify({version:1,gardenBridge:true}));install();sfx.sup();return true;
    }
  }return tap.apply(this,arguments);};
  const paint=draw;draw=function(){paint.apply(this,arguments);if(!here())return;
    ctx.save();ctx.setTransform(S,0,0,S,0,0);ctx.fillStyle=selected?'#ffe59a':'#fff0ff';ctx.beginPath();ctx.arc(VW-90,330,70,0,Math.PI*2);ctx.fill();
    ctx.font='48px sans-serif';ctx.textAlign='center';ctx.fillStyle='#58326d';ctx.fillText('🧵',VW-90,347);
    ctx.translate(-camX,-camY);
    if(Math.abs(p.x-1835)<800){for(const x of [A,B]){ctx.fillStyle=first===x?'#ffe59a':'#fff0ff';ctx.beginPath();ctx.arc(x,G-110,70,0,Math.PI*2);ctx.fill();ctx.fillStyle='#8567c7';ctx.fillText('✦',x,G-92);}
      ctx.strokeStyle=bridge?'#8567c7':'#b5a6c7';ctx.lineWidth=bridge?16:3;ctx.setLineDash(bridge?[]:[10,12]);ctx.beginPath();ctx.moveTo(1730,G);ctx.lineTo(1940,G);ctx.stroke();ctx.setLineDash([]);
    }ctx.restore();};
  window.FAIRYITEMS={state:()=>({owned:owns(),bridge,selected,first}),anchors:()=>[A,B].map(x=>({x,y:G-110})),button:()=>({x:camX+VW-90,y:camY+330})};
})();
