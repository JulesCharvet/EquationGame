//#LOGIC
const XMAX=16,YMAX=5,DX=0.02,SHIP_R=0.12,HINT_COST=12;
function gate(xg,c,h,w=.6){return [{k:"r",x:xg-w/2,y:-YMAX,w,h:(c-h)+YMAX},{k:"r",x:xg-w/2,y:c+h,w,h:YMAX-(c+h)}];}
const LEVELS=[
 {name:"Premier tir",start:{type:"free"},T:{x:14,y:2.5,r:.7},sol:"x/5",
  obs:[{k:"c",x:8,y:-.5,r:1.5}],
  hints:["Une droite suffit.","Passe au-dessus du cercle : la droite monte.","Elle part de l'origine : y = a·x, avec a entre 0,15 et 0,25."]},
 {name:"Sous le mur",start:{type:"free"},T:{x:14,y:-3,r:.7},sol:"-x/5",
  obs:[{k:"r",x:6,y:-.5,w:1.5,h:5.5}],
  hints:["Passe sous le mur, pas dessus.","La droite descend : pente négative.","Elle part de l'origine : y = a·x, avec a proche de −0,2."]},
 {name:"Slalom",start:{type:"free"},T:{x:14,y:1.5,r:.7},sol:"3sin(x/5)",
  obs:[{k:"c",x:5,y:1,r:1.2},{k:"c",x:10,y:-1,r:1.2}],
  hints:["Contourne un cercle par le haut, l'autre par le bas.","Une courbe qui ondule : sin ou cos.","Forme y = a·sin(x/b), avec a entre 2 et 4 et b autour de 5."]},
 {name:"Départ imposé",start:{type:"pt",y:3,tol:.3},T:{x:14,y:-3,r:.7},sol:"3-3x/7",
  obs:[{k:"c",x:6,y:2.2,r:1.2},{k:"p",p:[[9,-5],[11,-5],[10,-2.5]]}],
  hints:["Le départ est imposé : y(0) vaut environ 3.","Une droite avec 3 comme ordonnée à l'origine peut suffire.","Forme y = 3 + a·x, avec une pente a proche de −0,4."]},
 {name:"Sous le plafond",start:{type:"range",lo:-4,hi:-2},T:{x:14,y:2.6,r:.7},sol:"x^2/35-3",
  obs:[{k:"r",x:3,y:-1.2,w:3,h:6.2},{k:"r",x:8,y:-5,w:3,h:3.2}],
  hints:["Reste bas sous le plafond, puis passe au-dessus du bloc du bas.","Une parabole qui s'ouvre vers le haut.","Forme y = x²/k − 3, avec k entre 30 et 40."]},
 {name:"Par-dessus",start:{type:"pt",y:0,tol:.25},T:{x:14,y:0,r:.7},sol:"x(14-x)/14",
  obs:[{k:"c",x:5,y:0,r:1.4},{k:"c",x:10,y:0,r:1.4},{k:"r",x:6,y:4.3,w:2,h:.7}],
  hints:["Saute par-dessus les deux cercles, puis redescends.","Un arc : parabole retournée ou demi-onde.","Forme y = x(14−x)/k, avec k proche de 14."]},
 {name:"Chute libre",start:{type:"range",lo:1,hi:2},T:{x:14,y:-3,r:.7},sol:"2-x^2/40",
  obs:[{k:"r",x:5,y:-5,w:1.5,h:5.5},{k:"r",x:10,y:.4,w:1.5,h:4.6}],
  hints:["Reste haut avant le premier mur, puis descends sous le second.","Une parabole retournée.","Forme y = 2 − x²/k, avec k entre 30 et 50."]},
 {name:"Montagnes russes",start:{type:"pt",y:-3,tol:.2},T:{x:14,y:-2.3,r:.7},sol:"-3cos(x/2.5)",
  obs:[{k:"p",p:[[5,-5],[7,-5],[6,-2]]},{k:"c",x:4,y:2.5,r:1.2},{k:"c",x:9.5,y:0,r:1.5},{k:"p",p:[[11,-5],[13,-5],[12,-2]]}],
  hints:["Départ imposé en y = −3. Il faut monter haut puis redescendre.","Une onde qui commence en bas : un cosinus.","Forme y = −3·cos(x/b), avec b entre 2 et 3."]},
 {name:"Le tunnel",start:{type:"free"},T:{x:14,y:-3,r:.7},sol:"2.5cos(x/4)",
  obs:[{k:"r",x:3,y:-5,w:1,h:5},{k:"r",x:7,y:0,w:1,h:5}],
  hints:["Au-dessus du bloc du bas à gauche, sous le bloc du haut à droite.","Une onde qui commence en haut : un cosinus.","Forme y = a·cos(x/b), avec a entre 2 et 3 et b entre 3 et 4."]},
 {name:"Trois portes",start:{type:"pt",y:2,tol:.3},T:{x:15,y:1.4,r:.7},sol:"2cos(x/1.25)",
  obs:[...gate(4,-2,1.4),...gate(8,2,1.4),...gate(12,-2,1.4)],
  hints:["Les portes sont basse, haute, basse : alterne.","Une onde de période 8, qui commence en haut : un cosinus.","Forme y = 2·cos(x/b), avec b proche de 1,25."]},
 {name:"Le canyon",start:{type:"range",lo:3,hi:4.5},T:{x:14.5,y:-3.5,r:.7},sol:"3cos(x/5)",
  obs:[{k:"p",p:[[3,5],[9,5],[6,1.8]]},{k:"p",p:[[7,-5],[13,-5],[10,-1.5]]}],
  hints:["Reste sous la pointe du triangle du haut, puis au-dessus de celle du bas.","Une demi-onde lente qui commence en haut.","Forme y = 3·cos(x/b), avec b autour de 5."]},
 {name:"Slalom serré",start:{type:"free"},T:{x:14.5,y:2.5,r:.7},sol:"3sin(x/0.8+1)",
  obs:[{k:"r",x:2,y:3.6,w:12,h:1.4},{k:"r",x:2,y:-5,w:12,h:1.4},{k:"c",x:3,y:1.6,r:1.3},{k:"c",x:5.5,y:-1.6,r:1.3},{k:"c",x:8,y:1.6,r:1.3},{k:"c",x:10.5,y:-1.6,r:1.3},{k:"c",x:13,y:1.6,r:1.3}],
  hints:["Un couloir étroit : il faut onduler entre les cercles, un haut, un bas.","Une onde rapide, de période 5 environ, avec un décalage de phase.","Forme y = a·sin(x/0,8 + p), avec a entre 2,5 et 3 et p autour de 1."]},
 {name:"Décollage",start:{type:"pt",y:-4,tol:.2},T:{x:12.5,y:4.2,r:.7},sol:"x^2/19-4",
  obs:[{k:"r",x:2,y:-2.5,w:3,h:7.5},{k:"r",x:9,y:-5,w:1,h:5},{k:"c",x:6.5,y:-.2,r:1.1}],
  hints:["Départ imposé en y = −4. Reste bas sous le bloc de gauche.","Une parabole qui s'ouvre vers le haut, qui part du bas.","Forme y = x²/k − 4, avec k proche de 19."]},
 {name:"Maître pilote",start:{type:"pt",y:2.1,tol:.2},T:{x:14.5,y:2.8,r:.6},sol:"3.2sin(x/1.9+0.7)",
  obs:[...gate(2.5,2.9,1.1),...gate(6,-2.1,1.1),...gate(9.5,-1.8,1.1),...gate(13,3.05,1.1)],
  hints:["Quatre portes : haut, bas, bas, haut.","Une onde avec un décalage de phase pour partir à y ≈ 2.","Forme y = a·sin(x/b + p), avec a autour de 3, b autour de 2 et p autour de 0,7."]}
];
// --- analyseur d'expression sûr (aucun eval)
const FUNCS={sin:Math.sin,cos:Math.cos,tan:Math.tan,abs:Math.abs,sqrt:Math.sqrt,exp:Math.exp,ln:Math.log,log:Math.log10,atan:Math.atan};
function tokenize(s){
  s=s.toLowerCase().replace(/\s+/g,"").replace(/^y=/,"").replace(/\*\*/g,"^").replace(/(\d),(\d)/g,"$1.$2").replace(/[−–]/g,"-").replace(/[×·]/g,"*").replace(/π/g,"pi");
  if(!s)throw new Error("Écris une équation.");
  const t=[],re=/(\d+\.?\d*|\.\d+)|([a-z]+)|([-+*\/^()])|(.)/g;let m;
  while((m=re.exec(s))){
    if(m[1]!==undefined)t.push({t:"n",v:parseFloat(m[1])});
    else if(m[2]){const id=m[2];
      if(id==="x"||id==="pi"||id==="e"||FUNCS[id])t.push({t:"i",v:id});
      else throw new Error("Mot inconnu : « "+id+" ».");}
    else if(m[3])t.push({t:"o",v:m[3]});
    else throw new Error("Caractère non accepté : « "+m[4]+" ».");
  }
  return t;
}
function parse(src){
  const tk=tokenize(src);let p=0;
  const peek=()=>tk[p],next=()=>tk[p++];
  const isOp=(v)=>peek()&&peek().t==="o"&&peek().v===v;
  function expr(){let a=term();
    while(isOp("+")||isOp("-")){const op=next().v;a={t:"b",op,a,b:term()};}return a;}
  function startsAtom(){const k=peek();return k&&(k.t==="n"||k.t==="i"||(k.t==="o"&&k.v==="("));}
  function term(){let a=unary();
    for(;;){
      if(isOp("*")||isOp("/")){const op=next().v;a={t:"b",op,a,b:unary()};}
      else if(startsAtom()){a={t:"b",op:"*",a,b:power()};}
      else break;}
    return a;}
  function unary(){
    if(isOp("-")){next();return{t:"neg",a:unary()};}
    if(isOp("+")){next();return unary();}
    return power();}
  function power(){const a=atom();
    if(isOp("^")){next();return{t:"b",op:"^",a,b:unary()};}return a;}
  function atom(){
    const k=next();
    if(!k)throw new Error("L'équation est incomplète.");
    if(k.t==="n")return{t:"n",v:k.v};
    if(k.t==="i"){
      if(k.v==="x")return{t:"x"};
      if(k.v==="pi")return{t:"n",v:Math.PI};
      if(k.v==="e")return{t:"n",v:Math.E};
      return{t:"f",f:k.v,a:isOp("(")?paren():power()};}
    if(k.t==="o"&&k.v==="("){p--;return paren();}
    throw new Error("Symbole inattendu : « "+k.v+" ».");}
  function paren(){
    if(!isOp("("))throw new Error("Parenthèse attendue.");next();
    const a=expr();if(!isOp(")"))throw new Error("Parenthèse fermante manquante.");next();return a;}
  const ast=expr();
  if(p<tk.length)throw new Error("Symbole inattendu : « "+tk[p].v+" ».");
  return ast;
}
function count(n){return n.t==="b"?1+count(n.a)+count(n.b):(n.t==="neg"||n.t==="f")?1+count(n.a):1;}
function evalAst(n,x){
  switch(n.t){
    case"n":return n.v;case"x":return x;
    case"neg":return-evalAst(n.a,x);
    case"f":return FUNCS[n.f](evalAst(n.a,x));
    default:{const a=evalAst(n.a,x),b=evalAst(n.b,x);
      return n.op==="+"?a+b:n.op==="-"?a-b:n.op==="*"?a*b:n.op==="/"?a/b:Math.pow(a,b);}}
}
function compile(src){const ast=parse(src);return{fn:(x)=>evalAst(ast,x),nodes:count(ast)};}
// --- géométrie et simulation
function dSeg(px,py,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;let t=l?((px-a[0])*dx+(py-a[1])*dy)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-a[0]-t*dx,py-a[1]-t*dy);}
function inPoly(px,py,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){
  if((P[i][1]>py)!==(P[j][1]>py)&&px<(P[j][0]-P[i][0])*(py-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;}return c;}
function hits(o,x,y,r){
  if(o.k==="c")return Math.hypot(x-o.x,y-o.y)<o.r+r;
  if(o.k==="r")return x>o.x-r&&x<o.x+o.w+r&&y>o.y-r&&y<o.y+o.h+r;
  if(inPoly(x,y,o.p))return true;
  for(let i=0;i<o.p.length;i++)if(dSeg(x,y,o.p[i],o.p[(i+1)%o.p.length])<r)return true;
  return false;}
function startOk(L,y){const s=L.start;
  if(s.type==="pt")return Math.abs(y-s.y)<=s.tol;
  if(s.type==="range")return y>=s.lo&&y<=s.hi;return Math.abs(y)<=YMAX;}
function simulate(L,fn){
  const pts=[];let outcome="miss";
  for(let i=0;i<=XMAX/DX;i++){
    const x=i*DX,y=fn(x);
    if(!isFinite(y))break;
    if(Math.abs(y)>YMAX+4)break;
    pts.push({x,y});
    if(Math.hypot(x-L.T.x,y-L.T.y)<L.T.r){outcome="win";break;}
    if(L.obs.some(o=>hits(o,x,y,SHIP_R))){outcome="crash";break;}
  }
  return{pts,outcome};}
function score(nodes,hints,ref){
  const simp=Math.max(40,Math.min(100,100-6*(nodes-ref)));
  const total=Math.max(0,simp-HINT_COST*hints);
  return{simp,total,stars:total>=80?3:total>=55?2:1};}
// --- générateur de niveaux aléatoires (courbe de référence d'abord, obstacles ensuite)
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const DIFF={facile:{lbl:"Facile",n:[2,3],m:.9,tr:.8},moyen:{lbl:"Moyen",n:[3,5],m:.55,tr:.65},difficile:{lbl:"Difficile",n:[5,7],m:.3,tr:.55}};
const fmt=(v)=>String(+v.toFixed(2)),sg=(v)=>(v<0?"":"+")+fmt(v);
function genLevel(diff,rng=Math.random){
  const D=DIFF[diff],R=(a,b)=>a+rng()*(b-a),Ri=(a,b)=>Math.floor(R(a,b+1)),rnd=(a,b,s)=>Math.round(R(a,b)/s)*s;
  const rg=(v,d)=>`entre ${fmt(v-d)} et ${fmt(v+d)}`;
  for(let att=0;att<500;att++){
    const sgn=rng()<.5?-1:1;let sol,hints;
    const para=()=>{const k=Ri(2,8)*5,c=rnd(-2.5,2.5,.5),up=rng()<.5;
      sol=up?`x^2/${k}${c?sg(c):""}`:`${fmt(c)}-x^2/${k}`;
      hints=["La trajectoire attendue est une parabole.","Pense à y = x²/k + c, ou y = c − x²/k : k règle la courbure, c le départ.",`Cherche k ${rg(k,5)} et c ${rg(c,.5)}.`];};
    const wave=(ph)=>{const a=sgn*rnd(2,3.5,.5),b=ph?rnd(.8,2.2,.1):rnd(2,5,.5),p=ph?(rng()<.5?-1:1)*rnd(.25,2.5,.25):0,f=ph||rng()<.5?"sin":"cos";
      sol=`${fmt(a)}${f}(x/${fmt(b)}${p?sg(p):""})`;
      hints=["La trajectoire attendue est une onde.",ph?"Pense à y = a·sin(x/b + p) : a donne la hauteur, b l'étirement, p le décalage.":"Pense à y = a·sin(x/b) ou a·cos(x/b) : a donne la hauteur, b l'étirement.",`Cherche a de valeur absolue ${rg(Math.abs(a),.5)}, b ${rg(b,.4)}${p?` et p ${rg(p,.5)}`:""}.`];};
    if(diff==="facile"){
      if(rng()<.55){const a=sgn*rnd(.1,.4,.05),b=rnd(-2,2,.5);sol=`${fmt(a)}x${b?sg(b):""}`;
        hints=["La trajectoire attendue est une droite.","Pense à y = a·x + b : a donne la pente, b le départ.",`Cherche a ${rg(a,.1)} et b ${rg(b,.5)}.`];}
      else para();
    }else if(diff==="moyen"){if(rng()<.4)para();else wave(false);}
    else wave(true);
    const fn=compile(sol).fn,tx=rnd(13,15,.5),ty=fn(tx);
    let ok=isFinite(ty);for(let x=0;ok&&x<=tx;x+=.25){const y=fn(x);if(!isFinite(y)||Math.abs(y)>4.2)ok=false;}
    if(!ok)continue;
    const y0=fn(0);let start;
    if(diff==="facile")start={type:"free"};
    else if(diff==="moyen")start={type:"range",lo:Math.floor((y0-.6)*2)/2,hi:Math.ceil((y0+.6)*2)/2};
    else start={type:"pt",y:+y0.toFixed(1),tol:.2};
    const obs=[],xs=[],n=Ri(D.n[0],D.n[1]);
    for(let t=0;t<60&&obs.length<n;t++){
      const x0=R(2.2,tx-1.8);if(xs.some(q=>Math.abs(q-x0)<1.7))continue;
      const s=rng()<.5?-1:1,m=D.m,kinds=diff==="facile"?["c","r"]:["c","r","p"],k=kinds[Ri(0,kinds.length-1)];
      const lo=(w)=>{let a=1e9,b=-1e9;for(let u=-w;u<=w;u+=w/4){const y=fn(x0+u);a=Math.min(a,y);b=Math.max(b,y);}return[a,b];};
      let o;
      if(k==="c"){const r=R(.8,1.5),c=fn(x0);o={k:"c",x:+x0.toFixed(2),y:+(c+s*(r+m+R(0,.3))).toFixed(2),r:+r.toFixed(2)};}
      else if(k==="r"){const w=R(.7,1.4),[a,b]=lo(w/2),e=s>0?b+m:a-m;
        o=s>0?{k:"r",x:+(x0-w/2).toFixed(2),y:+e.toFixed(2),w:+w.toFixed(2),h:+(YMAX-e).toFixed(2)}:{k:"r",x:+(x0-w/2).toFixed(2),y:-YMAX,w:+w.toFixed(2),h:+(e+YMAX).toFixed(2)};
        if(o.h<.4)continue;}
      else{const bw=R(1,1.8),[a,b]=lo(bw/2),e=s>0?b+m:a-m,yb=Math.max(-YMAX,Math.min(YMAX,e+s*R(1.8,3)));
        if(Math.abs(yb-e)<1)continue;o={k:"p",p:[[+(x0-bw).toFixed(2),+yb.toFixed(2)],[+(x0+bw).toFixed(2),+yb.toFixed(2)],[+x0.toFixed(2),+e.toFixed(2)]]};}
      const L2={start,T:{x:tx,y:ty,r:D.tr},obs:[...obs,o]};
      if(simulate(L2,fn).outcome!=="win")continue;
      obs.push(o);xs.push(x0);
    }
    if(obs.length<D.n[0])continue;
    const L={start,T:{x:tx,y:+ty.toFixed(2),r:D.tr},obs,sol,hints,endless:true};
    if(simulate(L,fn).outcome!=="win")continue;
    if(diff!=="facile"){const sl=(x)=>y0+(ty-y0)*x/tx;if(simulate(L,sl).outcome==="win")continue;}
    return L;
  }
  return JSON.parse(JSON.stringify(LEVELS[0]));
}
//#END

// ---------- interface
const $=(id)=>document.getElementById(id);
const cv=$("cv"),ctx=cv.getContext("2d");
const W=cv.width,H=cv.height,S=48,OL=50,OT=40;
const PX=(x)=>OL+x*S,PY=(y)=>OT+(YMAX-y)*S;
let cur=0,hintsUsed=0,solUsed=false,best={},done={},endless=null,eCount=0,eStars=0,lastDiff="moyen";
const MP={on:false,level:null,shots:[],onShot:null,onResult:null};
const CL=()=>MP.on?MP.level:endless?endless.level:LEVELS[cur];
const isLast=()=>!endless&&cur===LEVELS.length-1;
const nextFn=()=>endless?loadEndless(endless.diff):loadLevel(cur+1);
try{best=JSON.parse(localStorage.getItem("traj-best")||"{}")||{};}catch(e){best={};}
try{done=JSON.parse(localStorage.getItem("traj-done")||"{}")||{};}catch(e){done={};}
const stars=Array.from({length:80},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.3+.3,p:Math.random()*6}));
let st={mode:"idle",pts:[],idx:0,outcome:"",ship:null,parts:[],ring:0,alpha:1,nodes:0,preview:null};
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;

