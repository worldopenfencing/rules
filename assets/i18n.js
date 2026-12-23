const I18n=(()=>{
const p=window.FENCING_LOCALE||{lang:document.documentElement.lang||'ja',words:{},observations:{},decisions:{}};
const t=x=>p.words[x]??x,active=p.lang!=='ja';
const observation=(id,fallback)=>active?(p.observations[id]||fallback):fallback;
const decision=(id,weapon,shared,fallback)=>active?(p.decisions[id+'.'+(shared?'shared':weapon)]||((weapon==='epee'&&!shared)?p.decisions['double.epee']:null)||fallback):fallback;
const asset=url=>(active?'../':'')+url;
const article=s=>active?s.replace(/、|・/g,', '):s;
function switchLanguage(){
const sel=document.getElementById('site-language');if(!sel)return;
sel.onchange=()=>{const target=sel.value,filename=location.pathname.split('/').pop()||'index.html',base=(active?'../':'')+(target==='ja'?'':target+'/');location.href=base+filename+location.search+location.hash};
}
function installHomeLink(){
const footer=document.querySelector('footer');if(!footer)return;
const destination='https://worldopenfencing.github.io/';
const labels={ja:'OPEN FENCING ホーム',en:'OPEN FENCING Home','zh-Hant':'OPEN FENCING 首頁','zh-TW':'OPEN FENCING 首頁',fr:'Accueil OPEN FENCING',es:'Inicio de OPEN FENCING'};
const label=labels[document.documentElement.lang]||labels[p.lang]||labels.en;
const existing=Array.from(footer.querySelectorAll('a')).filter(a=>a.href===destination);
const link=existing.shift()||document.createElement('a');
existing.forEach(a=>a.remove());
for(const node of Array.from(footer.childNodes)){
if(node.nodeType===Node.TEXT_NODE&&node.textContent.trim()==='Open Fencing')node.remove();
}
link.href=destination;link.textContent=label;
link.style.cssText='display:inline-block;padding:6px 10px;color:inherit;font-weight:600;text-decoration:underline;text-underline-offset:3px';
if(!link.parentNode)footer.appendChild(link);
}
function initialize(){switchLanguage();installHomeLink();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initialize);else initialize();
return {lang:p.lang,active,t,observation,decision,asset,article};
})();
;(() => {
if (location.origin !== 'https://worldopenfencing.github.io' || window.WorldOpenFencing || document.querySelector('script[data-wof-shared]')) return;
const script=document.createElement('script');
script.src='/shared/site.js?v=1';
script.dataset.wofShared='true';
script.async=true;
document.head.appendChild(script);
})();