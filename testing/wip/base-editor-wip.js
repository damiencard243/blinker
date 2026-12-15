  /* ---- base editor revamp: undo/redo, multi-select, group drag, blueprints, snap, layers, ghost preview, base check ---- */
  const BEDG=()=>robUI.snap||8,BED_ONE=['dealer','dock','pack','spawnpt'];
  function bedVal(){let v=0;for(const i of RS().base)v+=(BITEM[i[0]]||{p:0}).p;return v}
  function bedMark(){robUI.pre={b:JSON.stringify(RS().base),v:bedVal()}}
  function bedCommit(){const P0=robUI.pre;robUI.pre=null;if(!P0||P0.b===JSON.stringify(RS().base))return;(robUI.hist=robUI.hist||[]).push(P0);if(robUI.hist.length>60)robUI.hist.shift();robUI.fut=[]}
  function bedRestore(st,to){const s=RS(),d=RSd(),cur={b:JSON.stringify(s.base),v:bedVal()},diff=st.v-cur.v;if(diff>0&&d.cash<diff){robMsg('NOT ENOUGH MONEY TO UNDO THAT',1.4);return false}
    d.cash-=diff;s.base=JSON.parse(st.b);to.push(cur);robUI.sel=null;robUI.msel=[];robUI.pre=null;save();robBaseRefresh();robUI.draw();return true}
  function bedUndo(){const H=robUI.hist||[];if(!H.length)return robMsg('NOTHING TO UNDO',.8);const st=H.pop();if(bedRestore(st,robUI.fut=robUI.fut||[]))robMsg('↶ UNDO',.6);else H.push(st)}
  function bedRedo(){const F=robUI.fut||[];if(!F.length)return robMsg('NOTHING TO REDO',.8);const st=F.pop();if(bedRestore(st,robUI.hist=robUI.hist||[]))robMsg('↷ REDO',.6);else F.push(st)}
  const bedHid=itm=>!!(robUI.hide||{})[bcat(itm[0])];
  function bedSel(){const B=RS().base,L=(robUI.msel||[]).filter(i=>B[i]&&BITEM[B[i][0]]);if(!L.length&&robUI.sel!=null&&B[robUI.sel])L.push(robUI.sel);return L}
  function bedFreeS(x,y,w,h,skip){const W=BW(),H=BH();if(x<12||y<12||x+w>W-12||y+h>H-12)return false;if(x+w>W/2-80&&x<W/2+80&&y+h>H-100)return false;if(baseWalls().some(([a,b2,c2,d2])=>x<a+c2&&x+w>a&&y<b2+d2&&y+h>b2))return false;return !RS().base.some((it,i)=>!skip.has(i)&&BITEM[it[0]]&&x<it[1]+IW(it)&&x+w>it[1]&&y<it[2]+IH(it)&&y+h>it[2])}
  function bedClip(L){const B=RS().base;if(!L.length)return null;const x0=Math.min(...L.map(i=>B[i][1])),y0=Math.min(...L.map(i=>B[i][2])),x1=Math.max(...L.map(i=>B[i][1]+IW(B[i]))),y1=Math.max(...L.map(i=>B[i][2]+IH(B[i])));
    return {it:L.map(i=>[B[i][0],B[i][1]-x0,B[i][2]-y0,B[i][3]|0]),w:x1-x0,h:y1-y0,v:L.reduce((a,i)=>a+BITEM[B[i][0]].p,0)}}
  function bedFits(cl,X,Y){return cl.it.every(([k,dx,dy,r])=>{const B=BITEM[k],w=r?B.h:B.w,h=r?B.w:B.h;return bedFreeS(X+dx,Y+dy,w,h,new Set)})&&!cl.it.some(([k,dx,dy,r],a)=>cl.it.some(([k2,ex,ey,r2],b)=>{if(b<=a)return false;const A=BITEM[k],C=BITEM[k2],w=r?A.h:A.w,h=r?A.w:A.h,w2=r2?C.h:C.w,h2=r2?C.w:C.h;return X+dx<X+ex+w2&&X+dx+w>X+ex&&Y+dy<Y+ey+h2&&Y+dy+h>Y+ey}))}
  function bedStamp(cl,X,Y,near){const s=RS(),d=RSd(),it=cl.it.filter(([k])=>BITEM[k]&&!BITEM[k].veh&&!(BED_ONE.includes(k)&&s.base.some(i=>i[0]===k))),skipped=cl.it.length-it.length,C={it,w:cl.w,h:cl.h};if(!it.length)return robMsg('NOTHING TO PLACE (ONE-OF-A-KIND ITEMS ARE SKIPPED)',1.4);
    const cost=it.reduce((a,[k])=>a+BITEM[k].p,0);if(d.cash<cost)return robMsg('NEEDS $'+cost.toLocaleString(),1.2);const [dU,oU]=unitsOf();if(it.some(([k])=>DEF_K.includes(k))&&dU>=1000||it.some(([k])=>!DEF_K.includes(k)&&!FREE_K.includes(k))&&oU>=100000)return robMsg('UNIT CAP REACHED',1.2);
    let spot=bedFits(C,X,Y)?[X,Y]:null;if(!spot&&near)for(let r0=1;r0<24&&!spot;r0++)for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const nx=X+dx*r0*(C.w+BEDG()),ny=Y+dy*r0*(C.h+BEDG());if(bedFits(C,nx,ny)){spot=[nx,ny];break}}
    if(!spot)return robMsg(near?'NO ROOM TO PASTE':'NOT THERE (SOMETHING IN THE WAY)',1);bedMark();d.cash-=cost;const n0=s.base.length;for(const [k,dx,dy,r] of it)s.base.push(r?[k,spot[0]+dx,spot[1]+dy,1]:[k,spot[0]+dx,spot[1]+dy]);
    robUI.msel=it.map((_,i)=>n0+i);robUI.sel=n0;save();robBaseRefresh();robUI.draw();robMsg('PLACED '+it.length+' ITEM'+(it.length>1?'S':'')+' · $'+cost.toLocaleString()+(skipped?' · SKIPPED '+skipped+' ONE-OF-A-KIND':''),1.4)}
  function bedDelSel(){const L=bedSel();if(!L.length)return;const s=RS(),d=RSd();bedMark();let back=0;L.sort((a,b)=>b-a).forEach(i=>{back+=BITEM[s.base[i][0]].p;s.base.splice(i,1)});d.cash+=back;robUI.sel=null;robUI.msel=[];save();robBaseRefresh();robUI.draw();robMsg('SOLD '+L.length+' FOR $'+back.toLocaleString(),1.2)}
  function bedMoveSel(dx,dy){const L=bedSel(),s=RS(),S=new Set(L);if(!L.length)return;if(!L.every(i=>bedFreeS(s.base[i][1]+dx,s.base[i][2]+dy,IW(s.base[i]),IH(s.base[i]),S)))return;bedMark();L.forEach(i=>{s.base[i][1]+=dx;s.base[i][2]+=dy});save();robBaseRefresh();robUI.draw()}
  function bedRotSel(){const L=bedSel(),s=RS();if(!L.length)return;bedMark();const S=new Set(L);for(const i of L){const it=s.base[i];it[3]=it[3]?0:1;if(!bedFreeS(it[1],it[2],IW(it),IH(it),S))it[3]=it[3]?0:1}save();robBaseRefresh();robUI.draw()}
  function bedBP(){try{return JSON.parse(localStorage.getItem('robBP')||'[]').filter(b=>b&&Array.isArray(b.it))}catch(e){return []}}
  function bedBPsave(L){try{localStorage.setItem('robBP',JSON.stringify(L.slice(0,12)))}catch(e){}}
  function bedCheck(){const s=RS(),B=s.base,W=BW(),H=BH(),out=[];
    B.forEach((a,i)=>{const A=BITEM[a[0]];if(!A)return;const w=IW(a),h=IH(a);if(a[1]<12||a[2]<12||a[1]+w>W-12||a[2]+h>H-12)out.push({i,t:A.n+' sticks out of the base'});else if(a[1]+w>W/2-80&&a[1]<W/2+80&&a[2]+h>H-100)out.push({i,t:A.n+' blocks the door'});
      if(A.solid)for(let j=i+1;j<B.length;j++){const b=B[j],C=BITEM[b[0]];if(C&&C.solid&&a[1]<b[1]+IW(b)&&a[1]+w>b[1]&&a[2]<b[2]+IH(b)&&a[2]+h>b[2]){out.push({i,t:A.n+' overlaps '+C.n});break}}});
    if(!B.some(i=>i[0]==='vault'))out.push({i:-1,t:'No vault yet: you can\'t cash in loot at home',tip:1});
    if(!B.some(i=>BITEM[i[0]]&&(BITEM[i[0]].def||DEF_K.includes(i[0]))))out.push({i:-1,t:'No defenses yet: raiders walk straight in',tip:1});
    return out}
  function bedOverlay(x){const s=RS(),B=s.base,S=new Set(bedSel());
    if(robUI.bcol)B.forEach(it=>{const A=BITEM[it[0]];if(!A||bedHid(it))return;x.strokeStyle=A.solid?'#ff2f2f':'#3cff9a';x.setLineDash(A.solid?[]:[2,2]);x.strokeRect(it[1]+.5,it[2]+.5,IW(it)-1,IH(it)-1);x.setLineDash([])});
    for(const p of bedCheck())if(p.i>=0&&B[p.i]){const it=B[p.i];x.strokeStyle='#ff2f2f';x.lineWidth=2;x.setLineDash([4,3]);x.strokeRect(it[1]-3,it[2]-3,IW(it)+6,IH(it)+6);x.setLineDash([]);x.lineWidth=1}
    if(S.size>1)S.forEach(i=>{const it=B[i];x.strokeStyle='#26f0e0';x.lineWidth=2;x.strokeRect(it[1]-3,it[2]-3,IW(it)+6,IH(it)+6);x.lineWidth=1});
    if(robUI.box){const [a,b,c2,d2]=robUI.box;x.fillStyle='rgba(38,240,224,.12)';x.fillRect(Math.min(a,c2),Math.min(b,d2),Math.abs(c2-a),Math.abs(d2-b));x.strokeStyle='#26f0e0';x.setLineDash([4,3]);x.strokeRect(Math.min(a,c2),Math.min(b,d2),Math.abs(c2-a),Math.abs(d2-b));x.setLineDash([])}
    const hv=robUI.hov;if(hv&&!robUI.drag&&!robUI.box){const [X,Y]=hv;
      if(robUI.stamp){const C=robUI.stamp,ok=bedFits(C,X,Y);x.globalAlpha=.55;for(const [k,dx,dy,r] of C.it){const A=BITEM[k];if(!A)continue;drawItem(x,k,X+dx,Y+dy,r?A.h:A.w,r?A.w:A.h)}x.globalAlpha=1;x.strokeStyle=ok?'#3cff9a':'#ff2f2f';x.lineWidth=2;x.strokeRect(X-2,Y-2,C.w+4,C.h+4);x.lineWidth=1}
      else if(!B.some(it=>BITEM[it[0]]&&!bedHid(it)&&X>=it[1]&&X<=it[1]+IW(it)&&Y>=it[2]&&Y<=it[2]+IH(it))){const A=BITEM[robUI.pick];if(A&&!A.veh){const ok=bedFreeS(X,Y,A.w,A.h,new Set);x.globalAlpha=.5;drawItem(x,robUI.pick,X,Y,A.w,A.h);x.globalAlpha=1;x.strokeStyle=ok?'#3cff9a':'#ff2f2f';x.lineWidth=2;x.strokeRect(X-1,Y-1,A.w+2,A.h+2);x.lineWidth=1;
        x.fillStyle=ok?'#3cff9a':'#ff5f5f';x.font='10px monospace';x.fillText(ok?A.n+' · $'+A.p.toLocaleString():'blocked',X,Y-4)}}}}
  function bedTools(){const sel=bedSel(),H=(robUI.hist||[]).length,F=(robUI.fut||[]).length,bp=bedBP(),chk=bedCheck(),warn=chk.filter(p=>!p.tip).length;
    return `<div class="rob-btools"><div class="row"><b>Edit</b><button data-bund="1" ${H?'':'disabled'}>↶ Undo</button><button data-bred="1" ${F?'':'disabled'}>↷ Redo</button><button data-bsall="1">Select all</button><button data-bcopy="1" ${sel.length?'':'disabled'}>Copy</button><button data-bpaste="1" ${robUI.gclip?'':'disabled'}>Paste</button><button data-brot="1" ${sel.length?'':'disabled'}>Rotate</button><button data-bdel="1" ${sel.length?'':'disabled'}>Sell selected</button>${robUI.stamp?'<button data-bstop="1">Stop stamping</button>':''}</div>
      <div class="row"><b>Snap</b>${[4,8,16,32].map(g=>`<button data-bsnap="${g}" class="${BEDG()===g?'on':''}">${g}px</button>`).join('')}<b>Show</b>${BCATS.map(([ck,cn])=>`<button data-blay="${ck}" class="${(robUI.hide||{})[ck]?'':'on'}">${cn.split(' ')[0]} ${cn.split(' ')[1]}</button>`).join('')}<button data-bcol="1" class="${robUI.bcol?'on':''}">Collision boxes</button></div>
      <div class="row"><small>${sel.length?sel.length+' selected · worth $'+sel.reduce((a,i)=>a+BITEM[RS().base[i][0]].p,0).toLocaleString():'Nothing selected'}</small></div>
      <div class="row"><b>📐 Blueprints</b><button data-bpsave="1" ${sel.length?'':'disabled'}>Save selection</button>${bp.map((b,i)=>`<button data-bpuse="${i}" class="${robUI.stamp&&robUI.stampN===i?'on':''}">${esc(b.n)} · ${b.it.length} · $${(b.v||0).toLocaleString()}</button><button data-bpdel="${i}" title="Delete blueprint">✕</button>`).join('')||'<small>Select items, then save them as a blueprint to stamp copies anywhere.</small>'}</div>
      <details class="rob-cat" ${robUI.chkOpen?'open':''} data-bchk="1"><summary>${warn?'⚠ Base check: '+warn+' problem'+(warn>1?'s':''):'✅ Base check: no problems'}${chk.length-warn?' · '+(chk.length-warn)+' tip'+(chk.length-warn>1?'s':''):''}</summary><div class="rob-pal">${chk.map(p=>p.i>=0?`<button data-bfix="${p.i}">⚠ ${esc(p.t)}</button>`:`<small>💡 ${esc(p.t)}</small>`).join('')||'<small>Everything fits.</small>'}</div></details>
      <div class="row"><input id="rob-bq" placeholder="🔎 Search items" value="${esc(robUI.q||'')}" autocomplete="off"><div id="rob-bqr" class="rob-pal">${bedSearch()}</div></div></div>`}
  function bedSearch(){const q=(robUI.q||'').trim().toLowerCase(),d=RSd();if(!q)return '';const L=Object.entries(BITEM).filter(([k,it])=>(!it.veh||d.veh.includes(it.veh))&&(it.n.toLowerCase().includes(q)||k.includes(q))).slice(0,30);
    return L.map(([k,it])=>`<button data-bi="${k}" class="${robUI.pick===k?'on':''}"><i style="background:${it.col}"></i>${it.n} · $${it.p.toLocaleString()}</button>`).join('')||'<small>No items match.</small>'}
  function bedPX(e){const cv=$('rob-bed');if(!cv)return null;const r=cv.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return null;const g=BEDG();return [Math.round((e.clientX-r.left)/r.width*BW()/g)*g,Math.round((e.clientY-r.top)/r.height*BH()/g)*g]}
  $('rob-ui').addEventListener('pointermove',e=>{if(!robUI.on||robUI.tab!=='base')return;const p=bedPX(e),D=robUI.drag;
    if(robUI.box&&p){robUI.box[2]=p[0];robUI.box[3]=p[1];robUI.bed();return}
    if(D&&D.grp&&p){const s=RS(),dx=p[0]-D.ix,dy=p[1]-D.iy,S=new Set(D.grp.map(g=>g[0]));if(D.grp.every(([i,x0,y0])=>s.base[i]&&bedFreeS(x0+dx,y0+dy,IW(s.base[i]),IH(s.base[i]),S))){D.grp.forEach(([i,x0,y0])=>{s.base[i][1]=x0+dx;s.base[i][2]=y0+dy});D.moved=1;robUI.bed()}return}
    if(!D){const was=robUI.hov;robUI.hov=p;if(p||was)robUI.bed()}});
  $('rob-ui').addEventListener('pointerleave',()=>{if(robUI.hov){robUI.hov=null;if(robUI.on&&robUI.tab==='base')robUI.bed()}});
  addEventListener('pointerup',()=>{const b=robUI.box;if(!b)return;robUI.box=null;const s=RS(),x0=Math.min(b[0],b[2]),x1=Math.max(b[0],b[2]),y0=Math.min(b[1],b[3]),y1=Math.max(b[1],b[3]),add=robUI.boxAdd?new Set(robUI.msel||[]):new Set;
    s.base.forEach((it,i)=>{if(BITEM[it[0]]&&!bedHid(it)&&it[1]<x1&&it[1]+IW(it)>x0&&it[2]<y1&&it[2]+IH(it)>y0)add.add(i)});robUI.msel=[...add];robUI.sel=robUI.msel.length?robUI.msel[0]:null;robUI.draw()});
  $('rob-ui').addEventListener('input',e=>{if(e.target.id!=='rob-bq')return;robUI.q=e.target.value;const r=$('rob-bqr');if(r)r.innerHTML=bedSearch()});
  $('rob-ui').addEventListener('toggle',e=>{if(e.target.dataset&&e.target.dataset.bchk)robUI.chkOpen=e.target.open},true);
  // editor buttons (runs before the main robUI click handler, which then redraws)
  $('rob-ui').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset,s=RS();
    if(D.bund)bedUndo();else if(D.bred)bedRedo();else if(D.bsall){robUI.msel=s.base.map((it,i)=>i).filter(i=>BITEM[s.base[i][0]]&&!bedHid(s.base[i]));robUI.sel=robUI.msel[0]==null?null:robUI.msel[0]}
    else if(D.bcopy){robUI.gclip=bedClip(bedSel());if(robUI.gclip)robMsg('COPIED '+robUI.gclip.it.length+' ITEM'+(robUI.gclip.it.length>1?'S':''),1)}
    else if(D.bpaste&&robUI.gclip){const L=bedSel(),B=s.base,x0=L.length?Math.max(...L.map(i=>B[i][1]+IW(B[i])))+BEDG():BW()/2,y0=L.length?Math.min(...L.map(i=>B[i][2])):BH()/2;bedStamp(robUI.gclip,x0,y0,1)}
    else if(D.brot)bedRotSel();else if(D.bdel)bedDelSel();else if(D.bstop){robUI.stamp=null;robUI.stampN=null}
    else if(D.bsnap)robUI.snap=+D.bsnap;else if(D.blay){robUI.hide=robUI.hide||{};robUI.hide[D.blay]=!robUI.hide[D.blay];robUI.msel=[];robUI.sel=null}else if(D.bcol)robUI.bcol=!robUI.bcol;
    else if(D.bpsave){const cl=bedClip(bedSel());if(!cl)return;const n=(prompt('Name this blueprint','Blueprint '+(bedBP().length+1))||'').trim().slice(0,20);if(!n)return;const L=bedBP();L.unshift(Object.assign({n},cl));bedBPsave(L);robMsg('📐 SAVED '+n.toUpperCase(),1.2)}
    else if(D.bpuse!=null){const bp=bedBP()[+D.bpuse];if(bp){robUI.stamp=bp;robUI.stampN=+D.bpuse;robMsg('📐 CLICK THE MAP TO STAMP '+bp.n.toUpperCase()+' · ESC TO STOP',2)}}
    else if(D.bpdel!=null){const L=bedBP();L.splice(+D.bpdel,1);bedBPsave(L);robUI.stamp=null;robUI.stampN=null}
    else if(D.bfix!=null){robUI.sel=+D.bfix;robUI.msel=[+D.bfix]}},true);
  document.addEventListener('keydown',e=>{if(!robUI.on||robUI.tab!=='base'||/INPUT|SELECT|TEXTAREA/.test((document.activeElement||{}).tagName))return;const k=e.key,K=k.toLowerCase(),cm=e.ctrlKey||e.metaKey,L=bedSel();let done=1;
    if(cm&&K==='z'&&!e.shiftKey)bedUndo();else if(cm&&(K==='y'||K==='z'&&e.shiftKey))bedRedo();
    else if(cm&&K==='a'){const s=RS();robUI.msel=s.base.map((it,i)=>i).filter(i=>BITEM[s.base[i][0]]&&!bedHid(s.base[i]));robUI.sel=robUI.msel[0]==null?null:robUI.msel[0];robUI.draw()}
    else if(cm&&K==='c'){if(!L.length)return;robUI.gclip=bedClip(L);robMsg('COPIED '+L.length+' ITEM'+(L.length>1?'S':''),1)}
    else if(cm&&K==='v'){if(!robUI.gclip)return;const hv=robUI.hov,B=RS().base;if(hv)bedStamp(robUI.gclip,hv[0],hv[1],1);else{const x0=L.length?Math.max(...L.map(i=>B[i][1]+IW(B[i])))+BEDG():BW()/2,y0=L.length?Math.min(...L.map(i=>B[i][2])):BH()/2;bedStamp(robUI.gclip,x0,y0,1)}}
    else if(cm&&K==='d'){if(!L.length)return;const cl=bedClip(L),B=RS().base;bedStamp(cl,Math.max(...L.map(i=>B[i][1]+IW(B[i])))+BEDG(),Math.min(...L.map(i=>B[i][2])),1)}
    else if(k==='Escape'&&(robUI.stamp||(robUI.msel||[]).length>1)){robUI.stamp=null;robUI.stampN=null;robUI.msel=[];window.__robEscUsed=1;robUI.draw()}
    else if(L.length>1&&(k==='Delete'||k==='Backspace'))bedDelSel();
    else if(L.length>1&&(K==='r'))bedRotSel();
    else if(L.length&&k.startsWith('Arrow')){const st=e.altKey?1:e.shiftKey?32:BEDG();bedMoveSel(k==='ArrowLeft'?-st:k==='ArrowRight'?st:0,k==='ArrowUp'?-st:k==='ArrowDown'?st:0)}
    else if(L.length===1&&(k==='Delete'||k==='Backspace'||K==='r'))bedMark(),done=0;
    else done=0;
    if(done){e.preventDefault();e.stopImmediatePropagation()}},true);