function setMsg(t,c){const m=$("msg");m.textContent=t||"";m.className="msg "+(c||"");}
function renderLevels(){
  $("levels").innerHTML=LEVELS.map((l,i)=>`<button class="lv ${!endless&&i===cur?"on":""}" data-i="${i}" aria-label="Niveau ${i+1}">${i+1}<small>${"★".repeat(best[i]||0)}</small></button>`).join("")+
    `<button class="lv ${endless?"on":""}" data-i="inf" aria-label="Mode infini" title="Mode infini : niveaux aléatoires">∞<small></small></button>`;
  const eb=$("endbar");eb.hidden=!endless;
  if(endless)eb.innerHTML=Object.keys(DIFF).map(d=>`<button class="lv ${endless.diff===d?"on":""}" data-d="${d}">${DIFF[d].lbl}</button>`).join("")+`<button class="lv" data-d="new">Autre niveau</button><span class="sub" style="align-self:center">Étoiles gagnées : ${eStars}</span>`;
}
function startText(L){const s=L.start;
  return s.type==="free"?"Départ libre sur l'axe Y":s.type==="pt"?`Départ imposé : y(0) ≈ ${s.y} (± ${s.tol})`:`Départ imposé : y(0) entre ${s.lo} et ${s.hi}`;}
function loadLevel(i){cur=i;endless=null;setLevel(LEVELS[i],`<b>Niveau ${i+1}</b> · ${LEVELS[i].name}`);}
function loadEndless(d){lastDiff=d;endless={diff:d,level:genLevel(d),n:++eCount};setLevel(endless.level,`<b>Infini · ${DIFF[d].lbl}</b> · niveau ${eCount}`);}
function loadMP(L,title){MP.on=true;MP.level=L;MP.shots=[];document.body.classList.add("mp");setLevel(L,title);$("eq").value="";preview();}
function leaveMP(){MP.on=false;MP.level=null;MP.shots=[];document.body.classList.remove("mp");loadLevel(cur);}
function setLevel(L,title){
  hintsUsed=0;solUsed=false;$("sol").hidden=true;
  $("lvName").innerHTML=title;$("lvStart").textContent=startText(L);
  $("hl").textContent=3;$("hint").disabled=false;$("hints").innerHTML="";$("res").className="res";
  st={mode:"idle",pts:[],idx:0,outcome:"",ship:null,parts:[],ring:0,alpha:1,nodes:0,preview:null};
  setMsg("");renderLevels();preview();}
