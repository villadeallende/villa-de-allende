/* Términos y condiciones + Aviso de privacidad.
   >>> Antes de lanzar: completa RESPONSABLE y CORREO (y revisa con un abogado). <<< */
const LEGAL={
  responsable:"VILLACORP",
  correo:"solucionestecnolife@gmail.com",
  whatsapp:"56 5341 7410",
  lugar:"Villa de Allende, Estado de México",
  fecha:"14 de diciembre de 2026",
  version:"2026-12-14"
};
const LG_TXT={
terms:()=>`<h2>Términos y condiciones</h2><p class="meta">Última actualización: ${LEGAL.fecha}</p>
<h3>1. Qué es esta app</h3>
<p>“Villa de Allende” es un directorio comunitario gratuito donde puedes consultar negocios, emprendimientos locales, anuncios de compra y venta, ofertas de empleo, eventos y ligas de fútbol de Villa de Allende, Estado de México. Es operada por ${LEGAL.responsable} (en adelante, “el administrador”).</p>
<p class="warn">La app solo pone en contacto a las personas. No vende, compra, contrata ni garantiza nada. Cada trato es responsabilidad exclusiva de quienes lo hacen.</p>
<h3>2. Quién puede usarla</h3>
<ul><li>Consultar la información es libre y no requiere cuenta.</li><li>Para publicar necesitas una cuenta y ser mayor de 18 años.</li><li>Debes dar datos verdaderos y mantener tu contraseña en secreto. Todo lo que se haga con tu cuenta es tu responsabilidad.</li></ul>
<h3>3. Quién publica qué</h3>
<ul><li><b>Negocios, Hecho en Villa de Allende, Eventos y Destacados:</b> solo los publica el administrador.</li><li><b>Compra y venta y Bolsa de trabajo:</b> cualquier persona con cuenta. Solo tú y el administrador pueden editar o borrar tus anuncios.</li><li>Hay un máximo de 3 anuncios activos por categoría y 5 publicaciones por día por persona, y de 1 a 5 fotos por anuncio.</li></ul>
<h3>4. Lo que no se permite</h3>
<ul><li>Armas, drogas, productos robados, animales protegidos, contenido para adultos o ilegal.</li><li>Ofertas engañosas, estafas, empleos que pidan dinero para contratar, o suplantar a otra persona.</li><li>Insultos, acoso, discriminación o amenazas.</li><li>Publicar datos personales de otras personas sin su permiso, o fotos que no sean tuyas o de lo que ofreces.</li><li>Spam, publicidad repetida, o intentar dañar, vulnerar o saturar la app.</li></ul>
<h3>5. Revisión y retiro de contenido</h3>
<p>Los anuncios se publican de inmediato y el administrador los revisa después. Cualquier persona con cuenta puede reportar un anuncio con el botón “Reportar”; los reportes no ocultan el anuncio por sí solos, los revisa el administrador. El administrador puede ocultar o borrar contenido y suspender cuentas que incumplan estos términos, con o sin aviso previo.</p>
<h3>6. Tu contenido</h3>
<p>Tú conservas la propiedad de lo que publicas. Al publicar, nos autorizas, de forma gratuita, a mostrarlo dentro de la app y a generar imágenes para compartirlo (por ejemplo por WhatsApp). Declaras que tienes derecho a publicarlo y que no infringe derechos de terceros.</p>
<h3>7. Anuncios Destacados</h3>
<p>Los espacios Destacados pueden tener costo y se acuerdan directamente con el administrador. Aparecer como destacado no implica que el administrador recomiende o garantice el negocio.</p>
<h3>8. Responsabilidad</h3>
<ul><li>No verificamos a las personas ni lo que ofrecen, y no garantizamos que la información sea exacta, completa o actual.</li><li>No somos parte de las compras, ventas, contrataciones ni acuerdos entre usuarios y no respondemos por pérdidas, daños o conflictos derivados de ellos, en la medida permitida por la ley.</li><li>La app se ofrece “como está”, sin garantía de que funcione sin interrupciones o errores.</li><li>Toma las precauciones de “Reglas y precauciones”: no envíes dinero por adelantado a desconocidos y reúnete en lugares públicos.</li></ul>
<h3>9. Cambios y cierre</h3>
<p>Podemos modificar estos términos, la app o sus funciones, o dejar de ofrecerla. Si hay cambios importantes avisaremos dentro de la app. Seguir usándola significa que aceptas la versión vigente.</p>
<h3>10. Ley aplicable y contacto</h3>
<p>Estos términos se rigen por las leyes de México. Para cualquier controversia, las partes se someten a los tribunales competentes del Estado de México. Dudas, reportes o solicitudes: ${LEGAL.correo} o WhatsApp ${LEGAL.whatsapp}.</p>
<p class="meta">Consulta también el Aviso de privacidad.</p>`,
priv:()=>`<h2>Aviso de privacidad</h2><p class="meta">Última actualización: ${LEGAL.fecha}</p>
<h3>1. Quién es el responsable</h3>
<p>${LEGAL.responsable}, con domicilio en ${LEGAL.lugar}, es responsable del tratamiento de tus datos personales conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares. Contacto: ${LEGAL.correo} o WhatsApp ${LEGAL.whatsapp}.</p>
<h3>2. Qué datos recabamos</h3>
<ul><li><b>Al crear tu cuenta:</b> nombre, número de WhatsApp, correo electrónico y contraseña. La contraseña se guarda cifrada; ni el administrador puede verla.</li><li><b>Al publicar un anuncio:</b> lo que tú escribas y subas (título, descripción, precio, fotos, ubicación o colonia, WhatsApp o teléfono). <b>Esta información es pública</b> para cualquier persona que use la app.</li><li><b>Al reportar un anuncio:</b> el motivo, tu comentario opcional y qué cuenta lo envió (solo lo ve el administrador).</li><li><b>Datos técnicos mínimos:</b> los necesarios para mantener tu sesión y la seguridad del servicio (por ejemplo, dirección IP y tipo de dispositivo en registros del proveedor).</li></ul>
<p>No pedimos datos personales sensibles (salud, religión, origen étnico, ideología, vida sexual, etc.). Te pedimos no publicarlos. La app está dirigida a mayores de 18 años.</p>
<h3>3. Para qué los usamos</h3>
<p><b>Finalidades necesarias:</b></p>
<ul><li>Crear y administrar tu cuenta y mantener tu sesión.</li><li>Permitirte publicar, editar y borrar tus anuncios, y mostrarlos al público.</li><li>Enviarte correos de confirmación de cuenta y de recuperación de contraseña.</li><li>Revisar reportes, moderar contenido y prevenir fraudes o abusos.</li><li>Atender tus dudas y solicitudes de soporte.</li></ul>
<p><b>Finalidades adicionales:</b> no usamos tus datos para publicidad ni los vendemos. Si algún día quisiéramos usarlos para otro fin, te lo informaremos y pediremos tu consentimiento.</p>
<h3>4. Con quién los compartimos</h3>
<ul><li><b>Proveedores que nos prestan el servicio</b> y tratan datos por nuestra cuenta: Supabase (base de datos, cuentas y almacenamiento de fotos), GitHub Pages (alojamiento del sitio) y el servicio de envío de correos. Algunos operan servidores fuera de México.</li><li><b>El público:</b> lo que publicas en tus anuncios, incluidos tu WhatsApp o teléfono si los pones ahí.</li><li><b>Autoridades:</b> cuando una ley o resolución lo exija.</li></ul>
<p>Fuera de esto, no compartimos tus datos con terceros.</p>
<h3>5. Tus derechos (ARCO)</h3>
<p>Puedes <b>acceder</b> a tus datos, <b>rectificarlos</b>, <b>cancelarlos</b> u <b>oponerte</b> a su uso, y revocar tu consentimiento. Escríbenos a ${LEGAL.correo} o por WhatsApp al ${LEGAL.whatsapp} indicando tu nombre, el correo de tu cuenta y qué quieres hacer. Responderemos en los plazos que marca la ley. Para <b>borrar tu cuenta y tus datos</b> usa este mismo medio; al borrarla se eliminan también tus anuncios y fotos.</p>
<p>Si consideras que se vulneraron tus derechos, puedes acudir a la Secretaría Anticorrupción y Buen Gobierno, autoridad en la materia.</p>
<h3>6. Cuánto tiempo los conservamos</h3>
<p>Mientras tu cuenta esté activa y por el tiempo necesario para atender obligaciones legales o resolver abusos. Al cancelarla, se eliminan, salvo copias de seguridad temporales o información que la ley nos obligue a conservar.</p>
<h3>7. Seguridad</h3>
<p>Usamos conexiones cifradas, contraseñas cifradas y reglas de acceso para que cada persona solo pueda modificar lo suyo. Ningún sistema es 100% infalible; por eso te recomendamos usar una contraseña única y no compartirla.</p>
<h3>8. Almacenamiento en tu teléfono</h3>
<p>La app guarda en tu dispositivo solo lo necesario para mantener tu sesión (si marcas “Mantener sesión iniciada”). No usamos cookies de publicidad ni de rastreo.</p>
<h3>9. Cambios a este aviso</h3>
<p>Si cambia este aviso, lo publicaremos en la app con la nueva fecha y, si el cambio es importante, te avisaremos.</p>
<p class="meta">Consulta también los Términos y condiciones.</p>`};
function legalSheet(k){$("legalbody").innerHTML=LG_TXT[k]()+`<div class="row" style="margin-top:14px"><button class="btn pri" id="lclose" type="button">Entendido</button></div>`;$("lov").hidden=false;document.body.style.overflow="hidden";$("legalbody").scrollTop=0}
function legalClose(){$("lov").hidden=true;document.body.style.overflow=$("aov").hidden?"":"hidden"}
document.addEventListener("click",e=>{const a=e.target.closest("[data-legal]");if(a){e.preventDefault();legalSheet(a.dataset.legal);return}if(e.target.closest("#lclose")||e.target===$("lov"))legalClose()});
addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("lov").hidden)legalClose()});
