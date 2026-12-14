"use strict";
/* Captura de ligas (solo administrador). Se carga después de app.js.
   La tabla general, el goleo y las tarjetas se calculan solos a partir de partidos y eventos.
   La seguridad real está en las reglas (RLS) de Supabase: solo el admin puede escribir. */
const LSEC=["Soccer varonil","Soccer femenil","Fútbol rápido varonil","Fútbol rápido femenil"];
const MSTAT=[["programado","Programado"],["jugado","Jugado"],["pospuesto","Pospuesto"],["suspendido","Suspendido"],["no_presentado","No se presentó"]];
const KIND=[["gol","⚽ Gol"],["amarilla","🟨 Tarjeta amarilla"],["roja","🟥 Tarjeta roja"]];
const curLg=()=>LG.find(x=>x.id===lgId);
const opts=(a,sel)=>a.map(([v,t])=>`<option value="${esc(v)}"${v===sel?" selected":""}>${esc(t)}</option>`).join("");
const gv=id=>$(id)?$(id).value:"";
const sortN=a=>[...a].sort((x,y)=>x.name.localeCompare(y.name,"es"));
const tName=id=>{const t=LGD&&LGD.teams.find(x=>x.id===id);return t?t.name:"?"};
async function lgRef(){const lg=curLg();if(!lg)return;LGD=null;await ldLeague(lg)}
const lgErr=e=>er(e&&e.message?"No se pudo guardar: "+e.message:String(e));

function lgToolbar(){return `<div class="note" style="margin-top:0"><b>Modo administrador.</b> En <i>Calendario</i> toca un partido para capturar marcador, goles y tarjetas. La tabla se calcula sola.</div><div class="row"><button class="btn pri" type="button" data-la="teams">Equipos y jugadores</button><button class="btn del" type="button" data-la="newm">+ Partido</button><button class="btn del" type="button" data-la="gen">Generar calendario</button><button class="btn del" type="button" data-la="editlg">Editar liga</button></div>`}

/* ---------- liga (crear, editar, borrar) ---------- */
function lgSheet(lg){const r=(lg&&lg.rules)||{win:3,draw:1},secs=LSEC.includes(lg&&lg.section)||!lg?LSEC:[lg.section,...LSEC];
  sheet(`<h2>${lg?"Editar liga":"Nueva liga"}</h2>
<label for="lx-s">Sección del menú</label><select id="lx-s">${opts(secs.map(s=>[s,s]),lg?lg.section:"")}</select>
<label for="lx-n">Nombre de la liga</label><input id="lx-n" maxlength="80" value="${esc(lg?lg.name:"")}">
<label for="lx-t">Temporada (opcional)</label><input id="lx-t" maxlength="40" placeholder="2026-27" value="${esc(lg&&lg.season||"")}">
<div class="row"><div style="flex:1"><label for="lx-w">Puntos por victoria</label><input id="lx-w" type="number" inputmode="numeric" min="0" max="9" value="${r.win==null?3:r.win}"></div><div style="flex:1"><label for="lx-e">Puntos por empate</label><input id="lx-e" type="number" inputmode="numeric" min="0" max="9" value="${r.draw==null?1:r.draw}"></div></div>
${ERR}<div class="row"><button class="btn pri" type="button" data-lx="lgsave" data-id="${esc(lg?lg.id:"")}">Guardar</button>${lg?'<button class="btn del" type="button" data-lx="lgdel">Borrar liga</button>':""}${CX}</div>`)}
async function lgSave(id){const sec=gv("lx-s"),name=gv("lx-n").trim();if(!name)return er("Escribe el nombre de la liga.");
  const w=Math.max(0,parseInt(gv("lx-w"),10)||0),e=Math.max(0,parseInt(gv("lx-e"),10)||0);
  const row={section:sec,name,season:gv("lx-t").trim()||null,rules:{win:w,draw:e,loss:0,tiebreak:["dg","gf"]}};
  busy(true);let r;
  if(id)r=await sb.from("leagues").update(row).eq("id",id).select().single();
  else{row.sort_order=Math.max(0,LSEC.indexOf(sec));r=await sb.from("leagues").insert(row).select().single()}
  busy(false);if(r.error)return lgErr(r.error);
  await load();closeSheet();LGD=null;showLig(r.data.id,"tabla")}
async function lgDel(){const lg=curLg();if(!lg||!confirm("¿Borrar la liga \""+lg.name+"\"? Se borran sus equipos, partidos y estadísticas. No se puede deshacer."))return;
  const r=await sb.from("leagues").delete().eq("id",lg.id);if(r.error)return lgErr(r.error);
  await load();closeSheet();LGD=null;showLig(null)}

