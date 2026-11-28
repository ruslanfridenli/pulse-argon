const I18N={"en":{"controls":"Controls","refresh":"⟳ Refresh feed","sortvol":"⇅ Sort by volume","filter":"Filter","minliq":"Min liquidity ($)","chain":"Chain","count":"Tokens","src":"Source","disc":"Not financial advice — always check liquidity & contract before trading."},"de":{"controls":"Steuerung","refresh":"⟳ Feed aktualisieren","sortvol":"⇅ Nach Volumen sortieren","filter":"Filter","minliq":"Min. Liquidität ($)","chain":"Chain","count":"Tokens","src":"Quelle","disc":"Keine Finanzberatung — prüfe immer Liquidität und Contract vor dem Handel."}};
let lang=localStorage.getItem('lang')||'en';
const t=k=>I18N[lang][k]||k;
function applyLang(){document.documentElement.lang=lang;document.querySelectorAll('[data-i]').forEach(el=>el.textContent=t(el.dataset.i));document.querySelectorAll('.lang button').forEach(b=>b.classList.toggle('on',b.dataset.lang===lang));}
document.querySelectorAll('.lang button').forEach(b=>b.onclick=()=>{lang=b.dataset.lang;localStorage.setItem('lang',lang);applyLang();});

const $=id=>document.getElementById(id),grid=$('grid');
const FALLBACK=[{"name":"doge-2","sym":"DOGE2","price":0.0000312,"liq":184000,"vol":920000,"chg":12.4,"txns":8210,"url":"#","pair":"DOGE2/WETH"},{"name":"moon-inu","sym":"MOON","price":0.000114,"liq":402000,"vol":1550000,"chg":-4.2,"txns":12400,"url":"#","pair":"MOON/WETH"},{"name":"pepe-2","sym":"PEPE2","price":0.00000891,"liq":98000,"vol":410000,"chg":34.1,"txns":22100,"url":"#","pair":"PEPE2/USDC"},{"name":"wif-3","sym":"WIF3","price":0.00231,"liq":610000,"vol":2300000,"chg":2.8,"txns":5600,"url":"#","pair":"WIF3/WETH"},{"name":"bonk-9","sym":"BONK9","price":0.0000455,"liq":275000,"vol":780000,"chg":-11.3,"txns":9800,"url":"#","pair":"BONK9/SOL"}];
let tokens=[],sortVol=false;
const fmt$=v=>v>=1e6?'$'+(v/1e6).toFixed(2)+'M':v>=1e3?'$'+(v/1e3).toFixed(1)+'K':'$'+v.toFixed(0);
const fmtP=v=>'$'+(v<0.01?v.toExponential(2):v<1?v.toFixed(5):v.toFixed(3));
async function load(){
  $('src').textContent='dexscreener…';
  try{
    const res=await fetch('https://api.dexscreener.com/token-boosts/latest/v1');
    const arr=await res.json();
    const addrs=arr.slice(0,30).map(t=>t.tokenAddress);
    const pairs=await(await fetch('https://api.dexscreener.com/latest/dex/tokens/'+addrs.join(','))).json();
    const seen=new Set();
    tokens=(pairs.pairs||[]).filter(p=>!seen.has(p.baseToken.address)&&seen.add(p.baseToken.address)).map(p=>({
      name:p.baseToken.name,sym:p.baseToken.symbol,price:+p.priceUsd||0,
      liq:+(p.liquidity?.usd)||0,vol:+(p.volume?.h24)||0,chg:+(p.priceChange?.h24)||0,
      txns:(p.txns?.h24?.buys||0)+(p.txns?.h24?.sells||0),url:p.url,chain:p.chainId,pair:p.pairAddress
    }));
    $('src').textContent='dexscreener';
  }catch(e){tokens=FALLBACK;$('src').textContent='offline fallback';}
  render();
}
function render(){
  const min=+$('minliq').value,chain=$('chain').value;
  let list=tokens.filter(t=>t.liq>=min&&(!chain||t.chain===chain));
  if(sortVol)list=[...list].sort((a,b)=>b.vol-a.vol);
  $('count').textContent=list.length;
  grid.innerHTML=list.map(t=>`<div class="card">
    <div class="row"><b>${t.name}</b><span class="sym">${t.sym}${t.chain?' · '+t.chain:''}</span></div>
    <div class="price">${fmtP(t.price)} <span class="chg ${t.chg>=0?'up':'dn'}">${t.chg>=0?'+':''}${t.chg.toFixed(1)}%</span></div>
    <div class="meta">liq ${fmt$(t.liq)} · vol ${fmt$(t.vol)} · ${t.txns} txns</div>
    <a class="lnk" href="${t.url||'#'}" target="_blank" rel="noopener">dexscreener ↗</a></div>`).join('')||'<p class="empty">no tokens match filters</p>';
}
$('refresh').onclick=load;$('sortvol').onclick=()=>{sortVol=!sortVol;render();};
$('minliq').oninput=render;$('chain').onchange=render;
load();applyLang();