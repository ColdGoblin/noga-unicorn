/* Isolated Fairy Queen voice/help add-on. Uses the engine queue and existing save keys. */
(function(){
  'use strict';
  const lines={
    fq_intro:'הכתר של מלכת הפיות התפזר. בואי נעזור לה!',
    fq_small:'נהיה קטנים וניכנס בין השורשים.',
    fq_big:'עכשיו נגדל, ונוריד את העלה.',
    fq_assign:'בחרי פיה, ואז את המקום שהיא תחזיק.',
    fq_recall:'הגענו לעלה בטוח. אפשר לקרוא לפיה בחזרה.',
    fq_spool:'בחרי את חוט הירח בתיק, ואז את שני הכוכבים.',
    fq_wrong:'אופס, זה לא מתאים. ננסה משהו אחר?',
    fq_safe:'קודם נעמוד על העלה הבטוח.',
    fq_crown:'איזה כתר יפה הכנת למלכה!'
  };
  Object.assign(window.LINES_HE,lines);
  // Hebrew recordings never substitute for English text when English is selected.
  const here=()=>mode==='play'&&li===FAIRYQUEEN.index;
  let idle=0,lastStage=0,lastVoice='',lastAt=-Infinity,highlight=false;
  const history=[];
  function say(id,force=false){
    if(!here()||LANG!=='he'||!soundOn)return;
    const now=performance.now();
    if(!force&&id===lastVoice&&now-lastAt<2500)return;
    lastVoice=id;lastAt=now;history.push({id,at:now});Voice.say(id);
  }
  function prompt(){const s=FAIRYQUEEN.state();
    if(!s.first)return s.size==='tiny'?'fq_big':'fq_small';
    if(s.crowned)return 'fq_crown';
    if(!s.assignments.moon)return s.leaf?'fq_recall':'fq_assign';
    if(!s.assignments.leaf||s.assignments.moon!=='ahead')return s.leaf?'fq_recall':'fq_assign';
    return !s.woven?'fq_spool':'fq_intro';
  }
  function point(){const s=FAIRYQUEEN.state();
    if(!s.first)return s.size==='tiny'?{x:1800,y:G-80}:{x:camX+VW-90,y:camY+160};
    if(!s.woven&&s.assignments.moon==='ahead')return {x:camX+VW-90,y:camY+330};
    if(s.woven)return {x:6400,y:G-100};
    return {x:camX+100,y:camY+250};
  }
  function demonstrate(){
    // One reversible selection only. Noga still chooses the anchor/crown herself.
    const s=FAIRYQUEEN.state();if(!s.first||s.crowned)return;
    if(s.assignments.moon==='ahead'&&!s.woven&&!FAIRYQUEEN.tool())worldTap({x:camX+VW-90,y:camY+330});
    else if(s.leaf&&!s.assignments.leaf)worldTap({x:camX+280,y:camY+250});
    else if(!s.assignments.moon)worldTap({x:camX+100,y:camY+250});
  }
  const button=document.createElement('button');button.id='fq-help';button.textContent='🔊';
  button.setAttribute('aria-label','עזרה בממלכת הפיות');button.title='עזרה בממלכת הפיות';
  button.style.cssText='position:fixed;left:12px;top:12px;width:64px;height:64px;min-width:64px;min-height:64px;border:3px solid #8052a0;border-radius:50%;background:#fff0bf;font-size:28px;z-index:12;display:none;touch-action:manipulation';
  button.addEventListener('click',e=>{e.stopPropagation();idle=0;lastStage=0;highlight=true;Voice.hush();say(prompt(),true);});
  document.body.appendChild(button);
  setInterval(()=>{if(!here())button.style.display='none';},400);   // leaving the level: update() stops, so hide it from here
  const start=startLevel;startLevel=function(i){const r=start.apply(this,arguments);idle=0;lastStage=0;highlight=false;if(i===FAIRYQUEEN.index)say('fq_intro',true);return r;};
  const tap=worldTap;worldTap=function(w){if(!here())return tap.apply(this,arguments);
    const before=FAIRYQUEEN.state(),priorMessage=FAIRYQUEEN.message();
    const r=tap.apply(this,arguments),after=FAIRYQUEEN.state(),message=FAIRYQUEEN.message();idle=0;lastStage=0;highlight=false;
    if(!before.crowned&&after.crowned)say('fq_crown');
    else if(before.size!==after.size)say(after.size==='tiny'?'fq_small':'fq_big');
    else if(message!==priorMessage&&/קודם נעמוד/.test(message))say('fq_safe');
    else if(message!==priorMessage&&/ננסה סימן אחר|זה אותו קצה|זה עוגן לפיה/.test(message))say('fq_wrong');
    else if(before.assignments.moon&&!after.assignments.moon||before.assignments.leaf&&!after.assignments.leaf)say('fq_recall');
    else if(FAIRYQUEEN.tool()||FAIRYQUEEN.threadStart()!==null)say('fq_spool');
    else if(FAIRYQUEEN.selected())say('fq_assign');
    return r;
  };
  const updateBefore=update;update=function(dt){const before=here()?FAIRYQUEEN.state():null;const r=updateBefore.apply(this,arguments);
    button.style.display=here()?'block':'none';
    if(here()){
      const after=FAIRYQUEEN.state();
      if(before&&!before.leaf&&after.leaf)say('fq_recall');
      if(Math.abs(p.vx)>1){idle=0;lastStage=0;highlight=false;}else idle+=Math.max(0,Math.min(dt,3))/60;
      const stage=idle>=90?3:idle>=40?2:idle>=20?1:0;
      if(stage>lastStage){if(stage===3)demonstrate();lastStage=stage;highlight=stage>=2;say(prompt());}
    }else{idle=0;highlight=false;}
    return r;
  };
  const paint=draw;draw=function(){const r=paint.apply(this,arguments);if(!here()||!highlight)return r;
    const q=point();ctx.save();ctx.setTransform(S,0,0,S,0,0);ctx.translate(-camX,-camY);
    ctx.strokeStyle='#ffe26a';ctx.lineWidth=7;ctx.setLineDash([12,8]);ctx.beginPath();ctx.arc(q.x,q.y,86,0,Math.PI*2);ctx.stroke();ctx.restore();return r;
  };
  window.FAIRYVOICE={lines,history,prompt,point,help:button,state:()=>({idle,highlight,stage:lastStage})};
})();