/* ---------- equipos y jugadores ---------- */
function teamsSheet(){const D=LGD;if(!D)return;const T=sortN(D.teams);
  sheet(`<h2>Equipos (${T.length})</h2>${T.length?T.map(t=>`<button class="sub" style="margin-top:6px;padding:12px 14px;font-size:16px" type="button" data-lx="tmopen" data-id="${esc(t.id)}"><span>${esc(t.name)}</span><span>${D.players.filter(p=>p.team_id===t.id).length} jug. ›</span></button>`).join(""):'<p class="meta">Aún no hay equipos.</p>'}
<label for="lx-n" style="margin-top:14px">Agregar equipos (uno por línea)</label><textarea id="lx-n" rows="4" maxlength="2000" placeholder="Halcones&#10;Águilas&#10;Real Allende"></textarea>
${ERR}<div class="row"><button class="btn pri" type="button" data-lx="tmadd">Agregar</button><button class="btn del" type="button" data-s="x">Cerrar</button></div>`)}
async function tmAdd(){const D=LGD,have=new Set(D.teams.map(t=>t.name.toLowerCase())),seen=new Set(),rows=[];
  gv("lx-n").split("\n").map(s=>s.trim().slice(0,60)).filter(Boolean).forEach(n=>{const k=n.toLowerCase();if(!have.has(k)&&!seen.has(k)){seen.add(k);rows.push({league_id:lgId,name:n})}});
  if(!rows.length)return er("Escribe al menos un equipo nuevo.");
  busy(true);const r=await sb.from("teams").insert(rows);busy(false);if(r.error)return lgErr(r.error);
  await lgRef();teamsSheet()}
function teamSheet(id){const D=LGD,t=D&&D.teams.find(x=>x.id===id);if(!t)return;const P=D.players.filter(p=>p.team_id===id).sort((a,b)=>(a.number==null)-(b.number==null)||a.number-b.number||a.name.localeCompare(b.name,"es"));
  sheet(`<h2>${esc(t.name)}</h2>
<label for="lx-n">Nombre del equipo</label><input id="lx-n" maxlength="60" value="${esc(t.name)}">
<div class="row"><button class="btn pri" type="button" data-lx="tmren" data-id="${esc(id)}">Cambiar nombre</button></div>
<h3 style="margin:18px 0 6px">Jugadores (${P.length})</h3>${P.map(p=>`<div class="mine" style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span style="margin:0;color:var(--ink)">${p.number==null?"":"<b>"+p.number+"</b> · "}${esc(p.name)}</span><button class="btn del" type="button" data-lx="pldel" data-id="${esc(p.id)}" data-t="${esc(id)}">Quitar</button></div>`).join("")||'<p class="meta">Aún no hay jugadores.</p>'}
<label for="lx-p">Agregar jugadores (uno por línea, con número opcional)</label><textarea id="lx-p" rows="4" maxlength="2000" placeholder="10 Luis Pérez&#10;7 Mario Cruz&#10;Iván Torres"></textarea>
${ERR}<div class="row"><button class="btn pri" type="button" data-lx="pladd" data-id="${esc(id)}">Agregar jugadores</button></div>
<div class="row"><button class="btn del" type="button" data-lx="tmback">‹ Equipos</button><button class="btn del" type="button" data-lx="tmdel" data-id="${esc(id)}">Borrar equipo</button></div>`)}
async function tmRen(id){const n=gv("lx-n").trim().slice(0,60);if(!n)return er("Escribe el nombre.");
  busy(true);const r=await sb.from("teams").update({name:n}).eq("id",id);busy(false);if(r.error)return lgErr(r.error);await lgRef();teamSheet(id)}
async function tmDel(id){if(!confirm("¿Borrar el equipo \""+tName(id)+"\"? Se borran también sus partidos y estadísticas."))return;
  const r=await sb.from("teams").delete().eq("id",id);if(r.error)return lgErr(r.error);await lgRef();teamsSheet()}
async function plAdd(id){const rows=[];gv("lx-p").split("\n").map(s=>s.trim()).filter(Boolean).forEach(s=>{const m=s.match(/^(\d{1,3})[\s.\-)]+(.+)$/);rows.push({team_id:id,name:(m?m[2]:s).trim().slice(0,60),number:m?parseInt(m[1],10):null})});
  if(!rows.length)return er("Escribe al menos un jugador.");
  busy(true);const r=await sb.from("players").insert(rows);busy(false);if(r.error)return lgErr(r.error);await lgRef();teamSheet(id)}
