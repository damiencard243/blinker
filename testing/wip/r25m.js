  /* ---- 2.5D models: people, guns and vehicles are built from stacked layers, so they have real sides and turn with their facing ---- */
  R25.mdl=true;R25.nomm=(()=>{try{return localStorage.getItem('robNoMM')==='1'}catch(e){return false}})();
  window.robMiniMap={get on(){return !R25.nomm},set(v){R25.nomm=!v;try{localStorage.setItem('robNoMM',v?'0':'1')}catch(e){}}};
  function r25Mdl(cx){return R25.mdl&&r25Act()&&cx===MAINC}
  // one layer of a model: lifted by z (screen px up), leaning with the camera like the buildings
  function r25Lay(cx,x,y,z,s,a,f){const H=z/R25.TILT,ox=(x-cam.x-VW/2)*H/R25.D,oy=(y-cam.y-VH/2)*H/R25.D-z;cx.save();cx.translate(x+ox,y+oy);cx.scale(s,s);cx.rotate(a);f();cx.restore()}
  function r25Man(c,p,x,y,a,big,o){const {L,skin,hair,shirt,pants,zed,K,O,C}=o,s=1.3*big,k=.5*s,A=Math.round(a/(Math.PI/16))*(Math.PI/16)+(p.spin>0?p.spin*10:0),
      r=(X,Y,w,h,col)=>{c.fillStyle=col;c.fillRect(X,Y,w,h)},D=r25Dk,hood=O.hat==='hood',hc=zed?'#3a5a2a':hood?O.hc:hair,lay=(z,f)=>r25Lay(c,x,y,z*k,s,A,f),shoe='#2a1a12',civ=robOn&&p.civil;
    // feet + legs (walk cycle swings them)
    for(let z=0;z<5;z++)lay(z,()=>{const fc=z<2?(z?shoe:'#140c08'):D(pants,.5+z*.1),l=z<2?L:L*.7;r(-3+l,-4,z<2?4:3,3,fc);r(-3-l,1,z<2?4:3,3,fc)});
    // jetpack / vapor tank on the back
    if(K.k==='rock')for(let z=4;z<10;z++)lay(z,()=>{r(-7,-3,3,6,z<9?D('#5a5a6a',.6+z*.04):'#9a9aaa');if(z===4){r(-8,-3,1,2,'#ff7a00');r(-8,1,1,2,'#ff7a00')}});
    if(K.k==='vape')for(let z=5;z<9;z++)lay(z,()=>r(-6,-2,2,4,z<8?'#7a5cb0':'#e0d0ff'));
    // hips + torso, darker low down so the sides read as sides
    lay(5,()=>{r(-3,-4,5,8,D(pants,.85));r(-3,-4,5,1,'#0006')});
    const body=K.k==='ham'?'#7a7a8a':shirt;
    for(let z=6;z<9;z++)lay(z,()=>{r(-3,-5,5,10,D(body,.6+.1*(z-6)));r(-2,-7,4,2,D(shirt,.55+.1*(z-6)));r(-2,5,4,2,D(shirt,.55+.1*(z-6)))});
    // a dark underside under the gun so it has thickness
    if(!C.melee&&!civ&&!p.v)lay(8,()=>{c.translate(3,1);drawGun((X,Y,w,h)=>{c.fillStyle='#07050c';c.fillRect(X,Y,w,h)},C,SKINS[0],0)});
    lay(9,()=>{r(-4,-7,7,14,'#000');r(-3,-6,5,12,body);r(-3,-6,5,1,'#ffffff45');r(-3,5,5,1,'#0003');r(1,-6,1,12,'#0003');r(-3,-1,5,1,'#0004');
      if(K.k==='trig'){r(-2,-5,3,10,'#3a4a3a');r(-2,-5,1,10,'#5a6a5a')}if(K.k==='shot'){for(let i=0;i<4;i++)r(-3+i,-5+i*3,1,1,'#ffb000')}
      if(K.k==='juice')r(-2,-5,3,10,'#ff9a3c');if(K.k==='blink')r(-3,3,2,2,'#ffd98a');if(K.k==='racer'){r(-3,-6,5,1,'#ff7a00');r(-3,5,5,1,'#ff7a00')}if(K.k==='viper'){for(let i=0;i<3;i++)r(-2,-5+i*4,3,1,'#1d8a4a')}
      if(K.k==='ham'){r(-2,-5,3,10,'#9a9aaa');r(-3,-1,5,1,'#5a5a6a')}
      const arm=y=>{r(-1,y-1,5,4,'#000');r(0,y,3,2,shirt);r(0,y,3,1,'#ffffff30')};arm(-7);arm(5);
      // hands + what they hold (same art as the flat view, now held at shoulder height)
      if(p.v){const kk=Math.min(1,(1.4-p.vT)/.35);r(3,-6,2,2,skin);r(4+(kk*2|0),-5,2,2,skin);if(robOn&&(p.id===myId?window.robJoint&&robJoint():p.joint)){r(5,-4,6,3,'#000');r(5,-3,5,1,'#f4efe0');r(5,-3,1,1,'#c9a26b');r(10,-3,1,1,(performance.now()/120|0)%2?'#ff5f00':'#ffb000')}else{r(5,-5,3,6,'#000');r(5,-4,3,4,'#ffd98a');r(5,-2,3,2,'#c98a12');r(5,-5,3,1,'#333')}}
      else if(!C.melee){r(3,-6,2,2,skin);r(4,-4,2,2,skin);r(5,-2,2,2,skin)}
      if(C.melee){const L0=LOOK[C.look]||{},sw=p.sw>0?(1-p.sw/.2)*(C.arc||1.4)-(C.arc||1.4)/2:-.9,dir=p.swd||1;r(3,-6,2,2,skin);c.save();c.rotate(sw*dir);drawMelee(r,L0.mel,K.col,skin);c.restore();if(L0.dual){c.save();c.scale(1,-1);c.rotate(-.9);drawMelee(r,L0.mel,K.col,skin);c.restore()}}
      else if(!p.v){r(3,5,2,2,skin);r(4,3,2,2,skin);if(!civ){c.save();c.translate(3,0);drawGun(r,C,!(p.skin|0)&&C.tc1?{n:'tier',c1:C.tc1,c2:C.tc2,spark:C.tier>=7}:SKINS[p.skin|0]||SKINS[0],C.k==='aim');c.restore()}r(5,0,2,2,skin)}});
    // neck + head: skin at the front, hair (or hood) at the back, face toward the facing
    lay(10,()=>r(-1,-2,3,4,D(skin,.65)));
    for(let z=11;z<14;z++)lay(z,()=>{const f=.62+.12*(z-11);r(-2,-3,5,6,O.hat==='mask'&&z>11?D(O.hc,f):D(skin,f));r(-2,-3,2,6,D(hc,f));r(-2,-3,5,1,D(hc,f));r(-2,2,5,1,D(hc,f));
      if(z===12&&!hood){r(2,-2,1,1,zed?'#ff2f2f':'#000');r(2,1,1,1,zed?'#ff2f2f':'#000')}if(z===11&&O.hat==='bandana')r(-2,-3,5,6,O.hc)});
    lay(14,()=>{r(-3,-4,7,8,'#000');r(-2,-3,5,6,skin);r(-2,-3,2,6,hc);r(0,-3,1,1,hc);r(0,2,1,1,hc);
      r(2,-2,1,1,zed?'#ff2f2f':'#000');r(2,1,1,1,zed?'#ff2f2f':'#000');r(3,-1,1,2,'#0002');r(-1,-3,3,1,'#ffffff35');
      if(zed){r(0,0,1,2,'#5a2a2a');r(1,2,2,1,'#3a5a2a')}
      if(K.k==='snip'){r(-3,-4,4,8,'#000');r(-2,-3,3,6,'#1a3a3a');r(2,-2,1,1,'#9ef6ff');r(2,1,1,1,'#9ef6ff')}if(K.k==='smg'||K.k==='sword'){r(-1,-3,1,6,K.col);if(K.k==='sword'){r(-5,-1,3,2,hair);r(-6,0,1,1,hair)}}if(K.k==='glitch')r(2,-2,1,4,'#00e5ff');
      if(K.k==='ham'){r(-3,-4,5,8,'#000');r(-2,-3,4,6,'#7a7a8a');r(-2,-3,4,1,'#b0b0c0')}if(K.k==='racer'){r(-3,-4,6,8,'#000');r(-2,-3,5,6,'#ff7a00');r(-2,-1,5,1,'#fff');r(2,-2,1,4,'#111')}});
    // hats sit on top of the head; tall ones get their own layers
    const hat=O.hat;if(hat&&hat!=='halo'&&hat!=='bandana'){const tall=hat==='cowboy'||hat==='sheriff'||hat==='chef'||hat==='party'||hat==='santa'||hat==='crown'||hat==='horns'?2:1;
      for(let z=15;z<15+tall;z++)lay(z,()=>{
        if(hat==='cap'){r(-2,-3,3,6,O.hc);r(1,-3,3,6,O.hc);r(1,-3,3,1,'#ffffff40')}else if(hat==='beanie'){r(-2,-3,4,6,O.hc);r(-3,-1,1,2,'#fff')}else if(hat==='police'){r(-2,-3,3,6,O.hc);r(1,-3,2,6,'#111');r(-1,-1,1,2,'#ffe259')}
        else if(hat==='hood'){r(-4,-4,5,8,'#000');r(-3,-3,4,6,O.hc)}else if(hat==='crown'){if(z>15){r(-2,-3,1,1,O.hc);r(0,-3,1,1,O.hc);r(2,-3,1,1,O.hc)}else r(-2,-3,5,6,O.hc)}
        else if(hat==='horns'){r(-1,-5+(z-15),2,2,O.hc);r(-1,3-(z-15),2,2,O.hc)}else if(hat==='mask'){r(-2,-3,5,6,O.hc);r(2,-2,1,1,'#fff');r(2,1,1,1,'#fff')}else if(hat==='clown'){r(-3,-4,2,8,O.hc);r(3,-1,2,2,'#ff2f2f')}
        else if(hat==='cowboy'||hat==='sheriff'){const cc=hat==='cowboy'?O.hc:'#6b3d1f';if(z===15){r(-5,-6,9,12,'#000');r(-4,-5,7,10,cc)}else{r(-3,-3,5,6,D(cc,.85));if(hat==='sheriff')r(0,-1,2,2,O.hc)}}
        else if(hat==='chef'){r(-4,-3,4,6,z>15?'#fff':O.hc);r(-5,-2,1,4,O.hc)}else if(hat==='santa'||hat==='party'){r(-3+(z-15),-1,3,2,hat==='santa'?'#e02020':O.hc);r(-4+(z-15)*2,0,1,1,hat==='santa'?'#fff':'#ff2fa0')}
        else if(hat==='swat'){r(-3,-4,6,8,O.hc);r(2,-2,2,4,'#26f0e0')}});}
    if(hat==='halo')lay(19,()=>{c.strokeStyle=O.hc;c.lineWidth=1;c.beginPath();c.ellipse(0,0,4,5,0,0,6.283);c.stroke()});
    if(K.owner)lay(16,()=>{r(-3,-4,1,1,'#ffe259');r(-1,-4,1,1,'#ffe259');r(1,-4,1,1,'#ffe259');r(-3,-3,5,1,'#ffe259')});
    if(p.cls===JI)lay(9,()=>{r(-5,-9,10,2,'#ff5f00');r(-5,7,10,2,'#ff5f00')})}
  // vehicles: a part model (wheels, body, glass cabin, roof) for cars; other vehicles are their art stacked into a solid
  function r25CarSpec(cr,d,K){const t=cr.t,V=VEH[t]||{},sk=robOn&&cr.skin,col=sk&&sk[0]==='#'?sk:d?d.col:'#8a8a9a';
    if(!t)return {L:14,W:8,b:K.b||(d?d.col:'#8a8a9a'),st:K.st,siren:K.siren,fl:K.fl,taxi:K.b==='#ffd400',cab:[-10,3]};
    if(sk&&sk[0]!=='#')return null;
    if(['car','sport','van','police','swat'].includes(t)){const L=t==='van'||t==='swat'?17:15,b=t==='police'?'#f4f4f4':t==='swat'?'#1a1a2a':t==='sport'?'#ff2f2f':t==='van'?'#c8c8d0':col;
      return {L:L-1,W:8,b:sk?col:b,st:t==='police'||t==='swat'?'#2a4aaa':t==='sport'?'#fff':0,st2:t==='sport',siren:t==='police'||t==='swat',box:t==='van'||t==='swat',low:t==='sport',cab:t==='van'||t==='swat'?[-L+3,L-7]:[-L+5,L-7]}}
    const G0=V.g;if(!G0||['bike','jet','hover','apc'].includes(G0.k))return null;const G=Object.assign({},G0,sk?{b:col}:{}),L=G.L-1,W=G.W-1;
    return {L,W,b:G.b,st:G.st,st2:G.st2,roof:G.roof,wing:G.wing,win:G.win,siren:G.siren,box:!!G.win||t==='ice',kart:G.k==='kart',golf:t==='golf',mon:G.k==='monster',low:!!G.wing,cab:G.win||t==='ice'?[-L+2,L-6]:t==='limo'?[-L+4,L-8]:[-L+4,L-7]}}
  function r25CarModel(cr,S,mz){const c0=c,x=cr.x,y=cr.y-mz,a=cr.a,{L,W,b}=S,lay=(z,f)=>r25Lay(c0,x,y,z,1,a,f),r=(X,Y,w,h,col)=>{c0.fillStyle=col;c0.fillRect(X,Y,w,h)},D=r25Dk,
      lift=S.mon?4:0,tw=S.mon?5:6,wx=L-(S.mon?8:6),wy=W+(S.mon?2:0),bt=lift+4,wt=S.mon?7:3,glass='#1c2a44',sir=(performance.now()/150|0)%2;
    // wheels (and big tyres for the monster truck)
    for(let z=0;z<wt;z++)lay(z,()=>{const wc=z===wt-1?'#2e2e38':'#101014';for(const sx of [-1,1])for(const sy of [-1,1])r(sx*wx-tw/2,sy>0?wy-2:-wy-1,tw,3+(S.mon?2:0),wc)});
    // body: low slices dark, top slice carries the paint details
    for(let z=lift+1;z<bt;z++)lay(z,()=>{r(-L-1,-W-1,L*2+2,W*2+2,D(b,.42+.1*(z-lift)));r(L-1,-W+1,2,3,'#fff8c0');r(L-1,W-4,2,3,'#fff8c0');r(-L-1,-W+1,1,3,'#ff3030');r(-L-1,W-4,1,3,'#ff3030')});
    lay(bt,()=>{r(-L-1,-W-1,L*2+2,W*2+2,'#000');r(-L,-W,L*2,W*2,b);r(-L,-W,L*2,2,'#ffffff35');r(-L,W-2,L*2,2,'#0003');
      if(S.st){r(-L,S.st2?-2:-1,L*2,S.st2?1:2,S.st);if(S.st2)r(-L,1,L*2,1,S.st)}if(S.fl){r(-L,-W,8,W*2,'#ff5f00');r(-L+6,-W+2,5,W*2-4,'#ffb000');r(-L+10,-3,3,6,'#ffe259')}
      r(L-2,-W+1,2,3,'#fff8c0');r(L-2,W-4,2,3,'#fff8c0');r(-L,-W+1,1,3,'#ff3030');r(-L,W-4,1,3,'#ff3030')});
    if(S.wing){for(let z=bt+1;z<bt+3;z++)lay(z,()=>{r(-L,-W+1,2,1,'#111');r(-L,W-2,2,1,'#111')});lay(bt+3,()=>{r(-L-2,-W,3,W*2,'#111');r(-L-2,-W,3,1,'#ffffff30')})}
    if(S.kart){lay(bt+1,()=>{r(-4,-3,6,6,'#222');r(-4,-3,2,6,'#3a3a44')});lay(bt+2,()=>r(-5,-3,2,6,'#111'));return bt+3}
    if(S.golf){for(let z=bt+1;z<bt+5;z++)lay(z,()=>{for(const [px,py] of [[-L+2,-W+1],[L-4,-W+1],[-L+2,W-2],[L-4,W-2]])r(px,py,1,1,'#ddd')});lay(bt+5,()=>{r(-L+1,-W,L*2-3,W*2,'#000');r(-L+2,-W+1,L*2-5,W*2-2,S.roof||'#3cff9a');r(-L+2,-W+1,L*2-5,1,'#ffffff50')});return bt+6}
    // glass cabin that narrows toward the roof (sloped windscreen), then the roof
    const [c0x,c1x]=S.cab,ch=S.box?4:S.low?1:2;
    for(let i=0;i<ch;i++){const z=bt+1+i,sh=S.box?0:i;lay(z,()=>{const x0=c0x+sh,x1=c1x-sh*2;r(x0,-W+1,x1-x0,W*2-2,glass);r(x1-2,-W+2,2,W*2-4,'#9ef6ff');r(x0,-W+1,x1-x0,1,'#3a5a8a');
      if(S.box||S.win)for(let k0=x0+2;k0<x1-3;k0+=6){r(k0,-W+1,1,1,D(b,.7));r(k0,W-2,1,1,D(b,.7))}else{r(x0+((x1-x0)/2|0),-W+1,1,W*2-2,D(b,.55))}})}
    const rz=bt+1+ch;lay(rz,()=>{const sh=S.box?0:ch,x0=c0x+sh,x1=c1x-sh*2,rc=S.roof||b;r(x0-1,-W,x1-x0+2,W*2,'#000');r(x0,-W+1,x1-x0,W*2-2,rc);r(x0,-W+1,x1-x0,1,'#ffffff40');
      if(S.taxi){r(-2,-3,5,6,'#111');r(-1,-2,3,4,'#ffe259')}if(S.siren){r(-2,-4,3,3,sir?'#ff2f2f':'#2f5fff');r(-2,1,3,3,sir?'#2f5fff':'#ff2f2f')}});
    if(S.siren){c0.save();c0.globalCompositeOperation='lighter';c0.fillStyle=sir?'rgba(255,47,47,.18)':'rgba(47,95,255,.18)';c0.beginPath();c0.arc(x,y-rz-2,14,0,6.283);c0.fill();c0.restore()}
    return rz+1}
  // any other vehicle: draw its art once into a scratch canvas, then stack copies into a solid with darker lower layers
  const R25V={cv:null,dk:null};
  function r25Scratch(){if(!R25V.cv){const mk=()=>{const q=(window.__mkCanvas||(()=>document.createElement('canvas')))();q.width=q.height=112;return q};R25V.cv=mk();R25V.dk=mk()}return R25V}
  function r25CarStack(cr,col,mz){const V=VEH[cr.t]||{},S=r25Scratch(),q=S.cv.getContext('2d'),qd=S.dk.getContext('2d'),air=cr.t==='heli'||cr.t==='pheli'||(V.g&&V.g.k==='jet'),
      H=V.mech?8:cr.t==='tank'?6:V.small||V.g&&V.g.k==='bike'?3:air?4:5,base=air&&!cr.dead?12:0,sc=V.mech&&mz?1+mz/240:1;
    q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,112,112);q.translate(56,56);window.__vsk=robOn&&cr.skin||null;vehSprite(q,cr.t,0,col);window.__vsk=null;
    qd.setTransform(1,0,0,1,0,0);qd.globalCompositeOperation='source-over';qd.clearRect(0,0,112,112);qd.drawImage(S.cv,0,0);qd.globalCompositeOperation='source-atop';qd.fillStyle='rgba(8,4,20,.55)';qd.fillRect(0,0,112,112);qd.globalCompositeOperation='source-over';
    for(let z=0;z<H;z++)r25Lay(c,cr.x,cr.y-mz,base+z,sc,cr.a,()=>c.drawImage(z===H-1?S.cv:S.dk,-56,-56));return base+H}
  function r25Car(cr,d,K,mz){const S=r25CarSpec(cr,d,K);return S?r25CarModel(cr,S,mz):r25CarStack(cr,robOn&&cr.skin&&cr.skin[0]==='#'?cr.skin:d?d.col:'#8a8a9a',mz)}