function preview(){
  try{const c=compile($("eq").value);const y=c.fn(0);
    st.preview=isFinite(y)?y:null;
    if(st.mode==="idle")setMsg(isFinite(y)?`Complexité : ${c.nodes} élément${c.nodes>1?"s":""} · départ en y = ${+y.toFixed(2)}`:"");
  }catch(e){st.preview=null;if(st.mode==="idle")setMsg($("eq").value?e.message:"","");}
}
function fire(){
  if(st.mode!=="idle"&&st.mode!=="end")return;
  const L=CL();let c;
  try{c=compile($("eq").value);}catch(e){return setMsg(e.message,"err");}
  const y0=c.fn(0);
  if(!isFinite(y0))return setMsg("L'équation n'est pas définie en x = 0.","err");
  if(Math.abs(y0)>YMAX)return setMsg("Le départ est hors du repère.","err");
  if(!startOk(L,y0))return setMsg("Départ refusé : "+startText(L).toLowerCase()+". Ton équation donne y(0) = "+(+y0.toFixed(2))+".","err");
  const r=simulate(L,c.fn);
  $("res").className="res";setMsg("");
  if(MP.on&&MP.onShot)MP.onShot(r,c.nodes);
  st={mode:"fly",pts:r.pts,idx:0,outcome:r.outcome,ship:null,parts:[],ring:0,alpha:1,nodes:c.nodes,preview:y0};
  $("fire").disabled=true;
  if(document.activeElement===$("eq"))$("eq").blur();
}
function tangent(i){const a=st.pts[Math.max(0,i-4)],b=st.pts[Math.min(st.pts.length-1,i)];
  const dx=(b.x-a.x)*S,dy=-(b.y-a.y)*S;return Math.atan2(dy,dx||1e-6);}