async function plDel(id,t){const r=await sb.from("players").delete().eq("id",id);if(r.error)return lgErr(r.error);await lgRef();teamSheet(t)}

/* ---------- partido: marcador, goles y tarjetas ---------- */
let MS=null;
function matchSheet(id){const D=LGD;if(!D)return;
  if(!D.teams.length){sheet('<h2>Primero agrega equipos</h2><p class="meta">Para crear partidos necesitas al menos dos equipos.</p><div class="row"><button class="btn pri" type="button" data-lx="teams">Agregar equipos</button>'+CX+'</div>');return}
  if(id){const m=D.matches.find(x=>x.id===id);if(!m)return;MS={id,round:m.round,home:m.home_team,away:m.away_team,kick:m.kickoff?lt(m.kickoff):"",status:m.status,hg:m.home_goals,ag:m.away_goals,venue:m.venue||"",hadV:"venue" in m}}
  else MS={id:null,round:Math.max(1,...D.matches.map(x=>x.round)),home:"",away:"",kick:"",status:"programado",hg:null,ag:null,venue:"",hadV:false};
  paintMatch()}
function readMS(){if(!MS||!$("lm-r"))return;const g=x=>x===""?null:Math.max(0,Math.min(99,parseInt(x,10)||0));
  MS.round=Math.max(1,parseInt(gv("lm-r"),10)||1);MS.home=gv("lm-h");MS.away=gv("lm-a");MS.kick=gv("lm-k");MS.status=gv("lm-s");MS.venue=gv("lm-v").trim().slice(0,60);MS.hg=g(gv("lm-hg"));MS.ag=g(gv("lm-ag"))}
const plOpts=tid=>'<option value="">Otro (escribir nombre)</option>'+LGD.players.filter(p=>p.team_id===tid).sort((a,b)=>(a.number==null)-(b.number==null)||a.number-b.number||a.name.localeCompare(b.name,"es")).map(p=>`<option value="${esc(p.id)}">${p.number==null?"":p.number+" · "}${esc(p.name)}</option>`).join("");
function paintMatch(note){const D=LGD,T=sortN(D.teams),tOpt=(sel,blank)=>(blank?'<option value="">Elige equipo</option>':"")+T.map(t=>`<option value="${esc(t.id)}"${t.id===sel?" selected":""}>${esc(t.name)}</option>`).join("");
  const ev=MS.id?D.events.filter(e=>e.match_id===MS.id):[],PN=Object.fromEntries(D.players.map(p=>[p.id,p.name]));
  const evHtml=MS.id?`<h3 style="margin:18px 0 6px">Goles y tarjetas</h3>${ev.map(e=>`<div class="mine" style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span style="margin:0;color:var(--ink)">${e.kind==="gol"?"⚽":e.kind==="amarilla"?"🟨":"🟥"} ${esc((e.player_id&&PN[e.player_id])||e.player_name||"Sin nombre")} <small>(${esc(tName(e.team_id))}${e.minute!=null?" · min "+e.minute:""})</small></span><button class="btn del" type="button" data-lx="evdel" data-id="${esc(e.id)}">Quitar</button></div>`).join("")||'<p class="meta">Sin eventos registrados.</p>'}
<div class="mine"><b>Agregar evento</b><select id="lm-ek">${opts(KIND,"gol")}</select><select id="lm-et" style="margin-top:6px"><option value="${esc(MS.home)}">${esc(tName(MS.home))} (local)</option><option value="${esc(MS.away)}">${esc(tName(MS.away))} (visita)</option></select><select id="lm-ep" style="margin-top:6px">${plOpts(MS.home)}</select><input id="lm-en" maxlength="60" placeholder="Nombre si no está en la lista" style="margin-top:6px"><input id="lm-em" type="number" inputmode="numeric" min="0" max="150" placeholder="Minuto (opcional)" style="margin-top:6px"><div class="row"><button class="btn pri" type="button" data-lx="evadd">Agregar</button></div><p class="meta" style="margin:6px 0 0">Un gol suma al marcador automáticamente.</p></div>`:'<p class="meta" style="margin-top:14px">Guarda el partido para poder registrar goles y tarjetas.</p>';
  sheet(`<h2>${MS.id?"Capturar partido":"Nuevo partido"}</h2>${note?`<p class="note">${esc(note)}</p>`:""}
<div class="row"><div style="flex:1"><label for="lm-r">Jornada</label><input id="lm-r" type="number" inputmode="numeric" min="1" max="99" value="${MS.round}"></div><div style="flex:2"><label for="lm-k">Fecha y hora</label><input id="lm-k" type="datetime-local" value="${esc(MS.kick)}"></div></div>
<label for="lm-v">Cancha (opcional)</label><input id="lm-v" maxlength="60" value="${esc(MS.venue)}" placeholder="Cancha 1">
<label for="lm-h">Local</label><select id="lm-h">${tOpt(MS.home,true)}</select>
<label for="lm-a">Visita</label><select id="lm-a">${tOpt(MS.away,true)}</select>
<label for="lm-s">Estado</label><select id="lm-s">${opts(MSTAT,MS.status)}</select>
<div class="row" style="align-items:flex-end"><div style="flex:1"><label for="lm-hg">Goles local</label><input id="lm-hg" type="number" inputmode="numeric" min="0" max="99" value="${MS.hg==null?"":MS.hg}" style="font-size:22px;text-align:center"></div><div style="flex:1"><label for="lm-ag">Goles visita</label><input id="lm-ag" type="number" inputmode="numeric" min="0" max="99" value="${MS.ag==null?"":MS.ag}" style="font-size:22px;text-align:center"></div></div>
<p class="meta">Solo los partidos en estado <b>Jugado</b> cuentan en la tabla. Para una victoria por no presentación, ponlo como Jugado con el marcador que decidas.</p>
${ERR}<div class="row"><button class="btn pri" type="button" data-lx="msave">Guardar partido</button>${MS.id?'<button class="btn del" type="button" data-lx="mdel">Borrar</button>':""}${CX}</div>${evHtml}`)}
async function persistMatch(){
  if(!MS.home||!MS.away)return "Elige los dos equipos.";if(MS.home===MS.away)return "El local y la visita deben ser distintos.";
  let hg=MS.hg,ag=MS.ag;if(MS.status==="jugado"){if(hg==null)hg=0;if(ag==null)ag=0}
  const row={league_id:lgId,round:MS.round,kickoff:MS.kick?new Date(MS.kick).toISOString():null,home_team:MS.home,away_team:MS.away,home_goals:hg,away_goals:ag,status:MS.status};if(MS.venue||MS.hadV)row.venue=MS.venue||null;
  const r=MS.id?await sb.from("matches").update(row).eq("id",MS.id).select().single():await sb.from("matches").insert(row).select().single();
  if(r.error)return r.error.message;MS.id=r.data.id;MS.hg=hg;MS.ag=ag;return null}
