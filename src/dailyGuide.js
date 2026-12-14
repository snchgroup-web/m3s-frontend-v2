// A delivered Daily is immutable. Only an authenticated companion bound to its
// exact digest may supplement that edition. Newer editions embed the same UI.
export const driveFile = url => /^https:\/\/drive\.google\.com\/file\/d\/[A-Za-z0-9_-]{10,100}\/view$/.test(url);
const companion = /<!-- m3s-guide-v1 (\{[^\n]*\}) -->\s*$/;
export const referenceText = text => text.replace(companion, '');

export function readGuideDelta(text, htmlSha) {
  try {
    const data = JSON.parse(text.match(companion)[1]);
    const pair = row => Array.isArray(row) && row.length === 2 && row.every(x => typeof x === 'string');
    if (data.htmlSha !== htmlSha || !htmlSha || !Object.values(data.links).every(driveFile)) return null;
    for (const lang of ['fr', 'de', 'en']) {
      const t = data.texts[lang];
      if (![t.note,t.access,t.distribution].every(x => typeof x === 'string') ||
          !t.milestones.every(pair) || !t.production.every(pair)) return null;
    }
    return { links: data.links, texts: data.texts };
  } catch { return null; }
}

export const needsGuide = html => html.includes('id="v4RefDialog"') && !html.includes('id="m3s-guide-switch"');

const languageBar = `<style id="m3s-guide-languages">
#v4RefDialog .v4-ref-head{flex-wrap:wrap;gap:4px 6px;padding:6px 12px}
#v4RefDialog #v4RefHeading{flex:1 1 105px;min-width:0;line-height:1.24;overflow-wrap:anywhere}
#v4RefDialog .reference-langs{gap:1px}
#v4RefDialog .reference-langs button{min-width:38px;min-height:42px;padding:0 6px;border-radius:6px;font:600 14px/1 system-ui;color:#fff}
#v4RefDialog .reference-langs button[aria-pressed=true]{background:#fff;color:#062554;text-decoration:none}
#v4RefDialog .reference-langs button:focus-visible{outline-color:#8bc3ff}
#v4RefDialog .v4-ref-close{flex:0 0 40px}
@media(max-width:420px){#v4RefDialog #v4RefHeading{font-size:15px}#v4RefDialog .v4-ref-head{padding:5px 7px}}
</style>
<script id="m3s-guide-switch">
(function(){
 const guide=document.getElementById('v4RefDialog');
 const close=guide?.querySelector('#v4RefClose');
 if(!close||guide.querySelector('.reference-langs')||typeof setLang!=='function')return;
 const bar=document.createElement('div');
 bar.className='reference-langs';
 const names={fr:'Français',de:'Deutsch',en:'English'};
 Object.entries(names).forEach(([lang,name])=>{
   const b=document.createElement('button');
   b.type='button';b.lang=lang;b.textContent=lang.toUpperCase();b.dataset.guideLang=lang;
   b.setAttribute('aria-label',name);b.title=name;
   b.addEventListener('click',()=>{if(document.documentElement.lang!==lang)setLang(lang)});
   bar.append(b);
 });
 close.before(bar);
 function refresh(){
   const lang=document.documentElement.lang;
   for(const b of bar.children)b.setAttribute('aria-pressed',String(b.lang===lang));
   guide.querySelectorAll('[data-reference-lang]').forEach(g=>{g.hidden=g.lang!==lang});
 }
 new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 refresh();
})();
</script>`;

function insertBeforeEnd(html, content) {
  const end = html.lastIndexOf('</body>');
  return end < 0 ? html + content : html.slice(0,end) + content + html.slice(end);
}

export function supplementGuide(html, delta) {
  if (!needsGuide(html) || !delta) return html;
  // Never interpolate document markup into the executable script.
  const json = JSON.stringify(delta).replace(/</g, '\\u003c');
  return insertBeforeEnd(html, languageBar + `
<script type="application/json" id="m3s-guide-data">${json}</script>
<script>
(function(){
 const data=JSON.parse(document.getElementById('m3s-guide-data').textContent);
 function label(tag,value){
   const node=document.createElement(tag);
   node.textContent=value;
   return node;
 }
 for(const pane of document.querySelectorAll('#v4RefDialog [data-reference-lang]')){
   const t=data.texts[pane.lang];
   if(!t)continue;
   const find=selector=>pane.querySelector(selector);
   const history=find('[data-topic="ch-10"] .chapter-text');
   const end=history?.lastElementChild;
   if(end)for(const [date,line] of t.milestones){
     const p=document.createElement('p');
     p.append(label('strong',date),' — '+line);
     end.before(p);
   }
   const process=find('[data-topic="process"] dl > div:nth-child(5) dd');
   if(process)process.textContent=t.distribution;
   const last=find('[data-topic="production"] dl > div:last-child');
   if(last)for(const [k,v] of t.production){
     const row=document.createElement('div');
     row.append(label('dt',k),label('dd',v));
     last.before(row);
   }
   const note=find('.source-group:last-of-type p');
   if(note)note.textContent=t.note;
   for(const item of pane.querySelectorAll('.source-group li')){
     const key=item.querySelector('.source-file')?.textContent||'';
     const link=item.querySelector('a');
     if(!link||!Object.prototype.hasOwnProperty.call(data.links,key))continue;
     link.href=data.links[key];link.textContent=t.access;
     link.target='_blank';link.rel='noopener noreferrer';
   }
 }
})();
</script>`);
}

export function openGuideOnLoad(html) {
  return insertBeforeEnd(html, `<script>
  document.addEventListener('DOMContentLoaded',function(){
    const guide=document.getElementById('v4RefDialog');
    if(guide && !guide.open)guide.showModal();
  },{once:true});
  </script>`);
}