function burst(x,y,cols,n,sp){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=Math.random()*sp+1;
  st.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,d:.012+Math.random()*.02,c:cols[i%cols.length],s:1.5+Math.random()*3});}}
function finish(){
  st.mode="end";$("fire").disabled=false;
  if(MP.on){
    if(st.outcome==="win"){const s=score(st.nodes,0,MP.level.ref);MP.onResult&&MP.onResult(s.total);setMsg("Cible atteinte ! "+s.total+"/100 pour cette manche. Tu peux chercher plus simple.","ok");}
    else setMsg(st.outcome==="crash"?"Boum ! Modifie l'équation.":"Raté : ajuste la trajectoire.","err");
    return;}
  if(st.outcome==="win"){
    const s=solUsed?{simp:0,total:0,stars:0}:score(st.nodes,hintsUsed,count(parse(CL().sol)));
    if(endless)eStars+=s.stars;
    else{done[cur]=1;try{localStorage.setItem("traj-done",JSON.stringify(done));}catch(e){}
      if(!best[cur]||s.stars>best[cur]){best[cur]=s.stars;try{localStorage.setItem("traj-best",JSON.stringify(best));}catch(e){}}}
    const last=isLast();renderLevels();
    $("res").className="res show";
    $("res").innerHTML=`<div class="big">Cible atteinte · ${s.total}/100</div><div class="stars">${"★".repeat(s.stars)}${"☆".repeat(3-s.stars)}</div>
      <div class="sub">${solUsed?"Solution utilisée : 0 étoile.":`Simplicité ${s.simp}/100 (${st.nodes} éléments) − indices ${HINT_COST*hintsUsed} (${hintsUsed} utilisé${hintsUsed>1?"s":""})`}</div>
      <div class="ctl">${last?'<b>Dernier niveau terminé, bravo !</b> <button class="b go" id="inf">Continuer en mode infini</button>':`<button class="b go" id="nxt">Niveau suivant</button>`}<button class="b" id="rtry">Chercher plus simple</button></div>`;
    const n=$("nxt");if(n)n.onclick=nextFn;const iq=$("inf");if(iq)iq.onclick=()=>loadEndless(lastDiff);$("rtry").onclick=()=>{$("res").className="res";st.mode="idle";st.pts=[];st.ship=null;st.parts=[];preview();$("eq").focus();};
  }else if(st.outcome==="crash")setMsg("Boum ! Le vaisseau a heurté un obstacle. Modifie l'équation.","err");
  else setMsg("Raté : le vaisseau a quitté la zone. Ajuste la trajectoire.","err");
}
function update(){
  if(st.mode==="fly"){
    const step=reduce?40:7;
    st.idx=Math.min(st.pts.length-1,st.idx+step);
    const p=st.pts[st.idx];st.ship={x:PX(p.x),y:PY(p.y),a:tangent(st.idx)};
    if(st.idx>=st.pts.length-1){
      if(st.outcome==="crash"){burst(st.ship.x,st.ship.y,["#ffd24d","#ff5c93","#ff9a3c","#fff"],90,6);st.ring=1;st.mode="boom";st.ship=null;st.wait=70;}
      else if(st.outcome==="win"){burst(PX(CL().T.x),PY(CL().T.y),["#4dffa8","#38e1ff","#ffd24d"],80,5);st.ring=1;st.mode="won";st.ship=null;st.wait=70;}
      else{const v=5;st.vx=Math.cos(st.ship.a)*v;st.vy=Math.sin(st.ship.a)*v;st.mode="exit";}
    }
  }else if(st.mode==="exit"){
    st.ship.x+=st.vx;st.ship.y+=st.vy;st.vx*=1.02;st.vy*=1.02;
    if(st.ship.x<-40||st.ship.x>W+40||st.ship.y<-40||st.ship.y>H+40){st.ship=null;finish();}
  }else if(st.mode==="boom"||st.mode==="won"){if(--st.wait<=0)finish();}
  for(const h of MP.shots)if(h.idx<h.pts.length-1)h.idx=Math.min(h.pts.length-1,h.idx+2);
  for(const q of st.parts){q.x+=q.vx;q.y+=q.vy;q.vx*=.97;q.vy*=.97;q.l-=q.d;}
  st.parts=st.parts.filter(q=>q.l>0);
  if(st.ring>0)st.ring-=.025;
}
function draw(t){
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#0a1030");g.addColorStop(1,"#04060f");
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  for(const s of stars){ctx.globalAlpha=.35+.35*Math.sin(t/700+s.p);ctx.fillStyle="#cfe0ff";ctx.fillRect(s.x,s.y,s.r,s.r);}
  ctx.globalAlpha=1;
  const L=CL();
  ctx.lineWidth=1;ctx.font="11px 'Space Mono',monospace";ctx.fillStyle="#8d9bc9";
  for(let x=0;x<=XMAX;x++){ctx.strokeStyle=x%2?"#14204a":"#1c2c60";ctx.beginPath();ctx.moveTo(PX(x),PY(YMAX));ctx.lineTo(PX(x),PY(-YMAX));ctx.stroke();
    if(x%2===0){ctx.textAlign="center";ctx.fillText(x,PX(x),PY(-YMAX)+16);}}
  for(let y=-YMAX;y<=YMAX;y++){ctx.strokeStyle="#14204a";ctx.beginPath();ctx.moveTo(PX(0),PY(y));ctx.lineTo(PX(XMAX),PY(y));ctx.stroke();
    ctx.textAlign="right";ctx.fillText(y,PX(0)-8,PY(y)+4);}
  ctx.strokeStyle="#4a63b8";ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(PX(0),PY(0));ctx.lineTo(PX(XMAX)+10,PY(0));ctx.stroke();
  ctx.beginPath();ctx.moveTo(PX(0),PY(-YMAX));ctx.lineTo(PX(0),PY(YMAX)-10);ctx.stroke();
  ctx.fillStyle="#8d9bc9";ctx.textAlign="left";ctx.fillText("x",PX(XMAX)+4,PY(0)-8);ctx.fillText("y",PX(0)+8,PY(YMAX)-2);
  const s=L.start;let lo=-YMAX,hi=YMAX;if(s.type==="pt"){lo=s.y-s.tol;hi=s.y+s.tol;}if(s.type==="range"){lo=s.lo;hi=s.hi;}
  ctx.save();ctx.shadowColor="#38e1ff";ctx.shadowBlur=12;ctx.strokeStyle="#38e1ff";ctx.lineWidth=s.type==="free"?3:7;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(PX(0),PY(lo));ctx.lineTo(PX(0),PY(hi));ctx.stroke();ctx.restore();
  for(const o of L.obs){
    ctx.save();ctx.beginPath();
    if(o.k==="c")ctx.arc(PX(o.x),PY(o.y),o.r*S,0,6.283);
    else if(o.k==="r")ctx.rect(PX(o.x),PY(o.y+o.h),o.w*S,o.h*S);
    else{o.p.forEach((q,i)=>i?ctx.lineTo(PX(q[0]),PY(q[1])):ctx.moveTo(PX(q[0]),PY(q[1])));ctx.closePath();}
    const og=ctx.createLinearGradient(0,0,W,H);og.addColorStop(0,"#ff5c93aa");og.addColorStop(1,"#ff9a3c88");
    ctx.fillStyle=og;ctx.shadowColor="#ff5c93";ctx.shadowBlur=14;ctx.fill();
    ctx.shadowBlur=0;ctx.strokeStyle="#ff8fb3";ctx.lineWidth=2;ctx.stroke();ctx.restore();}
  const T=L.T,tx=PX(T.x),ty=PY(T.y),pu=1+.08*Math.sin(t/300);
  ctx.save();ctx.shadowColor="#4dffa8";ctx.shadowBlur=16;ctx.strokeStyle="#4dffa8";ctx.lineWidth=2;
  for(let i=1;i<=3;i++){ctx.globalAlpha=1.1-i*.25;ctx.beginPath();ctx.arc(tx,ty,T.r*S*i/3*pu,0,6.283);ctx.stroke();}
  ctx.globalAlpha=1;ctx.fillStyle="#4dffa8";ctx.beginPath();ctx.arc(tx,ty,4,0,6.283);ctx.fill();ctx.restore();
  if(st.mode==="idle"&&st.preview!==null&&Math.abs(st.preview)<=YMAX){
    ctx.fillStyle=startOk(L,st.preview)?"#38e1ff":"#ff5c93";ctx.beginPath();ctx.arc(PX(0),PY(st.preview),5,0,6.283);ctx.fill();}
  for(const h of MP.shots){ctx.save();ctx.strokeStyle=h.color;ctx.globalAlpha=.75;ctx.lineWidth=2.5;ctx.lineJoin="round";ctx.beginPath();for(let i=0;i<=h.idx;i++){const p=h.pts[i];i?ctx.lineTo(PX(p[0]),PY(p[1])):ctx.moveTo(PX(p[0]),PY(p[1]));}ctx.stroke();
    const e=h.pts[h.idx];ctx.globalAlpha=1;ctx.fillStyle=h.color;ctx.beginPath();ctx.arc(PX(e[0]),PY(e[1]),5,0,6.283);ctx.fill();
    ctx.font="600 12px 'Space Grotesk',sans-serif";ctx.textAlign="left";ctx.fillText(h.name,PX(e[0])+8,PY(e[1])-8);ctx.restore();}
  if(st.pts.length&&st.mode!=="idle"){
    ctx.save();ctx.lineJoin="round";ctx.lineCap="round";ctx.shadowColor="#38e1ff";ctx.shadowBlur=10;ctx.strokeStyle="#38e1ff";ctx.lineWidth=3;
    const end=st.mode==="fly"?st.idx:st.pts.length-1;
    ctx.beginPath();for(let i=0;i<=end;i++){const p=st.pts[i];i?ctx.lineTo(PX(p.x),PY(p.y)):ctx.moveTo(PX(p.x),PY(p.y));}ctx.stroke();ctx.restore();}
  if(st.ship){
    const sh=st.ship;ctx.save();ctx.translate(sh.x,sh.y);ctx.rotate(sh.a);
    const fl=6+Math.random()*7;
    ctx.fillStyle="#ffb13c";ctx.beginPath();ctx.moveTo(-8,-3.5);ctx.lineTo(-8-fl,0);ctx.lineTo(-8,3.5);ctx.fill();
    ctx.shadowColor="#fff";ctx.shadowBlur=8;ctx.fillStyle="#e6ecff";
    ctx.beginPath();ctx.moveTo(13,0);ctx.lineTo(-8,-7);ctx.lineTo(-4,0);ctx.lineTo(-8,7);ctx.closePath();ctx.fill();
    ctx.shadowBlur=0;ctx.fillStyle="#38e1ff";ctx.beginPath();ctx.arc(3,0,2.6,0,6.283);ctx.fill();ctx.restore();}
  if(st.ring>0){const c=st.mode==="won"||st.outcome==="win"?[PX(T.x),PY(T.y),"#4dffa8"]:[st.pts.length?PX(st.pts[st.pts.length-1].x):0,st.pts.length?PY(st.pts[st.pts.length-1].y):0,"#ffd24d"];
    ctx.strokeStyle=c[2];ctx.globalAlpha=Math.max(0,st.ring);ctx.lineWidth=4;ctx.beginPath();ctx.arc(c[0],c[1],(1-st.ring)*110,0,6.283);ctx.stroke();ctx.globalAlpha=1;}
  for(const q of st.parts){ctx.globalAlpha=Math.max(0,q.l);ctx.fillStyle=q.c;ctx.beginPath();ctx.arc(q.x,q.y,q.s*q.l+.5,0,6.283);ctx.fill();}
  ctx.globalAlpha=1;
}
function loop(t){update();draw(t);requestAnimationFrame(loop);}

