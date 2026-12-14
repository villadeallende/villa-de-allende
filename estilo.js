"use strict";
/* Compartir un anuncio como imagen (tarjeta lista para WhatsApp, Estados o Instagram). */
async function loadImg(u){try{const r=await fetch(u,{mode:"cors"});if(!r.ok)return null;return await createImageBitmap(await r.blob())}catch(e){return null}}
function wrapTxt(c,t,x,y,w,lh,max){const ws=String(t).split(/\s+/);let l="",n=0;for(const p of ws){const tt=l?l+" "+p:p;if(c.measureText(tt).width>w&&l){c.fillText(l,x,y);y+=lh;l=p;if(++n>=max-1)break}else l=tt}
  if(l){let s=l;while(c.measureText(s).width>w&&s.length>1)s=s.slice(0,-1);c.fillText(s+(s!==l?"…":""),x,y);y+=lh}return y}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
async function cardImage(i){
  try{await Promise.all([document.fonts.load("800 60px Nunito"),document.fonts.load("800 60px Fraunces")])}catch(e){}
  const W=1080,H=1350,cv=document.createElement("canvas");cv.width=W;cv.height=H;const c=cv.getContext("2d");
  const col=(CATS[i.cat]&&CATS[i.cat].bg)||"#213f37";
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,col);g.addColorStop(1,"#213f37");c.fillStyle=g;c.fillRect(0,0,W,H);
  c.fillStyle="#fff";rr(c,50,50,980,1250,48);c.fill();
  const im=i.f[0]?await loadImg(i.f[0]):null,px=80,py=80,pw=920,ph=720;
  c.save();rr(c,px,py,pw,ph,32);c.clip();
  if(im){const s=Math.max(pw/im.width,ph/im.height),w=im.width*s,h=im.height*s;c.drawImage(im,px+(pw-w)/2,py+(ph-h)/2,w,h)}else{c.fillStyle=col;c.fillRect(px,py,pw,ph);c.fillStyle="rgba(255,255,255,.9)";c.font="800 120px Nunito";c.textAlign="center";c.fillText(CATS[i.cat].n,W/2,py+ph/2+40);c.textAlign="left"}
  c.restore();
  c.font="800 34px Nunito";const cat=CATS[i.cat].n.toUpperCase(),cw=c.measureText(cat).width+48;c.fillStyle=col;rr(c,px,py+ph+36,cw,56,28);c.fill();c.fillStyle="#fff";c.fillText(cat,px+24,py+ph+75);
  c.fillStyle="#22303a";c.font="800 62px Nunito";let y=wrapTxt(c,i.t,px,py+ph+170,pw,72,2);
  if(i.x){c.fillStyle="#b9592b";c.font="800 76px Fraunces, Georgia, serif";c.fillText(i.x,px,y+34);y+=100}
  const loc=[i.lc,i.dir].filter(Boolean).join(" · ");if(loc){c.fillStyle="#66727b";c.font="600 38px Nunito";wrapTxt(c,loc,px,y+20,pw,46,1)}
  c.fillStyle="#f3f4ef";c.fillRect(50,1180,980,120);
  c.fillStyle="#22303a";c.font="800 40px Nunito";c.fillText("Villa de Allende",80,1237);c.fillStyle="#66727b";c.font="600 30px Nunito";c.fillText("Directorio de la comunidad",80,1276);
  c.fillStyle="#dea651";rr(c,720,1204,280,72,36);c.fill();c.fillStyle="#22303a";c.font="800 32px Nunito";c.textAlign="center";c.fillText("Verlo en la app",860,1250);c.textAlign="left";
  return await new Promise(r=>cv.toBlob(r,"image/jpeg",.9))}
async function shareCard(i,txt){
  const text=txt||(i.t+"\nVisto en Villa de Allende: "+appUrl());
  try{const b=await cardImage(i);if(b){const f=new File([b],"villa-de-allende.jpg",{type:"image/jpeg"});
    if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text});return}}}
  catch(e){if(e&&e.name==="AbortError")return;console.error(e)}
  window.open("https://wa.me/?text="+encodeURIComponent(text),"_blank","noopener")}