async function mSave(){readMS();busy(true);const was=MS.id,e=await persistMatch();busy(false);if(e)return er(e);
  await lgRef();if(was)closeSheet();else paintMatch("Partido creado. Ya puedes registrar goles y tarjetas.")}
async function mDel(){if(!MS.id||!confirm("¿Borrar este partido y sus eventos?"))return;
  const r=await sb.from("matches").delete().eq("id",MS.id);if(r.error)return lgErr(r.error);await lgRef();closeSheet()}
async function evAdd(){readMS();const kind=gv("lm-ek"),team=gv("lm-et"),pid=gv("lm-ep"),name=gv("lm-en").trim().slice(0,60),mn=gv("lm-em");
  if(!pid&&!name)return er("Elige un jugador o escribe su nombre.");
  const minute=mn===""?null:Math.max(0,Math.min(150,parseInt(mn,10)||0));
  busy(true);const r=await sb.from("match_events").insert({match_id:MS.id,team_id:team,player_id:pid||null,player_name:pid?null:name,kind,minute});
  if(r.error){busy(false);return lgErr(r.error)}
  if(kind==="gol"){if(team===MS.home)MS.hg=(MS.hg||0)+1;else MS.ag=(MS.ag||0)+1;if(MS.status==="programado")MS.status="jugado";if(MS.hg==null)MS.hg=0;if(MS.ag==null)MS.ag=0;const e=await persistMatch();if(e){busy(false);return er(e)}}
  busy(false);await lgRef();paintMatch()}
async function evDel(id){readMS();const e=LGD.events.find(x=>x.id===id);if(!e)return;
  const r=await sb.from("match_events").delete().eq("id",id);if(r.error)return lgErr(r.error);
  if(e.kind==="gol"){if(e.team_id===MS.home)MS.hg=Math.max(0,(MS.hg||0)-1);else if(e.team_id===MS.away)MS.ag=Math.max(0,(MS.ag||0)-1);const x=await persistMatch();if(x)return er(x)}
  await lgRef();paintMatch()}