// ---------- clavier de symboles (mobile)
const KEYS=[["x"],["+"],["−","-"],["×","*"],["/"],["^"],["(",null],[")",null],["π","pi"],["e"],["sin(",null,1],["cos(",null,1],["tan(",null,1],["√(","sqrt(",1],["abs(",null,1],["exp(",null,1],["ln(",null,1],["⌫","BS"]];
$("keys").innerHTML=KEYS.map((k,i)=>`<button type="button" data-k="${i}" class="${k[2]?"fn":""}" aria-label="${k[0]}">${k[0]}</button>`).join("");
$("keys").addEventListener("pointerdown",(e)=>{if(e.target.closest("button"))e.preventDefault();});
$("keys").addEventListener("click",(e)=>{const b=e.target.closest("button");if(!b)return;
  const k=KEYS[+b.dataset.k],i=$("eq"),v=i.value,a=i.selectionStart??v.length,z=i.selectionEnd??v.length;
  if(k[1]==="BS"){const s=a===z?Math.max(0,a-1):a;i.value=v.slice(0,s)+v.slice(z);i.setSelectionRange(s,s);}
  else{const t=k[1]||k[0];i.value=v.slice(0,a)+t+v.slice(z);i.setSelectionRange(a+t.length,a+t.length);}
  i.dispatchEvent(new Event("input"));});

