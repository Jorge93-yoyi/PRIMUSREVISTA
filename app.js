// ====== ÚNICO AJUSTE: pega aquí el ID de tu hoja de Google (lo que hay entre /d/ y /edit en la URL) ======
const SHEET_ID = '1WjAYyfAv4nJCBb-60kgGkFj3sxxy7kZ_6DNDFv2qqhQ';
// La hoja debe estar compartida como "Cualquiera con el enlace: lector". Pestañas: Config, Numeros, Articulos, Jornadas.

tailwind.config={theme:{extend:{colors:{'usc-navy':'#002b49','usc-navy-dark':'#001a2c','usc-blue-accent':'#0a4975','usc-gold':'#c5a059'},fontFamily:{serif:['Playfair Display','Georgia','serif'],sans:['Plus Jakarta Sans','system-ui','sans-serif']}}}};
// Convierte enlaces de Google Drive (compartir) en enlace de imagen directo
const img=u=>{const m=(u||'').match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]+)/);return m?`https://drive.google.com/thumbnail?id=${m[1]}&sz=w1200`:u};
const $=s=>document.querySelector(s);
const esc=s=>(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ai=(f,cl,alt='')=>`<img src="${f}" onerror="this.onerror=null;this.src='assets/${f}'" alt="${esc(alt)}" class="${cl}">`;
// Animación suave al hacer scroll (respeta "reducir movimiento")
function reveal(sel){if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
const st=document.createElement('style');st.textContent='.rv{opacity:0;transform:translateY(20px);transition:opacity .7s ease,transform .7s ease}.rv.in{opacity:1;transform:none}';document.head.appendChild(st);
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const t=e.target;t.classList.add('in');io.unobserve(t);setTimeout(()=>{t.classList.remove('rv','in');t.style.transitionDelay=''},1500)}}),{threshold:.1});
document.querySelectorAll(sel).forEach(el=>{el.style.transitionDelay=Math.min([...el.parentElement.children].indexOf(el),5)*90+'ms';el.classList.add('rv');io.observe(el)})}
function csv(t){let r=[],w=[],c='',q=false;for(let i=0;i<t.length;i++){const h=t[i];if(q){if(h=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=h}else if(h=='"')q=true;else if(h==','){w.push(c);c=''}else if(h=='\n'){w.push(c);r.push(w);w=[];c=''}else if(h!='\r')c+=h}if(c||w.length){w.push(c);r.push(w)}return r}
function tab(n){return new Promise((ok,no)=>{const f='_g'+Math.random().toString(36).slice(2),s=document.createElement('script'),t=setTimeout(()=>no(Error('tiempo agotado leyendo "'+n+'"')),12000);window[f]=r=>{clearTimeout(t);delete window[f];s.remove();if(r.status!='ok')return no(Error('pestaña "'+n+'" no encontrada'));const h=r.table.cols.map(c=>(c.label||'').trim().toLowerCase());ok(r.table.rows.map(w=>Object.fromEntries(h.map((k,i)=>{const c=w.c[i];return[k,c&&c.v!=null?String(c.f!=null?c.f:c.v).trim():'']}))).filter(o=>Object.values(o).some(v=>v)))};s.onerror=()=>{clearTimeout(t);no(Error('no se pudo leer "'+n+'"'))};s.src=`https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json;responseHandler:${f}&headers=1&_=${Date.now()}&sheet=${encodeURIComponent(n)}`;document.head.appendChild(s)})}
async function getCfg(){const o={};(await tab('Config')).forEach(r=>o[r.clave]=r.valor);return o}
const inl=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*(.+?)\*/g,'<em>$1</em>').replace(/\[(\d+)(?:[,–-][\d,–-]*)?\]/g,(m,n)=>`<a href="#ref-${n}" class="text-usc-navy font-bold hover:underline">${m}</a>`);
// Texto del artículo: "## Título" = sección numerada, "### " = subtítulo, "- " = lista, filas con | = tabla, resto = párrafo
function md(t){let n=0;return (t||'').split(/\n\s*\n/).map(b=>{b=b.trim();if(!b)return'';
if(b.startsWith('## ')){n++;return`<h3 class="font-serif text-xl font-bold text-usc-navy border-b border-slate-200 pb-2 pt-4"><span class="text-usc-gold font-mono text-base mr-1">${String(n).padStart(2,'0')}.</span>${inl(b.slice(3))}</h3>`}
if(b.startsWith('### '))return`<h4 class="font-serif font-bold text-base text-usc-navy">${inl(b.slice(4))}</h4>`;
if(/^[-*] /.test(b))return`<ul class="list-disc pl-5 text-sm text-slate-700 space-y-1">${b.split('\n').map(l=>`<li>${inl(l.replace(/^[-*] /,''))}</li>`).join('')}</ul>`;
if(b.includes('|')){const rows=b.split('\n').filter(l=>!/^[\s|:-]+$/.test(l)).map(l=>l.replace(/^\||\|$/g,'').split('|').map(x=>x.trim()));const h=rows.shift();return`<div class="overflow-x-auto border border-slate-200 rounded-lg shadow-xs my-4"><table class="w-full text-xs text-left text-slate-700"><thead class="bg-slate-100 uppercase font-semibold text-[11px]"><tr>${h.map(x=>`<th class="px-4 py-3">${inl(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr class="border-t border-slate-100">${r.map(x=>`<td class="px-4 py-2.5">${inl(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
return`<p class="text-sm text-slate-700 leading-relaxed">${inl(b).replace(/\n/g,'<br>')}</p>`}).join('')}
const authors=s=>(s||'').split(';').filter(Boolean).map(a=>{const m=a.trim().match(/^(.*?)\s*\((.*)\)$/);return m?{n:m[1],s:m[2]}:{n:a.trim(),s:''}});
// ===== Jornadas: utilidades compartidas por index.html y jornada.html =====
const toImg=img;
// Comparación sin mayúsculas ni tildes, para que "ARTÍCULOS ORIGINALES" y "Artículos originales" coincidan
const norm=s=>(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').trim().toLowerCase();
const hoy=new Date();hoy.setHours(0,0,0,0);
const MES3={ene:0,feb:1,mar:2,abr:3,may:4,jun:5,jul:6,ago:7,sep:8,set:8,oct:9,nov:10,dic:11};
const pf=s=>{s=norm(s);let m;
  if(m=s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/))return new Date(+m[1],m[2]-1,+m[3]);
  if(m=s.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/)){let d=+m[1],mo=+m[2];if(mo>12&&d<=12)[d,mo]=[mo,d];return new Date(+m[3],mo-1,d)}
  if(m=s.match(/date\((\d{4}),(\d{1,2}),(\d{1,2})/))return new Date(+m[1],+m[2],+m[3]);
  if(m=s.match(/(\d{1,2})\s+(?:de\s+)?([a-z]+)(?:\s+(?:de\s+)?(\d{4}))?/)){const k=m[2].slice(0,3);if(k in MES3)return new Date(m[3]?+m[3]:hoy.getFullYear(),MES3[k],+m[1])}
  // Solo mes y año ("febrero 2027"): cuenta como el último día del mes, así pasa a "Finalizada" cuando termina el mes
  if(m=s.match(/([a-z]+)\s+(?:de\s+)?(\d{4})/)){const k=m[1].slice(0,3);if(k in MES3)return new Date(+m[2],MES3[k]+1,0)}
  return null};
// Estado: lo que ponga la columna "estado" (abierta / proxima / finalizada); si está vacía, se deduce de la fecha
const est=j=>{const e=norm(j.estado),d=pf(j.fecha);
  if(/final|pasad|celebr|realiz/.test(e))return'pasada';
  if(/abiert|inscrip/.test(e))return'abierta';
  if(/prox/.test(e))return'proxima';
  if(d&&d<hoy)return'pasada';
  return d&&j.enlace?'abierta':'proxima'};
const PIL={pasada:['Finalizada','bg-slate-100 text-slate-600 border-slate-200'],abierta:['Inscripción abierta','bg-emerald-50 text-emerald-800 border-emerald-200'],proxima:['Próximamente','bg-amber-50 text-amber-900 border-amber-200']};
const lines=s=>(s||'').split(/[;\n]+/).map(x=>x.trim()).filter(Boolean);
// Programa: una actividad por línea, "09:00 | Bienvenida" (también vale "09:00 Bienvenida" o "09:00 - 09:30 | Taller")
const prog=t=>(t||'').split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{let m;
  if(l.includes('|')){const i=l.indexOf('|');return{h:l.slice(0,i).trim(),t:l.slice(i+1).trim()}}
  if(m=l.match(/^(\d{1,2}[:.h]\d{2}(?:\s*[-–]\s*\d{1,2}[:.h]\d{2})?)\s*[-–:]?\s+(.+)$/))return{h:m[1],t:m[2]};
  return{h:'',t:l}});
// Materiales: "Título | enlace" separados por ; o por salto de línea
const mats=s=>lines(s).map((x,i)=>{const k=x.indexOf('|');return k>0?{t:x.slice(0,k).trim(),u:x.slice(k+1).trim()}:{t:'Material '+(i+1),u:x}}).filter(m=>/^https?:/i.test(m.u));
// Identificador de cada jornada en su enlace: columna "id" de la hoja; si no existe, se genera a partir del título
const jid=j=>j.id||norm(j.titulo).replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
function shell(c,active){
const nav=[['index.html','Inicio'],['index.html#articulos','Artículos'],['index.html#enviar','Envío de Manuscritos'],['index.html#jornadas','Jornadas']];
$('#top').innerHTML=`<div class="bg-usc-navy text-white text-xs py-1.5 px-4 md:px-8"><div class="max-w-7xl mx-auto flex justify-end"><span class="text-white/85">${c.issn?'ISSN '+esc(c.issn)+' · ':''}Acceso Abierto</span></div></div>
<header class="bg-white border-b border-slate-200 sticky top-0 z-40"><nav class="px-4 md:px-8"><div class="max-w-7xl mx-auto flex items-center justify-between gap-6 py-3.5"><a href="index.html" class="flex items-center gap-4 shrink-0">${ai('logo_wordmark.png','h-9 w-auto',c.nombre)}${!c.descriptor||c.descriptor.toLowerCase()==='no'?'':`<span class="hidden md:block self-stretch w-px" style="background:#E2E8F0"></span><span class="hidden md:block text-[11px] leading-[1.2] tracking-wide uppercase" style="color:#64748B">${(c.descriptor||'Journal by|Undergraduate|Students').split('|').map(esc).join('<br>')}</span>`}</a><div class="flex gap-10 text-sm font-medium text-slate-700 overflow-x-auto">${nav.map(([h,t],i)=>`<a href="${h}" class="relative py-2 whitespace-nowrap hover:text-usc-navy ${i==active?'text-usc-navy font-semibold':''}">${t}${i==active?'<span class="absolute left-0 bottom-0 h-0.5 w-6" style="background:#B48A3E"></span>':''}</a>`).join('')}</div></div></nav></header>`;
$('#foot').innerHTML=`<footer id="contacto" class="bg-usc-navy text-white pt-10 pb-6"><div class="max-w-7xl mx-auto px-4 md:px-8 grid md:grid-cols-[1.5fr_1fr_1fr] gap-8 text-xs"><div class="space-y-3"><div class="flex flex-wrap items-center gap-5">${ai('icon.png','h-12 w-auto',c.nombre)}</div></div><div class="space-y-2"><h5 class="font-serif font-bold uppercase tracking-wider text-usc-gold">Para Autores</h5><a class="block text-white/70 hover:text-white" href="index.html#enviar">Envío de manuscritos</a>${c.enlace_normas?`<a class="block text-white/70 hover:text-white" href="${esc(c.enlace_normas)}">Normas de envío</a>`:''}${c.enlace_envio?`<a class="block text-white/70 hover:text-white" href="${esc(c.enlace_envio)}">Enviar manuscrito</a>`:''}</div><div class="space-y-2"><h5 class="font-serif font-bold uppercase tracking-wider text-usc-gold">Contacto</h5><a class="block text-white/70 hover:text-white" href="mailto:${esc(c.email)}">${esc(c.email)}</a>${c.enlace_politicas?`<a class="block text-white/70 hover:text-white" href="${esc(c.enlace_politicas)}">Políticas de Acceso Abierto</a>`:''}</div></div><div class="max-w-7xl mx-auto px-4 md:px-8 mt-8 pt-6 border-t border-white/10 text-xs text-white/50 flex flex-wrap justify-between gap-2"><span>© ${new Date().getFullYear()} ${esc(c.nombre)}</span><span>CC BY 4.0 Internacional</span></div></footer>`;
document.title=c.nombre+(c.subtitulo?' · '+c.subtitulo:'')}
function fail(e){$('#app').innerHTML=`<p class="max-w-3xl mx-auto p-10 text-sm text-red-700">No se pudo leer la hoja de Google (${esc(e.message)}). Revisa SHEET_ID en app.js, que la hoja esté compartida como "cualquiera con el enlace" y que existan las pestañas Config, Numeros, Articulos y Jornadas.</p>`}
