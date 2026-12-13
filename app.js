"use strict";
/* App comunitaria de Villa de Allende. Datos en Supabase.
   La llave publicable es pública por diseño: la seguridad está en las reglas (RLS) de la base. */
const SB_URL="https://zsvwpgthuuhisaghplox.supabase.co";
const SB_KEY="sb_publishable_Ha86tqxjIoYFIlhE3D9Tag_DdJI-xNP";
const sb=window.supabase.createClient(SB_URL,SB_KEY);
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const gd=v=>String(v==null?"":v).replace(/\D/g,"");
const z2=n=>String(n).padStart(2,"0");

const IC={
negocios:'<svg viewBox="0 0 24 24"><path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9c0 2 3 2 4 0 1 2 3 2 4 0 1 2 3 2 4 0 1 2 4 2 4 0M10 20v-5h4v5"/></svg>',
venta:'<svg viewBox="0 0 24 24"><path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="7.5" cy="8.5" r="1.3"/></svg>',
trabajo:'<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/></svg>',
eventos:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M12 13l1 2 2 .3-1.5 1.4.4 2.1-1.9-1-1.9 1 .4-2.1L9 15.3l2-.3z"/></svg>',
ligas:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 8l3 2.2-1.1 3.5h-3.8L9 10.2 12 8zM12 3v5M15 10.2l5-1.6M13.9 13.7l3 4.2M10.1 13.7l-3 4.2M9 10.2L4 8.6"/></svg>'};
const CATS={
negocios:{n:"Negocios",s:"Comercios y servicios",c:"var(--c-negocios)",bg:"#0f7b6c"},
venta:{n:"Compra y venta",s:"Anuncios de la gente",c:"var(--c-venta)",bg:"#b4541c"},
trabajo:{n:"Bolsa de trabajo",s:"Empleos y oficios",c:"var(--c-trabajo)",bg:"#1d4e89"},
eventos:{n:"Eventos",s:"Fiestas y actividades",c:"var(--c-eventos)",bg:"#8a3a8c"}};
/* Qué pide cada categoría: campos visibles, obligatorios y fotos mínimas */
const CFG={
negocios:{show:["w","tel","dir"],req:["t","d","w","tel","dir"],ph:0},
venta:{show:["x","vn","w","lc"],req:["t","d","x","vn","w","lc"],ph:1},
trabajo:{show:["x","vn","w","lc"],req:["t","d","x","vn","w","lc"],ph:0},
eventos:{show:["w","dir","ev"],req:["t","dir","ev"],ph:0}};
const LB={t:{negocios:"Nombre del negocio",venta:"¿Qué vendes?",trabajo:"Puesto",eventos:"Nombre del evento"},
d:{negocios:"Detalles: ¿a qué se dedica el negocio?",venta:"Detalles",trabajo:"Descripción del empleo",eventos:"Descripción"},
x:{venta:"Precio",trabajo:"Sueldo"},vn:{venta:"Nombre del vendedor",trabajo:"Empresa o patrón"},
w:"WhatsApp (10 dígitos)",tel:"Teléfono (10 dígitos)",dir:{negocios:"Dirección",eventos:"Lugar"},lc:"Ubicación (colonia o comunidad)",ev:"Fecha y hora"};
const lab=(c,k)=>{const o=LB[k];return typeof o==="string"?o:(o[c]||"")};
const FD=[["vn","input"],["t","input"],["d","textarea"],["x","input"],["w","tel"],["tel","tel"],["dir","input"],["lc","input"],["ev","datetime-local"]];

let L=[],FE=[],INC=[],SET={},LG=[],ses=null,adm=false,cur=null,lim=20,lastLoad=0,loadErr=false,loaded=false;
let lgId=null,lgTab="tabla",LGD=null,editId=null,fotos=[],oldPh=[],busyF=false;

/* ---------- utilidades de datos ---------- */
const pu=p=>sb.storage.from("photos").getPublicUrl(p).data.publicUrl;
const mp=r=>({id:r.id,cat:r.category,t:r.title,d:r.details||"",x:r.price||"",vn:r.seller||"",w:r.whatsapp||"",tel:r.phone||"",dir:r.address||"",lc:r.location||"",ev:r.event_at,ph:r.photos||[],f:(r.photos||[]).map(pu),vis:r.visible,at:r.created_at});
const past=i=>i.cat==="eventos"&&i.ev&&new Date(i.ev).getTime()<Date.now()-864e5;
const AL=()=>L.filter(i=>CATS[i.cat]&&(adm||(i.vis&&!past(i))));
const fa=()=>FE.filter(f=>f.active&&new Date(f.starts_at)<=Date.now()&&new Date(f.ends_at)>Date.now());
const isF=id=>fa().some(f=>f.listing_id===id);
const nw=i=>i.at&&Date.now()-new Date(i.at).getTime()<6048e5;
const fdt=iso=>new Date(iso).toLocaleString("es-MX",{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
const lt=iso=>{const d=new Date(iso);return d.getFullYear()+"-"+z2(d.getMonth()+1)+"-"+z2(d.getDate())+"T"+z2(d.getHours())+":"+z2(d.getMinutes())};
const supNum=()=>gd(SET.support_whatsapp||"525653417410");
const supUrl=()=>"https://wa.me/"+supNum()+"?text="+encodeURIComponent("Hola, necesito ayuda con la app Villa de Allende.");
const appUrl=()=>location.origin+location.pathname;

async function load(){
  try{
    const [a,b,c,d]=await Promise.all([
      sb.from("listings").select("*").order("created_at",{ascending:false}).limit(1000),
      sb.from("featured").select("*").order("ends_at",{ascending:false}),
      sb.from("settings").select("key,value"),
      sb.from("leagues").select("*").order("sort_order")]);
    const e=a.error||b.error||c.error||d.error;if(e)throw e;
    L=a.data.map(mp);FE=b.data;SET=Object.fromEntries(c.data.map(x=>[x.key,x.value]));LG=d.data;
    if(adm){const r=await sb.from("featured_income").select("*");INC=r.error?[]:r.data}else INC=[];
    loadErr=false;lastLoad=Date.now();loaded=true;
  }catch(e){loadErr=true;console.error(e)}
  banner();
}
function banner(){const b=$("banner");
  if(loadErr){b.innerHTML='<div class="warn" style="margin-top:12px">No se pudo cargar la información. Revisa tu conexión a internet. <button class="lnk" id="retry" type="button">Reintentar</button></div>';b.hidden=false}
  else b.hidden=true}
async function reload(){await load();refresh()}

/* ---------- tarjetas ---------- */
function gal(i){const f=i.f.filter(Boolean);return f.length?`<div class="gal">${f.map((x,k)=>`<img src="${esc(x)}" alt="Foto ${k+1} de ${esc(i.t)}" loading="lazy">`).join("")}</div>${f.length>1?`<p class="meta">${f.length} fotos. Desliza para verlas.</p>`:""}`:""}
function xx(i){if(!i.x)return"";return i.cat==="venta"?`<p class="price">${esc(i.x)}</p>`:`<p class="meta"><b>${i.cat==="trabajo"?"Sueldo":"Precio"}:</b> ${esc(i.x)}</p>`}
function info(i){const r=[];
  if(i.cat==="eventos"&&i.ev)r.push(["Fecha",fdt(i.ev)]);
  if(i.vn)r.push([i.cat==="trabajo"?"Empresa":"Vendedor",i.vn]);
  if(i.dir)r.push([i.cat==="eventos"?"Lugar":"Dirección",i.dir]);
  if(i.lc)r.push(["Ubicación",i.lc]);
  return r.map(([a,b])=>`<p class="meta"><b>${a}:</b> ${esc(b)}</p>`).join("")}
function btns(i){let h="";
  if(i.w)h+=`<a class="btn wa" href="https://wa.me/52${gd(i.w)}" target="_blank" rel="noopener">WhatsApp</a>`;
  if(i.tel)h+=`<a class="btn pri" href="tel:${gd(i.tel)}">Llamar</a>`;
  const sh=i.t+(i.x?" ("+i.x+")":"")+(i.dir?" - "+i.dir:"")+"\nVisto en Villa de Allende: "+appUrl();
  h+=`<a class="btn del" href="https://wa.me/?text=${encodeURIComponent(sh)}" target="_blank" rel="noopener">Compartir</a>`;
  h+=`<a class="btn del" href="https://wa.me/${supNum()}?text=${encodeURIComponent("Quiero reportar este anuncio de la app Villa de Allende: "+i.t)}" target="_blank" rel="noopener">Reportar</a>`;
  return h}
function abtns(i){const id=esc(i.id);return `<button class="btn del" type="button" data-a="edit" data-id="${id}">Editar</button><button class="btn del" type="button" data-a="vis" data-id="${id}">${i.vis?"Ocultar":"Mostrar"}</button>${isF(i.id)?`<button class="btn del" type="button" data-a="unpin" data-id="${id}">Quitar destacado</button>`:`<button class="btn pri" type="button" data-a="pin" data-id="${id}">★ Destacar</button>`}<button class="btn del" type="button" data-a="del" data-id="${id}">Borrar</button>`}
function card(i){return `<article class="card" style="--cc:${CATS[i.cat].c}"><div class="tag">${esc(CATS[i.cat].n)}${nw(i)?' <span class="new">Nuevo</span>':""}${isF(i.id)?' <span class="new">★ Destacado</span>':""}${!i.vis?' <span class="new" style="background:#c0392b;color:#fff">Oculto</span>':""}${adm&&past(i)?' <span class="new" style="background:#5b6b7b;color:#fff">Pasado</span>':""}</div>${gal(i)}<h3>${esc(i.t)}</h3>${xx(i)}${i.d?`<p>${esc(i.d)}</p>`:""}${info(i)}<div class="row">${btns(i)}</div>${adm?`<div class="row">${abtns(i)}</div>`:""}</article>`}
const hay=i=>[i.t,i.d,i.x,i.vn,i.dir,i.lc].join(" ").toLowerCase();

/* ---------- inicio ---------- */
function hoy(){
  if(!loaded)return '<p class="meta">Cargando...</p>';
  const j=AL().filter(i=>i.cat==="trabajo").slice(0,5);
  return j.length?j.map(i=>`<button class="fc" type="button" data-k="trabajo" style="border-top-color:var(--c-trabajo)"><em>Empleo${nw(i)?" · Nuevo":""}</em><b>${esc(i.t)}</b><span>${esc([i.x,i.lc].filter(Boolean).join(" · "))}</span></button>`).join(""):`<button class="fc" type="button" data-k="trabajo" style="border-top-color:var(--c-trabajo)"><em>Empleos</em><b>Aún no hay empleos publicados</b><span>Toca para abrir la bolsa de trabajo</span></button>`}
function home(){
  $("hq").value="";$("hmain").hidden=false;$("hres").innerHTML="";
  const n=k=>AL().filter(i=>i.cat===k).length;
  $("hoy").innerHTML=hoy();
  $("grid").innerHTML=Object.entries(CATS).map(([k,v])=>`<button class="tile t-${k}" type="button" data-k="${k}"><span class="ico">${IC[k]}</span><span><b>${v.n}</b><small>${v.s}</small><small class="cnt">${loaded?n(k)+" anuncios":""}</small></span></button>`).join("")+`<button class="tile t-ligas" type="button" data-k="ligas"><span class="ico">${IC.ligas}</span><span><b>Ligas de fútbol</b><small>Tablas, goleo y calendarios</small></span></button>`;
  const pf=[...new Set(fa().map(f=>f.listing_id))].map(id=>AL().find(x=>x.id===id)).filter(Boolean);
  $("feat").innerHTML=pf.map(i=>{const im=i.f[0];return `<button class="fc" type="button" data-k="${i.cat}">${im?`<img src="${esc(im)}" alt="">`:""}<em>★ ${CATS[i.cat].n}</em><b>${esc(i.t)}</b><span>${esc(i.x||i.dir||i.lc||"")}</span></button>`}).join("")+`<button class="fc cta" type="button" data-cta="1"><b>Anuncia aquí</b><span>Aparece primero y recibe más clientes.</span></button>`;
  $("fadm").hidden=!adm;
}
function hsearch(){const q=$("hq").value.trim().toLowerCase();$("hmain").hidden=!!q;
  const r=AL().filter(i=>(hay(i)+" "+CATS[i.cat].n.toLowerCase()).includes(q)).slice(0,40);
  $("hres").innerHTML=q?(r.length?r.map(card).join(""):'<p class="empty">No encontramos nada con esa búsqueda.</p>'):""}

/* ---------- categorías ---------- */
function show(k){cur=k;lim=20;$("lg").hidden=true;$("home").hidden=!!k;$("cat").hidden=!k;$("form").classList.remove("open");$("q").value="";window.scrollTo(0,0);nv();fab();
  if(k){$("cat").style.setProperty("--cat",CATS[k].bg);$("cat").style.setProperty("--catt",CATS[k].c);$("ctitle").textContent=CATS[k].n;$("cico").className="ico";$("cico").style.background=CATS[k].bg;$("cico").innerHTML=IC[k];render()}else home()}
function render(){
  const q=$("q").value.trim().toLowerCase();
  if(!loaded){$("list").innerHTML='<p class="empty">Cargando...</p>';return}
  const it=AL().filter(i=>i.cat===cur&&(!q||hay(i).includes(q))).sort((a,b)=>isF(b.id)-isF(a.id));
  $("list").innerHTML=it.length?it.slice(0,lim).map(card).join("")+(it.length>lim?'<div class="row" style="justify-content:center;margin-top:14px"><button class="btn del" id="more" type="button">Ver más</button></div>':""):'<p class="empty">🦋 Aún no hay nada aquí.</p>'}
function fab(){$("add").hidden=!adm||cur==="ligas"}
function nv(){const w=cur===null?"home":cur==="ligas"?"lig":"";document.querySelectorAll("#nav [data-n]").forEach(b=>b.removeAttribute("aria-current"));const t=w&&document.querySelector('#nav [data-n="'+w+'"]');if(t)t.setAttribute("aria-current","page")}
function refresh(){mb();fab();nv();if(cur===null){home();if($("hq").value)hsearch()}else if(cur==="ligas")showLig(lgId,lgTab);else render()}

/* ---------- ventanas (hojas) ---------- */
const sheet=h=>{$("abody").innerHTML=h;$("aov").hidden=false;document.body.style.overflow="hidden"};
const closeSheet=()=>{$("aov").hidden=true;document.body.style.overflow=""};
const er=m=>{const e=$("a-e");if(e){e.textContent=m;e.hidden=false}};
const ERR='<p id="a-e" class="note" style="color:#c0392b" hidden></p>';
const CX='<button class="btn del" data-s="x" type="button">Cancelar</button>';
const rv=o=>{$("ov").hidden=!o;document.body.style.overflow=o?"hidden":"";if(o)$("rclose").focus()};
function busy(b){document.querySelectorAll("#abody .btn.pri").forEach(x=>{x.disabled=b})}

function loginSheet(){sheet(`<h2>Acceso de administrador</h2><p class="meta">Solo para quien administra la app.</p>
<label for="a-m">Correo</label><input id="a-m" type="email" inputmode="email" autocomplete="username" maxlength="120">
<label for="a-p">Contraseña</label><input id="a-p" type="password" autocomplete="current-password" maxlength="72">
<label class="chk"><input type="checkbox" id="a-sh"> Mostrar contraseña</label>${ERR}
<div class="row"><button class="btn pri" data-s="login" type="button">Entrar</button>${CX}</div>
<div class="row"><button class="btn del" data-s="forgot" type="button">Olvidé mi contraseña</button></div>`)}
function forgotSheet(){sheet(`<h2>Recuperar contraseña</h2><p class="meta">Escribe tu correo y te enviaremos un enlace para crear una contraseña nueva.</p>
<label for="a-m">Correo</label><input id="a-m" type="email" inputmode="email" autocomplete="email" maxlength="120">${ERR}
<p id="a-ok" class="warn" hidden>Si ese correo corresponde a una cuenta, recibirás un enlace en unos minutos. Revisa también la carpeta de spam.</p>
<div class="row"><button class="btn pri" data-s="send" type="button">Enviar enlace</button><button class="btn del" data-s="loginS" type="button">Volver</button></div>`)}
function pwSheet(){sheet(`<h2>Cambiar contraseña</h2>
<label for="a-p0">Contraseña actual</label><input id="a-p0" type="password" autocomplete="current-password" maxlength="72">
<label for="a-p">Contraseña nueva (mínimo 8 caracteres)</label><input id="a-p" type="password" autocomplete="new-password" maxlength="72">
<label for="a-p2">Repite la contraseña nueva</label><input id="a-p2" type="password" autocomplete="new-password" maxlength="72">
<label class="chk"><input type="checkbox" id="a-sh"> Mostrar contraseñas</label>${ERR}
<div class="row"><button class="btn pri" data-s="pw" type="button">Guardar contraseña</button>${CX}</div>`)}
function newPwSheet(){sheet(`<h2>Crea tu contraseña nueva</h2>
<label for="a-p">Contraseña nueva (mínimo 8 caracteres)</label><input id="a-p" type="password" autocomplete="new-password" maxlength="72">
<label for="a-p2">Repite la contraseña</label><input id="a-p2" type="password" autocomplete="new-password" maxlength="72">
<label class="chk"><input type="checkbox" id="a-sh"> Mostrar contraseñas</label>${ERR}
<div class="row"><button class="btn pri" data-s="newpw" type="button">Guardar contraseña</button></div>`)}
function accSheet(){sheet(`<h2>${adm?"Administrador":"Cuenta"}</h2>
${adm?`<p class="meta">${esc(ses&&ses.user?ses.user.email:"")}</p><div class="row"><button class="btn del" data-s="pwS" type="button">Cambiar contraseña</button><button class="btn del" data-s="out" type="button">Cerrar sesión</button></div>`:`<p class="meta">Aquí consultas anuncios, eventos y ligas. No necesitas cuenta.</p><div class="row"><button class="btn del" data-s="loginS" type="button">Acceso de administrador</button></div>`}
<div class="row"><button class="btn del" data-s="rules" type="button">Reglas y precauciones</button><a class="btn del" href="${supUrl()}" target="_blank" rel="noopener">Contactar a soporte</a></div>
<div class="row" style="margin-top:14px"><button class="btn pri" data-s="x" type="button">Cerrar</button></div>`)}
function mb(){$("menu").innerHTML=(adm?`<div class="who">Administrador</div><button type="button" data-m="pw">Cambiar contraseña</button><button type="button" data-m="out">Cerrar sesión</button>`:`<button type="button" data-m="login">Acceso de administrador</button>`)+`<a data-m="sup" href="${supUrl()}" target="_blank" rel="noopener">Contactar a soporte</a>`}
const mo=o=>{$("menu").hidden=!o;$("dots").setAttribute("aria-expanded",String(o))};

/* ---------- autenticación ---------- */
async function sess(s){ses=s;adm=false;if(s){const r=await sb.rpc("is_admin");adm=r.data===true}}
const okPw=(n,r)=>{if(n.length<8)return"La contraseña nueva debe tener al menos 8 caracteres.";if(n!==r)return"Las contraseñas no coinciden.";return""};
async function doLogin(){const em=$("a-m").value.trim(),pw=$("a-p").value;if(!em||!pw)return er("Escribe tu correo y tu contraseña.");
  busy(true);const{data,error}=await sb.auth.signInWithPassword({email:em,password:pw});
  if(error){busy(false);return er("Correo o contraseña incorrectos.")}
  await sess(data.session);
  if(!adm){await sb.auth.signOut();await sess(null);busy(false);return er("Esta cuenta no tiene permisos de administrador.")}
  closeSheet();await reload()}
async function doLogout(){closeSheet();await sb.auth.signOut();await sess(null);await reload()}
async function doSend(){const em=$("a-m").value.trim();if(!/^\S+@\S+\.\S+$/.test(em))return er("Escribe un correo válido.");
  busy(true);await sb.auth.resetPasswordForEmail(em,{redirectTo:appUrl()});busy(false);$("a-e").hidden=true;$("a-ok").hidden=false}
async function doPw(){const c=$("a-p0").value,n=$("a-p").value,r=$("a-p2").value;
  if(!c||!n||!r)return er("Completa los tres campos.");const m=okPw(n,r);if(m)return er(m);if(n===c)return er("La contraseña nueva debe ser distinta a la actual.");
  busy(true);const v=await sb.auth.signInWithPassword({email:ses.user.email,password:c});
  if(v.error){busy(false);return er("La contraseña actual es incorrecta.")}
  const u=await sb.auth.updateUser({password:n});busy(false);
  if(u.error)return er("No se pudo cambiar la contraseña: "+u.error.message);
  sheet('<h2>Listo</h2><p class="meta">Tu contraseña se actualizó.</p><div class="row"><button class="btn pri" data-s="x" type="button">Cerrar</button></div>')}
async function doNewPw(){const n=$("a-p").value,r=$("a-p2").value,m=okPw(n,r);if(m)return er(m);
  busy(true);const u=await sb.auth.updateUser({password:n});busy(false);
  if(u.error)return er("No se pudo cambiar la contraseña: "+u.error.message);
  const s=await sb.auth.getSession();await sess(s.data.session);history.replaceState(null,"",appUrl());closeSheet();await reload()}

/* ---------- formulario del administrador ---------- */
function buildForm(){
  $("form").innerHTML='<h3 id="f-h">Publicar</h3><label for="f-cat">Categoría</label><select id="f-cat">'+Object.entries(CATS).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join("")+'</select>'
   +FD.map(([k,ty])=>`<div id="g-${k}"><label for="f-${k}" id="l-${k}"></label>${ty==="textarea"?`<textarea id="f-${k}" rows="3" maxlength="1500"></textarea>`:`<input id="f-${k}" type="${ty==="tel"?"tel":ty==="datetime-local"?"datetime-local":"text"}" ${ty==="tel"?'inputmode="numeric" maxlength="10"':'maxlength="'+(k==="t"?120:k==="dir"?160:60)+'"'}>`}</div>`).join("")
   +'<div id="g-ph"><label for="f-ph" id="l-ph"></label><input id="f-ph" type="file" accept="image/*" multiple><div id="f-prev" class="prev"></div></div><p id="err" class="note" style="color:#c0392b" hidden></p><div class="row"><button class="btn pri" id="save" type="button">Guardar</button><button class="btn del" id="cancel" type="button">Cancelar</button></div>';
  $("f-cat").addEventListener("change",fx);
  $("f-ph").addEventListener("change",addPhotos);
  $("f-prev").addEventListener("click",e=>{const b=e.target.closest("[data-rf]");if(!b)return;fotos.splice(+b.dataset.rf,1);pv()});
  $("save").onclick=saveListing;
  $("cancel").onclick=()=>{editId=null;$("form").classList.remove("open")};
}
function fx(){const c=$("f-cat").value,cf=CFG[c];
  $("f-h").textContent=(editId?"Editar ":"Publicar en ")+CATS[c].n;
  FD.forEach(([k])=>{const on=k==="t"||k==="d"||cf.show.includes(k);$("g-"+k).hidden=!on;if(on)$("l-"+k).textContent=lab(c,k)+(cf.req.includes(k)?"":" (opcional)")});
  $("l-ph").textContent=(c==="negocios"?"Fotos del negocio":c==="venta"?"Fotos de lo que vendes":"Fotos")+(cf.ph?" (mínimo "+cf.ph+", hasta 5)":" (opcional, hasta 5)")}
function pv(){$("f-prev").innerHTML=fotos.map((f,k)=>`<div class="th"><img src="${esc(f.u)}" alt="Foto ${k+1}"><button type="button" data-rf="${k}" aria-label="Quitar foto ${k+1}">×</button></div>`).join("")}
function comp(file){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();
  im.onerror=()=>{URL.revokeObjectURL(u);no(new Error("img"))};
  im.onload=()=>{const k=Math.min(1,1280/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
    c.toBlob(b=>b?ok(b):no(new Error("blob")),"image/jpeg",.78)};im.src=u})}
async function addPhotos(e){const fs=[...e.target.files];e.target.value="";let extra=0;
  for(const f of fs){if(fotos.length>=5){extra++;continue}try{const b=await comp(f);fotos.push({p:null,b,u:URL.createObjectURL(b)})}catch(x){}}
  pv();if(extra)fe("El máximo es de 5 fotos. Se agregaron las primeras.");else $("err").hidden=true}
function fe(m){const e=$("err");e.textContent=m;e.hidden=false}
function openForm(it){
  const k=it?it.cat:(cur&&CATS[cur]?cur:"negocios");
  if(cur!==k)show(k);
  editId=it?it.id:null;$("f-cat").value=k;
  const v=it||{};
  [["t",v.t],["d",v.d],["x",v.x],["vn",v.vn],["w",v.w],["tel",v.tel],["dir",v.dir],["lc",v.lc],["ev",v.ev?lt(v.ev):""]].forEach(([f,val])=>$("f-"+f).value=val||"");
  fotos=it?it.ph.map((p,i)=>({p,b:null,u:it.f[i]})):[];oldPh=it?it.ph.slice():[];pv();
  $("err").hidden=true;fx();$("save").textContent=it?"Guardar cambios":"Publicar";
  $("form").classList.add("open");$("form").scrollIntoView({behavior:"smooth"})}
async function saveListing(){
  if(busyF)return;const c=$("f-cat").value,cf=CFG[c],g=k=>$("f-"+k).value.trim();
  const raw={t:g("t"),d:g("d"),x:g("x"),vn:g("vn"),w:gd(g("w")),tel:gd(g("tel")),dir:g("dir"),lc:g("lc"),ev:g("ev")};
  const v={};["t","d","x","vn","w","tel","dir","lc","ev"].forEach(k=>v[k]=(k==="t"||k==="d"||cf.show.includes(k))?raw[k]:"");
  const miss=cf.req.filter(k=>!v[k]);if(miss.length)return fe("Falta completar: "+miss.map(k=>lab(c,k).split(":")[0]).join(", ")+".");
  for(const k of ["w","tel"])if(v[k]&&v[k].length!==10)return fe("El "+(k==="w"?"WhatsApp":"teléfono")+" debe tener 10 dígitos.");
  if(v.ev&&isNaN(new Date(v.ev)))return fe("La fecha del evento no es válida.");
  if(fotos.length<cf.ph)return fe("Agrega al menos "+cf.ph+" foto"+(cf.ph>1?"s":"")+".");
  busyF=true;$("save").disabled=true;$("save").textContent="Guardando...";
  try{
    const paths=[],fresh=[];
    for(const f of fotos){if(f.p)paths.push(f.p);else{const p=crypto.randomUUID()+".jpg",r=await sb.storage.from("photos").upload(p,f.b,{contentType:"image/jpeg"});if(r.error)throw r.error;paths.push(p);fresh.push(p)}}
    const row={category:c,title:v.t,details:v.d||null,price:v.x||null,seller:v.vn||null,whatsapp:v.w||null,phone:v.tel||null,address:v.dir||null,location:v.lc||null,event_at:v.ev?new Date(v.ev).toISOString():null,photos:paths};
    const r=editId?await sb.from("listings").update(row).eq("id",editId):await sb.from("listings").insert(row);
    if(r.error){if(fresh.length)sb.storage.from("photos").remove(fresh);throw r.error}
    const gone=oldPh.filter(p=>!paths.includes(p));if(gone.length)sb.storage.from("photos").remove(gone);
    editId=null;$("form").classList.remove("open");await load();show(c);
  }catch(e){console.error(e);fe("No se pudo guardar: "+(e.message||"error desconocido"))}
  busyF=false;$("save").disabled=false;$("save").textContent=editId?"Guardar cambios":"Publicar"}

/* ---------- acciones de administrador sobre anuncios ---------- */
const find=id=>L.find(x=>x.id===id);
function confirmDel(id){const i=find(id);if(!i)return;sheet(`<h2>¿Borrar anuncio?</h2><p class="meta">${esc(i.t)}</p><p>Se borra para siempre. Si solo quieres que no se vea, usa Ocultar.</p><div class="row"><button class="btn pri" data-s="del" data-id="${esc(id)}" type="button">Sí, borrar</button>${CX}</div>`)}
async function doDel(id){const i=find(id);busy(true);const r=await sb.from("listings").delete().eq("id",id);
  if(r.error){busy(false);return sheet(`<h2>No se pudo borrar</h2><p class="meta">${esc(r.error.message)}</p><div class="row"><button class="btn pri" data-s="x" type="button">Cerrar</button></div>`)}
  if(i&&i.ph.length)sb.storage.from("photos").remove(i.ph);closeSheet();await reload()}
async function doVis(id){const i=find(id);if(!i)return;const r=await sb.from("listings").update({visible:!i.vis}).eq("id",id);if(!r.error)await reload()}
function pinSheet(id){const i=find(id);if(!i)return;sheet(`<h2>Destacar anuncio</h2><p class="meta">${esc(i.t)}</p>
<label for="p-d">Vigencia</label><select id="p-d"><option value="7">7 días</option><option value="15">15 días</option><option value="30" selected>30 días</option></select>
<label for="p-c">Cliente (opcional, solo tú lo ves)</label><input id="p-c" maxlength="80">
<label for="p-m">Monto cobrado en pesos (opcional)</label><input id="p-m" inputmode="decimal" maxlength="8" placeholder="Ej. 99">${ERR}
<div class="row"><button class="btn pri" data-s="pin" data-id="${esc(id)}" type="button">★ Destacar</button>${CX}</div>`)}
async function doPin(id){const m=$("p-m").value.trim().replace(",","."),amt=m===""?0:parseFloat(m);
  if(isNaN(amt)||amt<0)return er("Escribe un monto válido, o déjalo vacío.");
  busy(true);const days=parseInt($("p-d").value,10);
  const f=await sb.from("featured").insert({listing_id:id,ends_at:new Date(Date.now()+days*864e5).toISOString()}).select().single();
  if(f.error){busy(false);return er("No se pudo destacar: "+f.error.message)}
  const inc=await sb.from("featured_income").insert({featured_id:f.data.id,listing_id:id,client:$("p-c").value.trim()||null,amount:amt});
  if(inc.error)console.error(inc.error);closeSheet();await reload()}
async function doUnpin(id){const r=await sb.from("featured").update({active:false}).eq("listing_id",id).eq("active",true);if(!r.error)await reload()}
function featAdmin(){const now=Date.now(),tot=INC.reduce((s,x)=>s+Number(x.amount||0),0);
  const rows=[...FE].sort((a,b)=>new Date(b.starts_at)-new Date(a.starts_at)).map(f=>{const it=find(f.listing_id),act=f.active&&new Date(f.ends_at)>now,d=Math.ceil((new Date(f.ends_at)-now)/864e5),ins=INC.filter(x=>x.featured_id===f.id);
    return `<div class="mine"><b>${esc(it?it.t:"(anuncio no disponible)")}</b><span>${act?"Activo, vence en "+d+" día"+(d===1?"":"s"):(f.active?"Vencido":"Quitado")}${ins.map(x=>(x.client?" · "+esc(x.client):"")+(Number(x.amount)?" · $"+Number(x.amount):"")).join("")}</span>${act?`<div class="row"><button class="btn del" type="button" data-s="unpin" data-id="${esc(f.listing_id)}">Quitar destacado</button></div>`:""}</div>`}).join("");
  sheet(`<h2>Destacados</h2><p class="meta">Total registrado: <b>$${tot.toLocaleString("es-MX")}</b></p>${rows||'<p class="meta">Aún no hay destacados. Fija uno con el botón "★ Destacar" en cualquier anuncio.</p>'}<div class="row" style="margin-top:14px"><button class="btn pri" data-s="x" type="button">Cerrar</button></div>`)}

/* ---------- ligas (lectura pública) ---------- */
function showLig(id,tab){lgId=id||null;if(tab)lgTab=tab;cur="ligas";nv();fab();$("home").hidden=true;$("cat").hidden=true;$("lg").hidden=false;window.scrollTo(0,0);
  if(!lgId){$("ltitle").textContent="Ligas de fútbol";$("lback").textContent="‹ Inicio";
    $("lbody").innerHTML=LG.length?'<p class="meta" style="margin-top:14px">Elige una liga:</p>'+LG.map(l=>`<button class="sub" type="button" data-lg="${esc(l.id)}"><span>${esc(l.section)}</span><span>›</span></button>`).join(""):'<p class="empty">Todavía no hay ligas.</p>';return}
  const lg=LG.find(x=>x.id===lgId);if(!lg){showLig(null);return}
  $("ltitle").textContent=lg.section;$("lback").textContent="‹ Ligas";
  if(!LGD||LGD.id!==lgId){$("lbody").innerHTML='<p class="empty">Cargando...</p>';ldLeague(lg);return}
  paintLig(lg)}
async function ldLeague(lg){
  try{const t=await sb.from("teams").select("*").eq("league_id",lg.id),m=await sb.from("matches").select("*").eq("league_id",lg.id).order("round");
    if(t.error||m.error)throw(t.error||m.error);
    const ids=t.data.map(x=>x.id),mi=m.data.map(x=>x.id);
    const p=ids.length?await sb.from("players").select("*").in("team_id",ids):{data:[]},e=mi.length?await sb.from("match_events").select("*").in("match_id",mi):{data:[]};
    if(p.error||e.error)throw(p.error||e.error);
    LGD={id:lg.id,teams:t.data,matches:m.data,players:p.data,events:e.data}}
  catch(x){console.error(x);$("lbody").innerHTML='<p class="empty">No se pudo cargar la liga. Revisa tu conexión.</p>';return}
  if(lgId===lg.id)paintLig(lg)}
function stand(D,R){const m={};D.teams.forEach(t=>m[t.id]={e:t.name,pg:0,pe:0,pp:0,gf:0,gc:0});
  D.matches.filter(x=>x.status==="jugado"&&m[x.home_team]&&m[x.away_team]).forEach(x=>{const a=x.home_goals,b=x.away_goals,h=m[x.home_team],v=m[x.away_team];h.gf+=a;h.gc+=b;v.gf+=b;v.gc+=a;if(a>b){h.pg++;v.pp++}else if(a<b){v.pg++;h.pp++}else{h.pe++;v.pe++}});
  const r=Object.assign({win:3,draw:1,loss:0},R||{});
  return Object.values(m).map(x=>({...x,pj:x.pg+x.pe+x.pp,dg:x.gf-x.gc,pts:x.pg*r.win+x.pe*r.draw+x.pp*r.loss})).sort((a,b)=>b.pts-a.pts||b.dg-a.dg||b.gf-a.gf||a.e.localeCompare(b.e))}
function agg(D,f){const T=Object.fromEntries(D.teams.map(t=>[t.id,t.name])),P=Object.fromEntries(D.players.map(p=>[p.id,p.name])),o={};
  D.events.filter(f).forEach(x=>{const nm=(x.player_id&&P[x.player_id])||x.player_name||"Sin nombre",k=(x.player_id||nm.toLowerCase())+"|"+x.team_id;o[k]=o[k]||{p:nm,e:T[x.team_id]||"?",g:0,a:0,r:0};if(x.kind==="gol")o[k].g++;else if(x.kind==="amarilla")o[k].a++;else o[k].r++});return Object.values(o)}
function paintLig(lg){const D=LGD,T=[["tabla","Tabla general"],["goleo","Goleo"],["tarj","Tarjetas"],["cal","Calendario"]];let h="";
  if(lgTab==="tabla"){const r=stand(D,lg.rules);h=r.length?`<div class="tw"><table><thead><tr><th>#</th><th class="l">Equipo</th><th>PJ</th><th>PG</th><th>PE</th><th>PP</th><th>GF</th><th>GC</th><th>DG</th><th>PTS</th></tr></thead><tbody>${r.map((x,i)=>`<tr><td>${i+1}</td><td class="l">${esc(x.e)}</td><td>${x.pj}</td><td>${x.pg}</td><td>${x.pe}</td><td>${x.pp}</td><td>${x.gf}</td><td>${x.gc}</td><td>${x.dg>0?"+":""}${x.dg}</td><td><b>${x.pts}</b></td></tr>`).join("")}</tbody></table></div>`:'<p class="empty">Todavía no hay equipos.</p>'}
  else if(lgTab==="goleo"){const g=agg(D,x=>x.kind==="gol").sort((a,b)=>b.g-a.g||a.p.localeCompare(b.p)).slice(0,20);h=g.length?`<div class="tw"><table><thead><tr><th>#</th><th class="l">Jugador</th><th class="l">Equipo</th><th>Goles</th></tr></thead><tbody>${g.map((x,i)=>`<tr><td>${i+1}</td><td class="l">${esc(x.p)}</td><td class="l">${esc(x.e)}</td><td><b>${x.g}</b></td></tr>`).join("")}</tbody></table></div>`:'<p class="empty">Aún no hay goles registrados.</p>'}
  else if(lgTab==="tarj"){const c=agg(D,x=>x.kind!=="gol").sort((a,b)=>b.r-a.r||b.a-a.a||a.p.localeCompare(b.p));h=c.length?`<div class="tw"><table><thead><tr><th class="l">Jugador</th><th class="l">Equipo</th><th><span class="ca" title="Amarillas"></span></th><th><span class="cr" title="Rojas"></span></th></tr></thead><tbody>${c.map(x=>`<tr><td class="l">${esc(x.p)}</td><td class="l">${esc(x.e)}</td><td>${x.a}</td><td>${x.r}</td></tr>`).join("")}</tbody></table></div>`:'<p class="empty">Aún no hay tarjetas registradas.</p>'}
  else{const TN=Object.fromEntries(D.teams.map(t=>[t.id,t.name])),rs=[...new Set(D.matches.map(m=>m.round))].sort((a,b)=>a-b),ST={pospuesto:"Pospuesto",suspendido:"Suspendido",no_presentado:"No se presentó"};
    h=rs.length?rs.map(r=>`<div class="card" style="--cc:#2e7d32"><div class="tag">Jornada ${r}</div>${D.matches.filter(m=>m.round===r).map(m=>`<div class="mt"><span>${esc(TN[m.home_team])}</span><b>${m.status==="jugado"?m.home_goals+" - "+m.away_goals:(ST[m.status]||(m.kickoff?new Date(m.kickoff).toLocaleTimeString("es-MX",{hour:"2-digit",minute:"2-digit"}):"vs"))}</b><span>${esc(TN[m.away_team])}</span></div>${m.kickoff?`<p class="meta" style="text-align:center;margin:0 0 6px">${esc(fdt(m.kickoff))}</p>`:""}`).join("")}</div>`).join(""):'<p class="empty">Todavía no hay partidos.</p>'}
  $("lbody").innerHTML=`<h3 class="lname">${esc(lg.name)}</h3>${adm?'<p class="note" style="margin-top:0">Modo administrador: la captura de equipos y resultados se conecta el miércoles.</p>':""}<div class="pills">${T.map(([k,n])=>`<button type="button" data-lt="${k}" aria-pressed="${k===lgTab}">${n}</button>`).join("")}</div>`+h}

/* ---------- eventos de la interfaz ---------- */
$("bunting").innerHTML="<span></span>".repeat(24);
$("grid").addEventListener("click",e=>{const b=e.target.closest("[data-k]");if(!b)return;if(b.dataset.k==="ligas")showLig();else show(b.dataset.k)});
["feat","hoy"].forEach(id=>$(id).addEventListener("click",e=>{if(e.target.closest("[data-cta]")){sheet('<h2>Anuncia en destacados</h2><p class="meta">Tu negocio, venta o evento aparece primero en su categoría y en la pantalla de inicio, donde todos lo ven.</p><p>Pregunta por precios y vigencia con el administrador.</p><div class="row" style="margin-top:14px"><a class="btn wa" href="'+supUrl()+'" target="_blank" rel="noopener">Escribir por WhatsApp</a><button class="btn pri" data-s="x" type="button">Cerrar</button></div>');return}
  const b=e.target.closest("[data-k]");if(b)show(b.dataset.k)}));
$("hq").addEventListener("input",hsearch);
$("hres").addEventListener("click",listClick);
$("back").onclick=()=>show(null);
$("lback").onclick=()=>{if(lgId)showLig(null);else show(null)};
$("q").addEventListener("input",()=>{lim=20;render()});
$("lbody").addEventListener("click",e=>{const a=e.target.closest("[data-lg]");if(a){showLig(a.dataset.lg,"tabla");return}const t=e.target.closest("[data-lt]");if(t)showLig(lgId,t.dataset.lt)});
function listClick(e){
  if(e.target.closest("#more")){lim+=20;render();return}
  const b=e.target.closest("[data-a]");if(!b||!adm)return;const id=b.dataset.id,a=b.dataset.a;
  if(a==="edit"){const i=find(id);if(i)openForm(i)}else if(a==="vis")doVis(id);else if(a==="pin")pinSheet(id);else if(a==="unpin")doUnpin(id);else if(a==="del")confirmDel(id)}
$("list").addEventListener("click",listClick);
$("add").onclick=()=>{if(adm)openForm(null)};
$("rules").onclick=()=>rv(true);$("rclose").onclick=()=>rv(false);
$("ov").addEventListener("click",e=>{if(e.target.id==="ov")rv(false)});
$("aov").addEventListener("click",e=>{if(e.target.id==="aov")closeSheet()});
$("dots").onclick=e=>{e.stopPropagation();mo($("menu").hidden)};
$("menu").addEventListener("click",e=>{const t=e.target.closest("[data-m]");if(!t)return;mo(false);const m=t.dataset.m;if(m==="sup")return;if(m==="login")loginSheet();else if(m==="pw")pwSheet();else if(m==="out")doLogout()});
document.addEventListener("click",e=>{if(!e.target.closest("#menu")&&!e.target.closest("#dots"))mo(false);if(e.target.closest("#retry"))reload()});
addEventListener("keydown",e=>{if(e.key==="Escape"){rv(false);closeSheet();mo(false)}});
$("fadm-b").onclick=()=>{if(adm)featAdmin()};
$("nav").addEventListener("click",e=>{const b=e.target.closest("[data-n]");if(!b)return;const n=b.dataset.n;
  if(n==="home")show(null);else if(n==="find"){show(null);$("hq").focus();$("hq").scrollIntoView({block:"center"})}else if(n==="lig")showLig();else if(n==="acc")accSheet()});
$("abody").addEventListener("change",e=>{if(e.target.id==="a-sh"){const ty=e.target.checked?"text":"password";["a-p0","a-p","a-p2"].forEach(i=>{const f=$(i);if(f)f.type=ty})}});
$("abody").addEventListener("click",e=>{const t=e.target.closest("[data-s]");if(!t)return;const s=t.dataset.s,id=t.dataset.id;
  if(s==="x")closeSheet();else if(s==="login")doLogin();else if(s==="loginS")loginSheet();else if(s==="forgot")forgotSheet();else if(s==="send")doSend();
  else if(s==="pw")doPw();else if(s==="pwS")pwSheet();else if(s==="newpw")doNewPw();else if(s==="out")doLogout();else if(s==="rules"){closeSheet();rv(true)}
  else if(s==="del"&&adm)doDel(id);else if(s==="pin"&&adm)doPin(id);else if(s==="unpin"&&adm){closeSheet();doUnpin(id)}});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&Date.now()-lastLoad>120000&&$("aov").hidden&&!$("form").classList.contains("open"))reload()});
sb.auth.onAuthStateChange(ev=>{if(ev==="PASSWORD_RECOVERY")setTimeout(newPwSheet,0)});

/* ---------- arranque ---------- */
buildForm();mb();home();
(async()=>{
  try{const s=await sb.auth.getSession();await sess(s.data.session)}catch(e){console.error(e)}
  await load();refresh()})();