// ---------- événements
$("levels").onclick=(e)=>{const b=e.target.closest(".lv");if(!b)return;
  if(b.dataset.i==="inf"){loadEndless(lastDiff);return;}
  loadLevel(+b.dataset.i);};
$("endbar").onclick=(e)=>{const b=e.target.closest(".lv");if(!b||!endless)return;loadEndless(b.dataset.d==="new"?endless.diff:b.dataset.d);};
$("fire").onclick=fire;
$("again").onclick=()=>{if(st.mode==="fly"||st.mode==="exit"||st.mode==="boom"||st.mode==="won")return;st.mode="idle";st.pts=[];st.ship=null;st.parts=[];$("res").className="res";preview();};
$("eq").addEventListener("input",()=>{if(st.mode==="end"){st.mode="idle";st.pts=[];st.parts=[];}preview();});
$("eq").addEventListener("keydown",(e)=>{if(e.key==="Enter")fire();});
$("hint").onclick=()=>{
  const L=CL();if(hintsUsed>=3)return;
  hintsUsed++;const li=document.createElement("li");li.textContent=L.hints[hintsUsed-1];$("hints").appendChild(li);
  $("hl").textContent=3-hintsUsed;if(hintsUsed>=3){$("hint").disabled=true;$("sol").hidden=false;}};
$("sol").onclick=()=>{
  if(st.mode==="fly"||st.mode==="exit"||st.mode==="boom"||st.mode==="won")return;
  const L=CL();solUsed=true;$("eq").value=L.sol;st.mode="idle";st.pts=[];st.ship=null;st.parts=[];preview();
  const last=isLast();
  $("res").className="res show";
  $("res").innerHTML=`<div class="big">Solution : y = <code>${L.sol}</code></div><div class="sub">Elle est dans la zone de saisie. Ce niveau rapportera 0 étoile.</div><div class="ctl"><button class="b go" id="try">Lancer la solution</button>${last?"":`<button class="b" id="nxt2">${endless?"Autre niveau":"Passer au niveau suivant"}</button>`}</div>`;
  $("try").onclick=fire;const n=$("nxt2");if(n)n.onclick=nextFn;};
window.TRAJ={MP,loadMP,leaveMP,genLevel,mulberry,count,parse,setMsg};
loadLevel(0);requestAnimationFrame(loop);
