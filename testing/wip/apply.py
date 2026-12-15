p='/home/claude/blinker/testing/index.html';s=open(p,encoding='utf8').read()
mod=open('/home/claude/p9/r25m.js',encoding='utf8').read()
def rep(a,b,n=1):
  global s;k=s.count(a);assert k==n,(k,a[:70]);s=s.replace(a,b)
rep("  function r25World(){",mod+"  function r25World(){")
# people
rep("    c.save();c.translate(x,y);c.scale(1.3*big,1.3*big);c.rotate(Math.round(a/(Math.PI/4))*(Math.PI/4)+(p.spin>0?p.spin*10:0));",
    "    if(r25Mdl(c))r25Man(c,p,x,y,a,big,{L,skin,hair,shirt,pants,zed,K,O,C});else{c.save();c.translate(x,y);c.scale(1.3*big,1.3*big);c.rotate(Math.round(a/(Math.PI/4))*(Math.PI/4)+(p.spin>0?p.spin*10:0));")
rep("    c.restore();\n    if(p.turbo>0","    c.restore()}\n    if(p.turbo>0")
rep("+p.name.slice(0,10),x,y-12*big)","+p.name.slice(0,10),x,y-(r25Mdl(c)?21:12)*big)")
rep("c.fillText('★'.repeat(p.id===myId?stars:p.stars),x,y-20)","c.fillText('★'.repeat(p.id===myId?stars:p.stars),x,y-(r25Mdl(c)?29:20))")
# vehicles
rep("    c.save();c.translate(cr.x,cr.y-mz);if(mz)c.scale(1+mz/240,1+mz/240);c.rotate(cr.a);const r=(X,Y,w,h,col)=>{c.fillStyle=col;c.fillRect(X,Y,w,h)};\n",
    "    let r25h=0;if(r25Mdl(c)&&!cart)r25h=r25Car(cr,d,K,mz);else{c.save();c.translate(cr.x,cr.y-mz);if(mz)c.scale(1+mz/240,1+mz/240);c.rotate(cr.a);const r=(X,Y,w,h,col)=>{c.fillStyle=col;c.fillRect(X,Y,w,h)};\n")
rep("r(13,-7,2,3,'#fff8c0');r(13,4,2,3,'#fff8c0');r(-15,-7,1,3,'#ff3030');r(-15,4,1,3,'#ff3030');c.restore()}\n    if(cr.hp<",
    "r(13,-7,2,3,'#fff8c0');r(13,4,2,3,'#fff8c0');r(-15,-7,1,3,'#ff3030');r(-15,4,1,3,'#ff3030');c.restore()}}\n    const r25u=Math.max(0,r25h-5);if(cr.hp<")
rep("c.fillStyle='#000a';c.fillRect(cr.x-14,cr.y-16,28,3);c.fillStyle='#ffb000';c.fillRect(cr.x-14,cr.y-16,","c.fillStyle='#000a';c.fillRect(cr.x-14,cr.y-16-r25u,28,3);c.fillStyle='#ffb000';c.fillRect(cr.x-14,cr.y-16-r25u,")
rep("c.fillText('E: GET IN',cr.x,cr.y-20)","c.fillText('E: GET IN',cr.x,cr.y-20-r25u)")
rep("c.save();c.translate(cr.x,cr.y);c.rotate(cr.a);c.fillStyle='#07050d';c.fillRect(-L,-W,L*2,W*2);c.restore()}","if(!R25.mdl){c.save();c.translate(cr.x,cr.y);c.rotate(cr.a);c.fillStyle='#07050d';c.fillRect(-L,-W,L*2,W*2);c.restore()}}")
rep("c.save();c.translate(0,cr.dead?0:-4);drawCarS(cr);c.restore()}","c.save();c.translate(0,cr.dead||R25.mdl?0:-4);drawCarS(cr);c.restore()}")
rep("r25Shade(p.x+4,p.y+8,6,2.5,.3);c.save();c.translate(0,-3);drawGuy(p);c.restore()}","r25Shade(p.x+4,p.y+8,6,2.5,.3);c.save();c.translate(0,R25.mdl?0:-3);drawGuy(p);c.restore()}")
# minimap toggle
rep("if(AR!=='w'&&M&&M.rob){areaMap(!!bigMap)}else if(bigMap){cityMap(true)}else if(AR==='w')cityMap(false)",
    "if(AR!=='w'&&M&&M.rob){if(bigMap||!R25.nomm)areaMap(!!bigMap)}else if(bigMap){cityMap(true)}else if(AR==='w'&&!R25.nomm)cityMap(false)")
rep("T('🏙',window.rob25&&rob25.on?'2.5D: ON':'2.5D: OFF',()=>{rob25.set(!rob25.on);gunSnd('click')})];",
    "T('🏙',window.rob25&&rob25.on?'2.5D: ON':'2.5D: OFF',()=>{rob25.set(!rob25.on);gunSnd('click')}),T('🧭',window.robMiniMap&&!robMiniMap.on?'MINIMAP: OFF':'MINIMAP: ON',()=>{robMiniMap.set(!robMiniMap.on);gunSnd('click')})];")
i=s.index('{"id":182,');j=s.index('"}',i)+2
entry=',{"id":183,"g":"rob","d":"2026-12-15","v":"1.0 early alpha","t":"🧍 People, guns and vehicles are real 2.5D models now. Players and NPCs are built in layers, so you see their shoes, legs, body, arms, head and hat from the side as well as from above, and they turn with the way they face. Guns are held at shoulder height with thickness under them. Cars have wheels, painted sides with head and tail lights, glass cabins with a sloped windscreen and a roof (spoilers, light bars and taxi signs sit on top). Tanks, mechs, bikes and helicopters stand up as solid models too. New in MENU.EXE: tap MINIMAP to hide or show the minimap (the big map still opens)."}'
assert s[j] in ',]';s=s[:j]+entry+s[j:]
open(p,'w',encoding='utf8').write(s);print('applied')