/* ---------- generador de calendario (todos contra todos) ---------- */
function roundRobin(ids){const t=[...ids];if(t.length%2)t.push(null);const n=t.length,R=[];
  for(let r=0;r<n-1;r++){const ms=[];for(let i=0;i<n/2;i++){const a=t[i],b=t[n-1-i];if(a&&b)ms.push(r%2?[b,a]:[a,b])}R.push(ms);t.splice(1,0,t.pop())}return R}
function genSheet(){const D=LGD;if(!D)return;
  if(D.teams.length<2){sheet('<h2>Faltan equipos</h2><p class="meta">Agrega al menos dos equipos para generar el calendario.</p><div class="row"><button class="btn pri" type="button" data-lx="teams">Agregar equipos</button>'+CX+'</div>');return}
  sheet(`<h2>Generar calendario</h2><p class="meta">Crea todas las jornadas con ${D.teams.length} equipos (todos contra todos). El horario y la cancha de cada partido los capturas después, tocando el partido.</p>
<label for="lg-v">Vueltas</label><select id="lg-v"><option value="1">Una vuelta</option><option value="2">Ida y vuelta</option></select>
<div class="row"><div style="flex:1"><label for="lg-d">Fecha de la primera jornada</label><input id="lg-d" type="date"></div><div style="flex:1"><label for="lg-i">Días entre jornadas</label><input id="lg-i" type="number" inputmode="numeric" min="1" max="60" value="7"></div></div>
${D.matches.length?`<label class="chk"><input type="checkbox" id="lg-c"> Reemplazar los ${D.matches.length} partidos actuales (se pierden resultados y eventos)</label>`:""}
${ERR}<div class="row"><button class="btn pri" type="button" data-lx="gen">Generar</button>${CX}</div>`)}
async function genDo(){const D=LGD,d=gv("lg-d");if(!d)return er("Elige la fecha de la primera jornada.");
  if(D.matches.length&&!($("lg-c")&&$("lg-c").checked))return er("Ya hay partidos. Marca la casilla para reemplazarlos.");
  const[y,mo,da]=d.split("-").map(Number),step=Math.max(1,parseInt(gv("lg-i"),10)||7),two=gv("lg-v")==="2";
  const R=roundRobin(D.teams.map(t=>t.id)),rows=[];
  /* la fecha se guarda a las 00:00: el horario real se captura a mano en cada partido */
  const add=(ms,n)=>ms.forEach(([a,b])=>rows.push({league_id:lgId,round:n,kickoff:new Date(y,mo-1,da+(n-1)*step,0,0).toISOString(),home_team:a,away_team:b,status:"programado"}));
  R.forEach((ms,i)=>add(ms,i+1));if(two)R.forEach((ms,i)=>add(ms.map(([a,b])=>[b,a]),R.length+i+1));
  busy(true);
  if(D.matches.length){const r=await sb.from("matches").delete().eq("league_id",lgId);if(r.error){busy(false);return lgErr(r.error)}}
  for(let i=0;i<rows.length;i+=200){const r=await sb.from("matches").insert(rows.slice(i,i+200));if(r.error){busy(false);return lgErr(r.error)}}
  busy(false);await lgRef();closeSheet();showLig(lgId,"cal")}

/* ---------- eventos de la interfaz ---------- */
$("lbody").addEventListener("click",e=>{const b=e.target.closest("[data-la]");if(!b||!adm)return;const a=b.dataset.la;
  if(a==="teams")teamsSheet();else if(a==="newm")matchSheet(null);else if(a==="match")matchSheet(b.dataset.id);
  else if(a==="gen")genSheet();else if(a==="editlg")lgSheet(curLg());else if(a==="newlg")lgSheet(null)});
$("abody").addEventListener("click",e=>{const b=e.target.closest("[data-lx]");if(!b||!adm)return;const a=b.dataset.lx,id=b.dataset.id;
  if(a==="lgsave")lgSave(id);else if(a==="lgdel")lgDel();
  else if(a==="teams"||a==="tmback")teamsSheet();else if(a==="tmadd")tmAdd();else if(a==="tmopen")teamSheet(id);else if(a==="tmren")tmRen(id);else if(a==="tmdel")tmDel(id);
  else if(a==="pladd")plAdd(id);else if(a==="pldel")plDel(id,b.dataset.t);
  else if(a==="msave")mSave();else if(a==="mdel")mDel();else if(a==="evadd")evAdd();else if(a==="evdel")evDel(id);
  else if(a==="gen")genDo()});
$("abody").addEventListener("change",e=>{if(e.target.id==="lm-et"&&LGD)$("lm-ep").innerHTML=plOpts(e.target.value)});
