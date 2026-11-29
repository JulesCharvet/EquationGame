// Multijoueur en direct : WebRTC via PeerJS (courtier public gratuit, aucun compte, aucune clé).
// L'hôte crée la salle (code à 4 lettres) et relaie les messages. Même niveau pour tous, sans indice ni solution.
(function(){
const {MP,loadMP,leaveMP,genLevel,mulberry,count,parse,setMsg}=window.TRAJ;
const $=(id)=>document.getElementById(id);
const COLORS=["#ff9a3c","#b388ff","#ff5c93","#ffd24d","#4dffa8","#7aa2ff","#ff7ae0","#a0ff4d"];
const ROUNDS=5,PFX="trajectoire-";
const qs=new URLSearchParams(location.search);
const peerOpts=qs.get("peerhost")?{host:qs.get("peerhost"),port:+qs.get("peerport")||9000,path:"/",secure:false}:{};
let peer=null,role=null,conns=[],hostConn=null,S=null,me=null,panel=$("mp");
const esc=(s)=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const name0=()=>{try{return localStorage.getItem("traj-name")||"";}catch(e){return"";}};
function show(h){panel.className="res show";panel.innerHTML=h;}
function menu(msg){
  leave(false);
  show(`<div class="big">Multijoueur</div><div class="sub">Même niveau pour tous, sans indice ni solution. ${ROUNDS} manches, classement final.</div>
  <div class="ctl"><input id="pn" maxlength="12" placeholder="Ton pseudo" value="${esc(name0())}" autocapitalize="off"></div>
  <div class="ctl"><select id="pd" class="b"><option value="facile">Facile</option><option value="moyen" selected>Moyen</option><option value="difficile">Difficile</option></select><button class="b go" id="mk">Créer une salle</button></div>
  <div class="ctl"><input id="pc" maxlength="4" placeholder="Code" autocapitalize="characters" style="text-transform:uppercase"><button class="b go" id="jn">Rejoindre</button></div>
  <div class="msg err" id="pm">${msg||""}</div><button class="b" id="cl">Fermer</button>`);
  $("mk").onclick=()=>host($("pn").value,$("pd").value);
  $("jn").onclick=()=>join($("pn").value,$("pc").value);
  $("cl").onclick=()=>{panel.className="res";};
}
function pname(n){n=(n||"").trim()||"Pilote"+Math.floor(Math.random()*90+10);try{localStorage.setItem("traj-name",n);}catch(e){}return n;}
function err(t){const m=$("pm");if(m)m.textContent=t;else setMsg(t,"err");}
function leave(reload){
  conns.forEach(c=>{try{c.close();}catch(e){}});conns=[];hostConn=null;
  if(peer){try{peer.destroy();}catch(e){}peer=null;}
  S=null;role=null;if(MP.on&&reload!==false)leaveMP();
}
function code(){const a="ABCDEFGHJKLMNPQRSTUVWXYZ";let c="";for(let i=0;i<4;i++)c+=a[Math.floor(Math.random()*a.length)];return c;}
// ---------- hôte
function host(n,diff){
  n=pname(n);
  if(typeof Peer==="undefined")return err("Service en ligne indisponible (hors ligne ?).");
  const c=code();peer=new Peer(PFX+c,peerOpts);role="host";
  S={code:c,diff,round:0,phase:"lobby",players:{},results:{}};
  peer.on("error",e=>{if(e.type==="unavailable-id")return host(n,diff);leave();menu("Connexion impossible ("+e.type+").");});
  peer.on("open",id=>{me=id;S.players[id]={name:n,color:COLORS[0]};render();});
  peer.on("connection",cn=>{
    cn.on("data",m=>onHostMsg(cn,m));
    cn.on("close",()=>{conns=conns.filter(x=>x!==cn);if(S&&S.players[cn.peer]){delete S.players[cn.peer];broadcast(snap());render();}});
    cn.on("open",()=>conns.push(cn));});
}
function snap(){return{t:"state",code:S.code,diff:S.diff,round:S.round,phase:S.phase,players:S.players,results:S.results,level:S.level};}
function broadcast(m,except){conns.forEach(c=>{if(c!==except&&c.open)c.send(m);});}
function onHostMsg(cn,m){
  if(!S||!m)return;
  if(m.t==="hello"){
    if(S.phase!=="lobby"){cn.send({t:"refus",why:"La partie a déjà commencé."});return;}
    if(Object.keys(S.players).length>=8){cn.send({t:"refus",why:"Salle pleine."});return;}
    S.players[cn.peer]={name:String(m.name).slice(0,12),color:COLORS[Object.keys(S.players).length%COLORS.length]};
    broadcast(snap());render();
  }else if(m.t==="shot"&&S.players[cn.peer]){
    const o=shotMsg(cn.peer,m.pts,m.outcome);broadcast(o,cn);addShot(o);
  }else if(m.t==="res"&&S.players[cn.peer]){record(cn.peer,+m.score);}
}
function record(id,score){
  const r=S.results[S.round]=S.results[S.round]||{};
  r[id]=Math.max(r[id]||0,Math.max(0,Math.min(100,score|0)));
  broadcast(snap());render();
}
function shotMsg(id,pts,outcome){const p=S.players[id];return{t:"shot",id,name:p.name,color:p.color,pts:pts.slice(0,400),outcome};}
function nextRound(){
  S.round++;S.phase="play";S.results[S.round]={};
  const L=genLevel(S.diff,mulberry((Math.random()*2**31)|0));
  L.ref=count(parse(L.sol));delete L.sol;delete L.hints;S.level=L;
  broadcast(snap());startRound();
}
function finalize(){S.phase="end";broadcast(snap());render();}
// ---------- invité
function join(n,c){
  n=pname(n);c=(c||"").trim().toUpperCase();
  if(c.length!==4)return err("Code à 4 lettres.");
  if(typeof Peer==="undefined")return err("Service en ligne indisponible (hors ligne ?).");
  peer=new Peer(peerOpts);role="guest";
  peer.on("error",e=>{leave();menu(e.type==="peer-unavailable"?"Salle introuvable.":"Connexion impossible ("+e.type+").");});
  peer.on("open",id=>{me=id;
    hostConn=peer.connect(PFX+c,{reliable:true});
    hostConn.on("open",()=>hostConn.send({t:"hello",name:n}));
    hostConn.on("data",onGuestMsg);
    hostConn.on("close",()=>{if(role){leave();menu("La salle s'est fermée.");}});});
}
function onGuestMsg(m){
  if(m.t==="refus"){leave();menu(m.why);}
  else if(m.t==="state"){const np=S&&S.phase==="play"&&S.round===m.round;if(m.phase==="lobby"&&MP.on)leaveMP();const newRound=m.phase==="play"&&(!S||S.round!==m.round);S=m;if(newRound)startRound();else render();}
  else if(m.t==="shot")addShot(m);
}
// ---------- commun
function addShot(o){
  if(!MP.on||o.id===me)return;
  MP.shots=MP.shots.filter(h=>h.id!==o.id);
  MP.shots.push({id:o.id,name:o.name,color:o.color,pts:o.pts,idx:0});
}
function startRound(){
  loadMP(S.level,`<b>Salle ${S.code}</b> · manche ${S.round}/${ROUNDS}`);render();
}
MP.onShot=(r,nodes)=>{
  const pts=r.pts.filter((_,i)=>i%3===0||i===r.pts.length-1).map(p=>[+p.x.toFixed(2),+p.y.toFixed(2)]);
  if(role==="host"){const o=shotMsg(me,pts,r.outcome);broadcast(o);}
  else if(hostConn&&hostConn.open)hostConn.send({t:"shot",pts,outcome:r.outcome});
};
MP.onResult=(score)=>{
  if(role==="host")record(me,score);else if(hostConn&&hostConn.open)hostConn.send({t:"res",score});
};
function totals(){
  const t={};for(const id in S.players)t[id]=0;
  for(const r in S.results)for(const id in S.results[r])if(t[id]!==undefined)t[id]+=S.results[r][id];
  return t;
}
function table(final){
  const t=totals(),cur=S.results[S.round]||{};
  const ids=Object.keys(S.players).sort((a,b)=>t[b]-t[a]);
  return `<table>${ids.map((id,i)=>`<tr><td>${final?["🥇","🥈","🥉"][i]||i+1:""}<span class="dot" style="background:${S.players[id].color}"></span>${esc(S.players[id].name)}${id===me?" (toi)":""}</td><td>${final?"":"manche : "+(cur[id]??"…")+" · "}<b>${t[id]}</b> pts</td></tr>`).join("")}</table>`;
}
function render(){
  if(!S)return;
  const hostBtns=role==="host";
  if(S.phase==="lobby"){
    show(`<div class="sub">Code de la salle</div><div class="code">${S.code}</div><div class="sub">Donne ce code à tes amis (niveau ${esc(S.diff)}, ${ROUNDS} manches).</div>${table(false)}
    ${hostBtns?`<button class="b go" id="st">Lancer la partie</button>`:`<div class="sub">En attente du lancement par l'hôte…</div>`}<button class="b" id="lv">Quitter</button>`);
    if(hostBtns)$("st").onclick=nextRound;
  }else if(S.phase==="play"){
    show(`<div class="sub">Manche ${S.round}/${ROUNDS} · pas d'indice ni de solution. Meilleure note de la manche retenue.</div>${table(false)}
    ${hostBtns?`<button class="b go" id="nx">${S.round>=ROUNDS?"Classement final":"Manche suivante"}</button>`:""}<button class="b" id="lv">Quitter</button>`);
    if(hostBtns)$("nx").onclick=()=>S.round>=ROUNDS?finalize():nextRound();
  }else{
    show(`<div class="big">Classement final</div>${table(true)}${hostBtns?`<button class="b go" id="rp">Rejouer</button>`:""}<button class="b" id="lv">Quitter</button>`);
    if(hostBtns)$("rp").onclick=()=>{S.round=0;S.results={};S.phase="lobby";broadcast(snap());leaveMP();render();};
  }
  if($("lv"))$("lv").onclick=()=>{leave();panel.className="res";};
}
$("mpbtn").onclick=()=>{if(S)render();else menu();};
})();
