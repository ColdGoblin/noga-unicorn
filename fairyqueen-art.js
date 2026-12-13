/* Isolated Fairy Queen art registration; no geometry, saves or interactions change. */
(function(){
  'use strict';
  lazyArt(FAIRYQUEEN.index,()=>load('fqMoonHelper','art/friends/fairy_moon.png'));
  lazyArt(FAIRYQUEEN.index,()=>load('fqLeafHelper','art/friends/fairy_leaf.png'));
  lazyArt(FAIRYQUEEN.index,()=>load('fqRootsTunnel','art/props/fq_root_tunnel.png'));
  lazyArt(FAIRYQUEEN.index,()=>['roots','boughs','crown'].forEach(k=>load('fqBackground_'+k,'art/bg/bg_fairyqueen_'+k+'.jpg')));
  const here=()=>mode==='play'&&li===FAIRYQUEEN.index;
  const world=drawWorld;
  drawWorld=function(){
    if(!here())return world.apply(this,arguments);
    const key=p.x<2200?'roots':p.x<6000?'boughs':'crown',im=IMG['fqBackground_'+key];
    if(!im)return world.apply(this,arguments);
    // Panoramic paintings are not seamless tiles; draw one full scene.
    ctx.fillStyle='#e9f3cf';ctx.fillRect(0,0,VW,VH);ctx.drawImage(im,0,0,VW,VH);
  };
  const paint=draw;
  draw=function(){
    if(here()){
      const k=p.x<2200?'roots':p.x<6000?'boughs':'crown';
      if(IMG['fqBackground_'+k])IMG['bg_'+LEVELS[FAIRYQUEEN.index].name]=IMG['fqBackground_'+k];
    }
    const r=paint.apply(this,arguments);if(!here())return r;
    const s=FAIRYQUEEN.state();if(s.woven&&p.x>=6200)return r;ctx.save();ctx.setTransform(S,0,0,S,0,0);
    ['moon','leaf'].forEach((k,i)=>{
      const im=IMG[k==='moon'?'fqMoonHelper':'fqLeafHelper'];if(!im)return;
      const x=100+i*180,y=250,h=128,w=h*im.width/im.height;
      ctx.globalAlpha=s.first&&(k==='moon'||s.leaf)?1:.35;
      ctx.drawImage(im,x-w/2,y-h/2,w,h);ctx.globalAlpha=1;
      ctx.fillStyle=k==='moon'?'#7956ad':'#357c45';ctx.beginPath();ctx.arc(x+45,y+38,20,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#fff';ctx.font='bold 25px sans-serif';ctx.textAlign='center';ctx.fillText(k==='moon'?'☾':'♧',x+45,y+47);
      if(s.assignments[k]){ctx.fillStyle='#467b42';ctx.fillText('✓',x+45,y-25);}
    });ctx.restore();return r;
  };
  window.FAIRYART={keys:['fqMoonHelper','fqLeafHelper','fqRootsTunnel','fqBackground_roots','fqBackground_boughs','fqBackground_crown']};
})();
