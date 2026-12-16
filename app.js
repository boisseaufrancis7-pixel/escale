// Escale — appli de voyage de groupe. Données partagées via Firebase; mode essai local sans configuration.
{

// Vrai si Escale tourne dans l'app Android (Capacitor), et non dans Chrome.
const NATIVE=(()=>{try{return !!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform())}catch(e){return false}})();
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ISO='AED AFN ALL AMD AOA ARS AUD AWG AZN BAM BBD BDT BGN BHD BIF BMD BND BOB BRL BSD BTN BWP BYN BZD CAD CDF CHF CLP CNY COP CRC CUP CVE CZK DJF DKK DOP DZD EGP ERN ETB EUR FJD FKP GBP GEL GHS GIP GMD GNF GTQ GYD HKD HNL HTG HUF IDR ILS INR IQD IRR ISK JMD JOD JPY KES KGS KHR KMF KRW KWD KYD KZT LAK LBP LKR LRD LSL LYD MAD MDL MGA MKD MMK MNT MOP MRU MUR MVR MWK MXN MYR MZN NAD NGN NIO NOK NPR NZD OMR PAB PEN PGK PHP PKR PLN PYG QAR RON RSD RUB RWF SAR SBD SCR SDG SEK SGD SHP SLE SOS SRD SSP STN SVC SYP SZL THB TJS TMT TND TOP TRY TTD TWD TZS UAH UGX USD UYU UZS VES VND VUV WST XAF XCD XOF XPF YER ZAR ZMW'.split(' ');
const POPC=['CAD','USD','EUR','GBP','MXN','CHF','JPY','AUD','NOK','SEK','DKK','ISK','DOP','CUP','CRC','MAD','THB','VND','BRL','COP','PEN','CNY','KRW','INR','NZD','TRY','EGP','ZAR'];
const curDN=(()=>{try{return new Intl.DisplayNames(['fr-CA','fr'],{type:'currency'})}catch(e){return null}})();
const curName=c=>{try{const n=curDN&&curDN.of(c);return n&&n!==c?n.charAt(0).toUpperCase()+n.slice(1):c}catch(e){return c}};
// Pays de chaque monnaie : les 2 premières lettres du code = le pays, sauf exceptions ci-dessous.
const regDN=(()=>{try{return new Intl.DisplayNames(['fr-CA','fr'],{type:'region'})}catch(e){return null}})();
const CUR_X={EUR:['🇪🇺','Zone euro (France, Belgique, Espagne, Italie, Portugal, Allemagne…)'],USD:['🇺🇸','États-Unis (aussi Équateur, Salvador, Panama…)'],XOF:['🌍','Afrique de l’Ouest (Sénégal, Côte d’Ivoire, Mali, Bénin…)'],XAF:['🌍','Afrique centrale (Cameroun, Gabon, Congo, Tchad…)'],XCD:['🌴','Caraïbes de l’Est (Sainte-Lucie, Grenade, Antigua…)'],XPF:['🌴','Polynésie française, Nouvelle-Calédonie'],CHF:['🇨🇭','Suisse, Liechtenstein'],AUD:['🇦🇺','Australie'],NZD:['🇳🇿','Nouvelle-Zélande'],DKK:['🇩🇰','Danemark, Groenland'],ZAR:['🇿🇦','Afrique du Sud']};
const curLand=c=>{if(CUR_X[c])return CUR_X[c][1];try{const r=regDN&&regDN.of(c.slice(0,2));return r&&r!==c.slice(0,2)?r:''}catch(e){return ''}};
const curFlag=c=>CUR_X[c]?CUR_X[c][0]:String.fromCodePoint(...[...c.slice(0,2)].map(x=>127397+x.charCodeAt(0)));
const curLabel=c=>{const l=curLand(c);return curFlag(c)+' '+(l?l+' – ':'')+curName(c)+' ('+c+')'};
const curOpt=(c,sel)=>`<option value="${c}" ${c===sel?'selected':''}>${esc(curLabel(c))}</option>`;
const curOptions=sel=>`<optgroup label="Les plus utilisées">${POPC.map(c=>curOpt(c,sel)).join('')}</optgroup><optgroup label="Tous les pays (de A à Z)">${ISO.filter(c=>!POPC.includes(c)).sort((a,b)=>(curLand(a)||curName(a)).localeCompare(curLand(b)||curName(b),'fr')).map(c=>curOpt(c,sel)).join('')}</optgroup>`;
const money=(c,cur)=>{try{return (c/100).toLocaleString('fr-CA',{style:'currency',currency:cur||'CAD'})}catch(e){return (c/100).toFixed(2)+' '+cur}};
const parseAmt=v=>{const n=parseFloat(String(v).replace(/[\s$€£]/g,'').replace(',','.'));return isFinite(n)?Math.round(n*100):NaN};
const parseRate=v=>{const n=parseFloat(String(v).replace(/\s/g,'').replace(',','.'));return isFinite(n)&&n>0?n:NaN};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>iso(new Date());
const D=s=>new Date(s+'T12:00:00');
const addDays=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)};
const diffDays=(a,b)=>Math.round((D(b)-D(a))/864e5);
const fmtDay=s=>{const d=D(s);return isNaN(d)?s:d.toLocaleDateString('fr-CA',{weekday:'short',day:'numeric',month:'short'})};
const fmtLong=s=>{const d=D(s);return isNaN(d)?s:d.toLocaleDateString('fr-CA',{day:'numeric',month:'long'})};
const days=t=>{const n=Math.max(0,diffDays(t.start,t.end));const out=[];for(let i=0;i<=n&&i<90;i++)out.push(addDays(t.start,i));return out};
const CATS=[['food','Nourriture'],['lodge','Hébergement'],['transport','Transport'],['act','Activités'],['shop','Achats'],['other','Autre']];
const catName=c=>(CATS.find(x=>x[0]===c)||CATS[5])[1];
const LKEY='escale-v1';
const ME=(()=>{try{return JSON.parse(localStorage.getItem('escale-moi'))||{}}catch(e){return {}}})();
const saveMe=()=>{try{localStorage.setItem('escale-moi',JSON.stringify(ME))}catch(e){}acctPush()};

/* ---------- Stockage : Firebase (partagé) ou cet appareil (mode essai) ---------- */
const FB_VER='10.12.2';
const CFG=window.ESCALE_FIREBASE||{};
const configured=!!CFG.apiKey&&!String(CFG.apiKey).startsWith('COLLE');
const lsGet=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const secretId=()=>{const a=new Uint8Array(16);crypto.getRandomValues(a);return Array.from(a,x=>'abcdefghijkmnpqrstuvwxyz23456789'[x%32]).join('')+'xx'};
let mine=lsGet('escale-voyages',[]);
const addMine=id=>{if(!mine.includes(id)){mine.unshift(id);lsSet('escale-voyages',mine);acctPush()}};
const St={mode:'wait',trips:[],items:{},missing:{},loaded:false,ro:false,slow:false,err:'',offline:!navigator.onLine};
const tripMap={};
const refreshTrips=()=>{St.trips=mine.map(id=>tripMap[id]).filter(Boolean)};
let F=null,loc={trips:{},items:{}};const subs={};
function errMsg(e){const c=(e&&e.code)||'';
 if(c.includes('admin-restricted-operation')||c.includes('operation-not-allowed'))return 'La connexion anonyme n’est pas activée dans Firebase.';
 if(c.includes('api-key'))return 'La configuration Firebase est invalide.';
 if(c.includes('permission-denied'))return 'Accès refusé par la base de données : les règles de sécurité ne sont pas en place.';
 if(c.includes('network')||c.includes('unavailable'))return 'Pas de connexion Internet pour le moment.';
 return 'Problème de connexion aux données'+(c?' ('+c+')':'')+'.'}
async function startFirebase(){
 try{const base='https://www.gstatic.com/firebasejs/'+FB_VER+'/';
  const [appM,authM,fsM]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);
  const app=appM.initializeApp(CFG);let fdb;
  try{fdb=fsM.initializeFirestore(app,{localCache:fsM.persistentLocalCache({tabManager:fsM.persistentMultipleTabManager()})})}catch(e){fdb=fsM.getFirestore(app)}
  const auth=authM.getAuth(app);await auth.authStateReady();if(!auth.currentUser)await authM.signInAnonymously(auth);
  F={db:fdb,...fsM,auth,authM};St.mode='fb';St.loaded=true;mine.forEach(watch);render();if(isGoogle())acctSync();
  if(pendJoin.length){if(isGoogle())finishJoin();else{V.sheet={type:'login',why:'join'};paintSheet()}}
 }catch(e){St.mode='fb';St.loaded=true;St.err=errMsg(e);render()}}
function watch(tid){if(tid==='demo'||St.mode!=='fb'||!F||subs[tid])return;
 subs[tid]=[F.onSnapshot(F.doc(F.db,'trips',tid),s=>{if(s.exists()){tripMap[tid]={...s.data(),id:tid};delete St.missing[tid]}else if(!s.metadata.fromCache){delete tripMap[tid];St.missing[tid]=1}refreshTrips();render()},e=>{St.err=errMsg(e);render()}),
  F.onSnapshot(F.collection(F.db,'trips',tid,'items'),s=>{St.items[tid]=s.docs.map(d=>({...d.data(),id:d.id}));render()},()=>{})]}
function unwatch(tid){(subs[tid]||[]).forEach(u=>u());delete subs[tid]}
function forget(tid){mine=mine.filter(x=>x!==tid);lsSet('escale-voyages',mine);acctPush();unwatch(tid);delete tripMap[tid];delete St.items[tid];delete St.missing[tid];delete ME[tid];saveMe();refreshTrips()}
/* ---------- Compte Google (app seulement) : garde la liste des voyages dans users/{uid} ---------- */
const isGoogle=()=>!!(F&&F.auth&&F.auth.currentUser&&!F.auth.currentUser.isAnonymous);
const acctEmail=()=>isGoogle()?(F.auth.currentUser.email||''):'';
var acctT=null,acctReady=false;
function acctPush(){if(!acctReady||!isGoogle())return;clearTimeout(acctT);acctT=setTimeout(()=>{const u=F.auth.currentUser;if(!u||u.isAnonymous)return;
 const ids=mine.filter(id=>id!=='demo').slice(0,300),me={};ids.forEach(id=>{if(typeof ME[id]==='string')me[id]=ME[id]});
 W(F.setDoc(F.doc(F.db,'users',u.uid),{trips:ids,me,t:Date.now()}))},800)}
async function acctSync(){const u=F&&F.auth&&F.auth.currentUser;if(!u||u.isAnonymous)return 0;let added=0;
 try{const snap=await F.getDoc(F.doc(F.db,'users',u.uid)),d=snap.exists()?snap.data():{};
  (Array.isArray(d.trips)?d.trips:[]).forEach(id=>{if(typeof id==='string'&&/^[a-z0-9]{16,}$/i.test(id)&&!mine.includes(id)){mine.push(id);added++;watch(id)}});
  if(added)lsSet('escale-voyages',mine);
  const rm=d.me&&typeof d.me==='object'?d.me:{};let ch=false;Object.keys(rm).forEach(k=>{if(!ME[k]&&typeof rm[k]==='string'){ME[k]=rm[k];ch=true}});
  acctReady=true;if(ch)saveMe();acctPush();render()}catch(e){acctReady=true}
 return added}
const faCall=m=>natCall('FirebaseAuthentication',m);
var pendJoin=[];
/* Dans l'app, il faut être connecté avec Google pour rejoindre un voyage */
function gateJoin(ids){ids=ids.filter(id=>!mine.includes(id));if(!ids.length||!NATIVE||!configured||isGoogle())return false;
 pendJoin=ids;if(St.loaded){V.sheet={type:'login',why:'join'};paintSheet()}return true}
function finishJoin(){const ids=pendJoin;pendJoin=[];if(!ids.length)return;
 if(ids.length===1){joinTrip(ids[0]);if(location.hash==='#t-'+ids[0])render();else location.hash='t-'+ids[0];return}
 ids.forEach(id=>{addMine(id);watch(id)});location.hash='';render();toast(ids.length+' voyages ajoutés à ta liste.')}
async function googleSignIn(){const s=V.sheet&&V.sheet.type==='login'?V.sheet:null,why=s?s.why:'';
 if(!F||!F.auth){if(s){s.err='Pas de connexion Internet pour le moment.';paintSheet()}return}
 if(s){s.busy=true;s.err='';paintSheet()}
 try{const r=await faCall('signInWithGoogle'),tok=r&&r.credential&&r.credential.idToken;if(!tok)throw new Error('jeton Google manquant');
  const A=F.authM,cred=A.GoogleAuthProvider.credential(tok),cur=F.auth.currentUser;
  try{if(cur&&cur.isAnonymous)await A.linkWithCredential(cur,cred);else await A.signInWithCredential(F.auth,cred)}
  catch(e){const c=(e&&e.code)||'';if(c==='auth/credential-already-in-use'||c==='auth/email-already-in-use')await A.signInWithCredential(F.auth,A.GoogleAuthProvider.credentialFromError(e)||cred);else throw e}
  acctReady=false;const added=await acctSync();V.sheet=null;paintSheet();render();
  toast('Connecté : '+acctEmail()+(added?' · '+added+' voyage'+(added>1?'s':'')+' retrouvé'+(added>1?'s':''):''));
  if(why==='newtrip')setTimeout(()=>openTrip(null),400);if(why==='join')setTimeout(finishJoin,300)}
 catch(e){const m=String((e&&(e.code||e.message))||'');if(!V.sheet||V.sheet.type!=='login')return;V.sheet.busy=false;
  V.sheet.err=/cancel|annul/i.test(m)?'':'La connexion Google n’a pas marché. Réessaie dans un moment.'+(m?' ('+m.slice(0,90)+')':'');paintSheet()}}
async function googleSignOut(){try{await faCall('signOut')}catch(e){}
 try{await F.authM.signOut(F.auth);await F.authM.signInAnonymously(F.auth)}catch(e){}
 acctReady=false;V.sheet=null;paintSheet();render();toast('Tu es déconnecté. Tes voyages restent sur ce téléphone.')}
function acctNudge(){if(!NATIVE||!St.loaded||St.mode!=='fb'||isGoogle()||!St.trips.some(t=>t.id!=='demo'))return '';
 let first=lsGet('escale-acct-vu',0);if(!first){first=Date.now();lsSet('escale-acct-vu',first)}
 if(Date.now()-first<3*864e5||Date.now()<lsGet('escale-acct-plustard',0))return '';
 return `<div class="note stack"><div><b>Ne perds jamais tes voyages</b> : connecte-toi avec Google pour les retrouver sur n’importe quel téléphone.</div><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn pri" data-act="gloginopen">Me connecter avec Google</button><button class="btn" data-act="acctlater">Plus tard</button></div></div>`}
const acctLine=()=>!NATIVE||St.mode!=='fb'?'':isGoogle()?`<div class="acct">Connecté avec Google<b>${esc(acctEmail())}</b><button class="hl" data-act="glogout">Se déconnecter</button></div>`:`<button class="btn full" data-act="gloginopen">Me connecter avec Google</button>`;
function startLocal(){St.mode='local';loc=lsGet('escale-local',loc);syncLoc();St.loaded=true;render()}
function syncLoc(){for(const k in tripMap)delete tripMap[k];for(const id in loc.trips){tripMap[id]=loc.trips[id];St.items[id]=Object.values(loc.items[id]||{})}refreshTrips()}
const saveLoc=()=>{lsSet('escale-local',loc);syncLoc();render()};
const W=p=>p.catch(e=>toast(errMsg(e)));
const clean=o=>{const r={};for(const k in o)if(o[k]!==undefined)r[k]=o[k];return r};
const Save={
 trip:t=>{if(t.id==='demo'){tripMap.demo={...t};return render()}const {id,...b}=clean(t);addMine(id);if(St.mode==='local'){loc.trips[id]={...b,id};return saveLoc()}
  tripMap[id]={...b,id};refreshTrips();watch(id);render();W(F.setDoc(F.doc(F.db,'trips',id),b))},
 item:(tid,it)=>{if(tid==='demo'){const l=St.items.demo||[],i=l.findIndex(x=>x.id===it.id),c=clean(it);if(i>=0)l[i]=c;else l.push(c);St.items.demo=l.slice();return render()}const {id,...b}=clean(it);if(St.mode==='local'){(loc.items[tid]=loc.items[tid]||{})[id]={...b,id};return saveLoc()}W(F.setDoc(F.doc(F.db,'trips',tid,'items',id),b))},
 del:(tid,id)=>{if(tid==='demo'){St.items.demo=(St.items.demo||[]).filter(x=>x.id!==id);return render()}if(St.mode==='local'){if(loc.items[tid])delete loc.items[tid][id];return saveLoc()}W(F.deleteDoc(F.doc(F.db,'trips',tid,'items',id)))},
};
// Dans l'app, le lien d'invitation pointe vers la page « invite » : Android l'ouvre dans Escale (App Links).
const INVITE_BASE='https://boisseaufrancis7-pixel.github.io/invite/';
const inviteLink=t=>(NATIVE?INVITE_BASE:location.origin+location.pathname)+'?join='+t.id;
// Navigateur intégré (Messenger, Facebook, Instagram…) : sa mémoire est séparée de l'appli Escale.
const inApp=!NATIVE&&/FBAN|FBAV|FB_IAB|FBIOS|Instagram|Messenger|Snapchat|Line\/|MicroMessenger|TikTok|musical_ly|; wv\)/i.test(navigator.userAgent);
const isAndroid=/Android/i.test(navigator.userAgent);
const chromeLink=tid=>'intent://'+location.host+location.pathname+(tid&&tid!=='demo'?'?join='+tid:'')+'#Intent;scheme=https;package=com.android.chrome;end';
const joinId=v=>{v=String(v||'').trim();const m=v.match(/join[-=]([a-z0-9]{16,})/i)||v.match(/#t-([a-z0-9]{16,})/i)||v.match(/^([a-z0-9]{16,})$/i);return m?m[1]:''};

/* ---------- Localisation des lieux (OpenStreetMap) ---------- */
const gq=[];let gbusy=false;
function geocode(q){return new Promise(res=>{gq.push({q,res});pump()})}
async function pump(){if(gbusy)return;gbusy=true;
 while(gq.length){const {q,res}=gq.shift();
  try{const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=fr&q='+encodeURIComponent(q));const j=await r.json();res(j&&j[0]?{lat:+j[0].lat,lng:+j[0].lon}:null)}catch(e){res(null)}
  await sleep(1100)}
 gbusy=false}
// Deuxième service (Photon) : tolère les noms incomplets et les fautes, cherche d'abord près du voyage.
async function photon(q,near){try{const r=await fetch('https://photon.komoot.io/api/?limit=1&q='+encodeURIComponent(q)+(near&&typeof near.lat==='number'?'&lat='+near.lat+'&lon='+near.lng:''));const j=await r.json();const f=j&&j.features&&j.features[0];return f?{lat:f.geometry.coordinates[1],lng:f.geometry.coordinates[0],cc:String((f.properties&&f.properties.countrycode)||'').toUpperCase()}:null}catch(e){return null}}
// Recherche intelligente : plusieurs essais, du plus précis au plus tolérant.
async function geocodeSmart(t,text,withDest,day){text=String(text||'').trim();if(!text)return null;const dest=destFor(t,day);
 const parts=text.split(',').map(x=>x.trim()).filter(Boolean),looksAddr=/\d/.test(text)||parts.length>=3;
 const tries=[];
 if(withDest&&!looksAddr&&dest&&!text.toLowerCase().includes(String(dest).toLowerCase()))tries.push(text+', '+dest);
 tries.push(text);
 if(parts.length>=3)tries.push(parts.slice(1).join(', '));      // sans le nom du lieu devant l'adresse
 if(parts.length>=2)tries.push(parts[0]+', '+parts[parts.length-1]); // nom + pays ou ville
 for(const q of [...new Set(tries)]){const g=await geocode(q);if(g)return g}
 const near=nearFor(t,day);
 for(const q of [...new Set([text,parts.slice(1).join(', ')].filter(Boolean))]){const g=await photon(q,near);if(g)return g}
 return null}
const geoQuery=(t,it)=>it.type==='doc'?(it.addr||''):(it.place?it.place+', '+destFor(t,it.day):'');
async function locate(t,it){const q=geoQuery(t,it);if(!q)return it;const g=await geocodeSmart(t,it.type==='doc'?it.addr:it.place,it.type!=='doc',it.type==='doc'?it.date:it.day);
 const cur=(St.items[t.id]||[]).find(i=>i.id===it.id)||it;
 const n={...cur,geo:q,lat:g?g.lat:null,lng:g?g.lng:null};Save.item(t.id,n);return n}
const regeoDone=new Set();
function retryMissing(t){if(St.mode!=='fb'&&St.mode!=='local')return;[...items(t,'act').filter(x=>x.place),...items(t,'doc').filter(x=>x.addr)].forEach(x=>{if(typeof x.lat==='number'||x.geo!==geoQuery(t,x)||regeoDone.has(x.id))return;regeoDone.add(x.id);locate(t,x)})}
async function locateTrip(t){if(t.geo===t.dest)return;const g=await geocode(t.dest);const cur=tripMap[t.id];if(!cur)return;Save.trip({...cur,geo:t.dest,lat:g?g.lat:null,lng:g?g.lng:null})}

/* ---------- Calculs d'argent (comme Moitié, avec devises) ---------- */
const toHome=(t,cents,cur,rt)=>cur===t.home?cents:Math.round(cents*(rt||t.rate||1));
const fmtRate=r=>String(Math.round(r*10000)/10000).replace('.',',');
async function fetchRate(from,to){if(from===to)return 1;
 // On vérifie toujours que la réponse est bien pour la monnaie demandée (sinon on passe au service suivant).
 try{const r=await fetch('https://api.frankfurter.dev/v1/latest?base='+from+'&symbols='+to);if(r.ok){const j=await r.json();if(j&&j.base===from&&j.rates&&j.rates[to]>0)return j.rates[to]}}catch(e){}
 try{const r=await fetch('https://open.er-api.com/v6/latest/'+from);if(r.ok){const j=await r.json();if(j&&j.result==='success'&&j.base_code===from&&j.rates&&j.rates[to]>0)return j.rates[to]}}catch(e){}
 return null}
const rateTried={};
async function autoRate(t){if(!t||t.id==='demo'||t.cur===t.home||t.rateAuto===false||rateTried[t.id])return;const fixed=lsGet('escale-ratefix-'+t.id,false);if(t.rateDate===today()&&fixed)return;rateTried[t.id]=1;
 const r=await fetchRate(t.cur,t.home);const cur=tripMap[t.id];if(!r||!cur)return;
 lsSet('escale-ratefix-'+t.id,true);Save.trip({...cur,rate:Math.round(r*10000)/10000,rateDate:today(),rateAuto:true})}
async function sheetRate(){const s=V.sheet;if(!s||s.type!=='trip')return;const x=s.x;if(x.cur===x.home)return;
 s.rateMsg='Recherche du taux du jour…';paintSheet();const r=await fetchRate(x.cur,x.home);if(V.sheet!==s)return;
 if(r){x.rateTxt=fmtRate(r);x.rateDate=today();s.rateMsg='Taux du jour trouvé : 1 '+x.cur+' = '+fmtRate(r)+' '+x.home+'.'}else s.rateMsg='Taux introuvable pour le moment : entre-le à la main.';paintSheet()}
function shares(t,e){ // parts en devise du voyage (home), par personne
 const out={};
 if(e.mode==='exact'){for(const id in e.parts||{})out[id]=toHome(t,e.parts[id],e.cur,e.rate);return out}
 const ids=e.split||[],n=ids.length;if(!n)return out;
 const tot=toHome(t,e.amount,e.cur,e.rate),base=Math.floor(tot/n);let rest=tot-base*n;
 ids.forEach(id=>{out[id]=base+(rest>0?1:0);if(rest>0)rest--});return out}
const expHome=(t,e)=>Object.values(shares(t,e)).reduce((s,v)=>s+v,0);
function balances(t){const b={};t.people.forEach(p=>b[p.id]=0);
 for(const e of items(t,'exp')){const s=shares(t,e);let sum=0;for(const id in s){b[id]=(b[id]||0)-s[id];sum+=s[id]}b[e.by]=(b[e.by]||0)+sum}
 for(const p of items(t,'pay')){b[p.by]=(b[p.by]||0)+p.amount;b[p.to]=(b[p.to]||0)-p.amount}
 return b}
function settle(b){const cr=[],de=[];for(const id in b){if(b[id]>0)cr.push([id,b[id]]);else if(b[id]<0)de.push([id,-b[id]])}
 cr.sort((x,y)=>y[1]-x[1]);de.sort((x,y)=>y[1]-x[1]);const out=[];let i=0,j=0;
 while(i<de.length&&j<cr.length){const v=Math.min(de[i][1],cr[j][1]);if(v>0)out.push({from:de[i][0],to:cr[j][0],cents:v});de[i][1]-=v;cr[j][1]-=v;if(!de[i][1])i++;if(!cr[j][1])j++}
 return out}
const itype=i=>i.type==='doc'&&(i.kind==='vlog'||i.kind==='photo'||i.kind==='stop')?i.kind:i.type;
const items=(t,type)=>(St.items[t.id]||[]).filter(i=>itype(i)===type);
const spent=t=>items(t,'exp').reduce((s,e)=>s+expHome(t,e),0);
/* ---------- Étapes : plusieurs villes ou pays dans un voyage ----------
   Chaque étape est un document (kind 'stop') : ville, code du pays, monnaie, dates.
   Un jour de transition appartient aux deux villes ; la monnaie et la météo sont celles de la ville d'arrivée. */
const CC_CUR=(()=>{const m={};('EUR:AT,BE,BG,HR,CY,EE,FI,FR,DE,GR,IE,IT,LV,LT,LU,MT,NL,PT,SK,SI,ES,AD,MC,SM,VA,ME,XK,GP,MQ,GF,RE,YT,PM,BL,MF '
 +'USD:US,EC,SV,PA,PR,TL,FM,MH,PW,VG,TC,BQ,GU,AS,MP,VI,ZW XOF:BJ,BF,CI,GW,ML,NE,SN,TG XAF:CM,CF,TD,CG,GQ,GA XCD:AG,DM,GD,KN,LC,VC,AI,MS '
 +'AUD:AU,KI,NR,TV,CX,CC,NF NZD:NZ,CK,NU,PN,TK CHF:CH,LI DKK:DK,GL,FO NOK:NO,SJ,BV GBP:GB,GG,JE,IM XPF:PF,NC,WF ANG:CW,SX ILS:IL,PS '
 +'CAD:CA MXN:MX JPY:JP SEK:SE ISK:IS DOP:DO CUP:CU CRC:CR MAD:MA THB:TH VND:VN BRL:BR COP:CO PEN:PE CNY:CN KRW:KR INR:IN TRY:TR EGP:EG ZAR:ZA '
 +'ARS:AR CLP:CL BOB:BO UYU:UY PYG:PY VES:VE GTQ:GT HNL:HN NIO:NI BZD:BZ JMD:JM HTG:HT BSD:BS BBD:BB TTD:TT AWG:AW KYD:KY BMD:BM '
 +'PLN:PL CZK:CZ HUF:HU RON:RO RSD:RS BAM:BA MKD:MK ALL:AL MDL:MD UAH:UA GEL:GE AMD:AM AZN:AZ KZT:KZ UZS:UZ JOD:JO LBP:LB '
 +'SAR:SA AED:AE QAR:QA KWD:KW BHD:BH OMR:OM TND:TN DZD:DZ KES:KE TZS:TZ UGX:UG RWF:RW ETB:ET NGN:NG GHS:GH MUR:MU MGA:MG SCR:SC '
 +'CVE:CV NAD:NA BWP:BW MZN:MZ ZMW:ZM MWK:MW PKR:PK BDT:BD LKR:LK NPR:NP MVR:MV MMK:MM KHR:KH LAK:LA MYR:MY SGD:SG IDR:ID PHP:PH '
 +'HKD:HK MOP:MO TWD:TW MNT:MN FJD:FJ PGK:PG WST:WS TOP:TO VUV:VU').split(' ').forEach(g=>{const [c,l]=g.split(':');l.split(',').forEach(cc=>m[cc]=c)});return m})();
const ccFlag=cc=>/^[A-Z]{2}$/.test(cc||'')?String.fromCodePoint(...[...cc].map(x=>127397+x.charCodeAt(0))):'';
const ccName=cc=>{try{return (regDN&&regDN.of(cc))||cc}catch(e){return cc}};
const stopsOf=t=>items(t,'stop').filter(x=>x.start&&x.end).sort((a,b)=>a.start.localeCompare(b.start)||(a.t||0)-(b.t||0));
function stopFor(t,d){let r=null;if(d)for(const x of stopsOf(t))if(x.start<=d&&d<=x.end)r=x;return r} // la dernière trouvée = ville d'arrivée
const curForDay=(t,d)=>(stopFor(t,d)||{}).cur||t.cur;
const tripCurs=t=>[...new Set([t.cur,...stopsOf(t).map(x=>x.cur).filter(Boolean)])];
const destFor=(t,d)=>{const x=stopFor(t,d);return x?x.title+(x.cc?', '+ccName(x.cc):''):t.dest};
const nearFor=(t,d)=>{const x=stopFor(t,d);return x&&typeof x.lat==='number'?x:(typeof t.lat==='number'?t:null)};
// Taux vers la monnaie de la maison : 1, le taux du voyage, ou le taux du jour gardé sur le téléphone.
const rateFor=(t,cur,cb)=>cur===t.home?1:(cur===t.cur&&t.rate)?t.rate:fxGet(cur,t.home,cb);
const nm=(t,id)=>{const p=t.people.find(x=>x.id===id);return p?p.name:'(personne retirée)'};
const nmMe=(t,id)=>esc(nm(t,id))+(ME[t.id]===id?'<span class="me">toi</span>':'');
function status(t){const d=today();if(d<t.start){const n=diffDays(d,t.start);return n===1?'Départ demain':'Départ dans '+n+' jours'}
 if(d>t.end)return 'Voyage terminé';return 'Jour '+(diffDays(t.start,d)+1)+' sur '+days(t).length}
const gmaps=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);
const groute=(t,places)=>{const enc=p=>encodeURIComponent(p+', '+t.dest);let u='https://www.google.com/maps/dir/?api=1&origin='+enc(places[0])+'&destination='+enc(places[places.length-1]);
 const mid=places.slice(1,-1).slice(0,8);if(mid.length)u+='&waypoints='+mid.map(enc).join('%7C');return u};

/* ---------- Icônes ---------- */
const I={
 back:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
 gear:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>',
 check:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>',
 pin:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
 rec:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg>',
 pay:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
 plane:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14l-7-3 1-2 8 1 5-5a2 2 0 0 1 3 3l-5 5 1 8-2 1-3-7-4 4v3l-2 1-1-4-4-1 1-2h3z"/></svg>',
 bed:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18V6M3 13h18v5M21 13a3 3 0 0 0-3-3h-7v3"/><circle cx="7" cy="10" r="2"/></svg>',
 car:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 17h14v-5l-2-5H7l-2 5z"/><circle cx="8" cy="17" r="2"/><circle cx="16" cy="17" r="2"/></svg>',
 tick:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>'};
/* Icônes en couleur d'Escale (icons/escale, d'après Fluent Emoji de Microsoft, licence MIT) */
const EIC=(k,sz)=>`<img src="icons/escale/${k}.webp" width="${sz}" height="${sz}" alt="" aria-hidden="true" decoding="async">`;
['pin','plane','bed','car','tick'].forEach(k=>{I[k]=EIC(k,40)});I.rec=EIC('rec',40);I.pay=EIC('rec',40);
const DOCK={vol:['Vol',I.plane],hotel:['Hébergement',I.bed],auto:['Location d’auto',I.car],autre:['Autre',I.tick]};

/* ---------- Vues ---------- */
const V={tab:null,sub:'list',sheet:null,toast:null};
const route=()=>{const h=location.hash.slice(1);return h.startsWith('t-')?h.slice(2):''};
const curT=()=>{const r=route();if(r==='demo'){if(!tripMap.demo)buildDemo();return tripMap.demo}return St.trips.find(t=>t.id===r)};
const APPV='50';
const modeLine=()=>(St.mode==='fb'?'Synchronisé en direct avec les autres voyageurs. ':'')+'Version '+APPV+(NATIVE?' · app de test':'');
function notes(){let h='';if(inApp)h+=`<div class="note warn stack" role="alert"><div><b>Tu es dans le navigateur d’une autre appli</b> (Messenger, Facebook…). Le voyage ne sera pas gardé dans ton Escale.</div>${isAndroid?`<a class="btn pri" href="${esc(chromeLink(route()))}">Ouvrir dans Chrome</a>`:`<div>Touche <b>⋯</b> en haut, puis <b>Ouvrir dans Safari</b>.</div>`}</div>`;if(St.offline)h+=`<div class="note">Hors ligne : tes ajouts seront envoyés au retour du réseau.</div>`;if(St.mode==='local')h+=`<div class="note">Mode essai : les voyages restent sur cet appareil. Configure Firebase pour les partager.</div>`;if(St.err)h+=`<div class="note warn" role="alert">${esc(St.err)}</div>`;if(St.slow)h+=`<div class="note warn">Les données ne répondent pas encore. Vérifie ta connexion.</div>`;if(St.ro)h+=`<div class="note warn">Lecture seule : demande au propriétaire de t’inviter comme éditeur.</div>`;return h}


/* ---------- Voyage exemple (rien n'est enregistré en ligne) ---------- */
function buildDemo(){
 const d0=today(),st=addDays(d0,-2),D=n=>addDays(st,n),P=[{id:'p1',name:'Samuel'},{id:'p2',name:'Alexandra'},{id:'p3',name:'Léa'}];
 const t={id:'demo',name:'Exemple : Lisbonne entre amis',dest:'Lisbonne, Portugal',start:st,end:D(6),people:P,home:'CAD',cur:'EUR',rate:1.55,rateAuto:false,rateDate:d0,budget:450000,created:0,geo:'Lisbonne, Portugal',lat:38.7223,lng:-9.1393};
 tripMap.demo=t;ME.demo='p1';
 let k=0;const id=()=>'d'+(++k);const L=[];
 const act=(day,time,title,place,lat,lng,done,note)=>L.push({id:id(),type:'act',day,time,title,place,note:note||'',cost:0,cur:'EUR',done:!!done,t:k,geo:place?place+', '+t.dest:'',lat,lng});
 act(D(0),'15:00','Arrivée et check-in','Rua Augusta 100',38.7100,-9.1370,1);
 act(D(0),'19:30','Souper dans Alfama','Alfama',38.7118,-9.1300,1,'Réservé au nom de Samuel.');
 act(D(1),'10:00','Tour en tram 28','Martim Moniz',38.7166,-9.1355,d0>D(1));
 act(D(1),'12:00','Point de vue Senhora do Monte','Miradouro da Senhora do Monte',38.7194,-9.1327,d0>D(1));
 act(D(2),'10:00','Château Saint-Georges','Castelo de São Jorge',38.7139,-9.1335);
 act(D(2),'13:30','Pastéis de Belém','Pastéis de Belém',38.6975,-9.2032,0,'Prendre la file « à emporter », elle avance plus vite.');
 act(D(2),'15:00','Tour de Belém','Torre de Belém',38.6916,-9.2160);
 act(D(2),'19:00','Coucher de soleil au LX Factory','LX Factory',38.7037,-9.1786);
 act(D(3),'09:30','Journée à Sintra : palais de Pena','Palácio da Pena, Sintra',38.7876,-9.3906);
 act(D(4),'11:00','Plage à Cascais','Praia da Rainha, Cascais',38.6963,-9.4207);
 act('', '','Océanorium','Oceanário de Lisboa',38.7635,-9.0937);
 act('','','Musée des azulejos','Museu Nacional do Azulejo',38.7247,-9.1137,0,'Fermé le lundi.');L[L.length-1].closed=[1];
 act('','','Time Out Market','Time Out Market Lisboa',38.7069,-9.1459);L[L.length-1].dur=1;
 act('','','MAAT, musée au bord du fleuve','MAAT Lisboa',38.6958,-9.1945,0,'Fermé le mardi.');L[L.length-1].closed=[2];
 act('','','Parc Eduardo VII','Parque Eduardo VII',38.7287,-9.1527);L[L.length-1].dur=1;
 L.push({id:id(),type:'doc',kind:'vol',title:'Vol Montréal – Lisbonne',date:addDays(st,-1),time:'21:35',ref:'TP4K9Q',addr:'',note:'Bagage en soute inclus.',t:k});
 L.push({id:id(),type:'doc',kind:'hotel',title:'Hôtel Baixa',date:st,time:'15:00',ref:'HB-20391',addr:'Rua Augusta 100, Lisbonne',note:'',t:k,geo:'Rua Augusta 100, Lisbonne',lat:38.7100,lng:-9.1370});
 L.push({id:id(),type:'doc',kind:'vol',title:'Vol Lisbonne – Montréal',date:D(6),time:'13:10',ref:'TP7R2M',addr:'',note:'',t:k});
 const exp=(date,desc,amount,cur,cat,by)=>L.push({id:id(),type:'exp',date,desc,amount,cur,cat,by,mode:'eq',split:['p1','p2','p3'],rate:cur==='EUR'?1.55:undefined,t:k});
 exp(D(0),'Taxi de l’aéroport',3200,'EUR','transport','p2');
 exp(D(0),'Souper dans Alfama',9600,'EUR','food','p1');
 exp(D(1),'Billets de tram (journée)',1950,'EUR','transport','p3');
 exp(D(0),'Hôtel Baixa (6 nuits)',126000,'CAD','lodge','p1');
 exp(d0,'Entrées au château',4500,'EUR','act','p2');
 L.push({id:id(),type:'pay',by:'p3',to:'p1',amount:20000,date:D(1),t:k});
 ['Passeport valide au moins 6 mois après le retour','Assurance voyage','Prévenir la banque du voyage','Adaptateur de prise électrique (type F)'].forEach((x,i)=>L.push({id:id(),type:'todo',text:x,done:i<3,t:k}));
 L.push({id:id(),type:'todo',text:'Télécharger la carte hors ligne de Lisbonne',done:false,t:k});
 const pic=kind=>{try{const c=document.createElement('canvas');c.width=960;c.height=720;const g=c.getContext('2d');let gr;
  if(kind==='sunset'){gr=g.createLinearGradient(0,0,0,720);gr.addColorStop(0,'#2b1b4d');gr.addColorStop(.55,'#e2583a');gr.addColorStop(.66,'#f7b566');g.fillStyle=gr;g.fillRect(0,0,960,720);
   g.fillStyle='#ffd889';g.beginPath();g.arc(470,440,74,0,7);g.fill();g.fillStyle='#1b2746';g.fillRect(0,470,960,250);g.strokeStyle='rgba(255,216,137,.55)';g.lineWidth=5;
   for(let i=0;i<7;i++){g.beginPath();g.moveTo(400-i*14,500+i*30);g.lineTo(540+i*14,500+i*30);g.stroke()}
   g.fillStyle='#120c20';g.fillRect(690,270,96,200);g.fillRect(672,250,132,26);g.beginPath();g.moveTo(738,170);g.lineTo(690,250);g.lineTo(786,250);g.fill()}
  else if(kind==='city'){gr=g.createLinearGradient(0,0,0,720);gr.addColorStop(0,'#7fc3ea');gr.addColorStop(1,'#d9f0fb');g.fillStyle=gr;g.fillRect(0,0,960,720);
   const cols=['#e9c46a','#f4a261','#e76f51','#f1faee','#a8dadc','#e5989b'];for(let i=0;i<9;i++){const x=i*110-10,h=260+((i*53)%140);g.fillStyle=cols[i%cols.length];g.fillRect(x,560-h,104,h);g.fillStyle='#b5403a';g.fillRect(x-4,560-h-18,112,22);g.fillStyle='rgba(30,40,60,.55)';for(let r=0;r<3;r++)for(let q=0;q<3;q++)g.fillRect(x+14+q*30,560-h+30+r*62,18,32)}
   g.fillStyle='#6b6b6b';g.fillRect(0,560,960,160);g.fillStyle='#f2c400';g.fillRect(250,470,420,140);g.fillStyle='#d9a800';g.fillRect(250,580,420,30);g.fillStyle='#bfe6ff';for(let q=0;q<5;q++)g.fillRect(272+q*78,492,58,52);g.fillStyle='#222';g.beginPath();g.arc(320,618,20,0,7);g.arc(600,618,20,0,7);g.fill()}
  else{g.fillStyle='#f3e6d3';g.fillRect(0,0,960,720);g.fillStyle='#e9d6bc';g.beginPath();g.ellipse(480,380,420,250,0,0,7);g.fill();
   [[300,300],[520,250],[700,360],[420,470],[620,500],[250,480]].forEach(([x,y])=>{g.fillStyle='#d9912f';g.beginPath();g.ellipse(x,y,96,70,0,0,7);g.fill();g.fillStyle='#f3c56b';g.beginPath();g.ellipse(x,y-4,74,52,0,0,7);g.fill();g.fillStyle='#7a3d10';[[-22,-10],[14,6],[-4,18],[26,-16]].forEach(([a,b])=>{g.beginPath();g.ellipse(x+a,y+b,12,8,0,0,7);g.fill()})})}
  return c.toDataURL('image/jpeg',.82)}catch(e){return ''}};
 const ph=(kind,vid)=>{const d=pic(kind);if(!d)return null;const pid=id();L.push({id:pid,type:'doc',kind:'photo',data:d,w:960,h:720,vlog:vid,t:k});return pid};
 const v1=id(),v2=id();
 L.push({id:v1,type:'doc',kind:'vlog',title:'Tour en tram 28',day:D(1),place:'Martim Moniz',desc:'Le tram jaune grimpe dans les ruelles d’Alfama. On s’est collés à la fenêtre tout le long : prendre le premier départ du matin pour éviter la file!',rating:5,videos:[],photos:[ph('city',v1)].filter(Boolean),by:'p2',t:k});
 L.push({id:v2,type:'doc',kind:'vlog',title:'Coucher de soleil et pastéis',day:D(1),place:'Belém',desc:'Des pastéis encore chauds, puis le soleil qui se couche derrière la tour. Meilleure soirée du voyage jusqu’ici.',rating:4,videos:[],photos:[ph('sunset',v2),ph('pastry',v2)].filter(Boolean),by:'p1',t:k});
 St.items.demo=L.map(clean);
}
const demoBar=()=>`<div class="demo-bar" role="note"><div><b>Voyage exemple</b> · explore et modifie tout, rien n’est enregistré.</div>
<div class="row"><button class="btn" data-act="newtrip">Créer mon vrai voyage</button><a class="btn ghost" href="#">Quitter l’exemple</a></div></div>`;

// Ciel animé des bandeaux (accueil et voyages). Les délais suivent l'horloge : pas de saut quand l'écran se redessine.
function skyHtml(){const hr=new Date().getHours(),night=hr<6||hr>=20,dusk=hr>=17&&hr<20,now=Date.now()/1000,dl=(dur,off=0)=>`animation-delay:${-((now+off)%dur).toFixed(1)}s`;
 const P='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="transform:rotate(90deg)"><path fill="currentColor" d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>';
 return `<div class="hsky${night?' night':dusk?' dusk':''}" aria-hidden="true">${night?'<span class="hmoon"></span><span class="hstar s1"></span><span class="hstar s2"></span><span class="hstar s3"></span>':'<span class="hsun"></span>'}<span class="hcloud q1" style="${dl(48,7)}"></span><span class="hcloud q2" style="${dl(64,31)}"></span><span class="hcloud q3" style="${dl(40,19)}"></span><span class="hfar" style="${dl(22)}"><span class="ftr"></span>${P}</span></div>`}
function home(){
 const d0=today(),ts=St.trips.slice().sort((a,b)=>(a.start||'').localeCompare(b.start||''));
 const now=ts.filter(t=>t.start<=d0&&t.end>=d0),next=ts.filter(t=>t.start>d0),past=ts.filter(t=>t.end<d0).reverse();
 const chev='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>';
 const mon=x=>D(x).toLocaleDateString('fr-CA',{month:'short'}).replace('.','');
 const bal=t=>{if(!ME[t.id]||!St.items[t.id])return '';const v=balances(t)[ME[t.id]]||0;return v>0?`<span class="pill pos2">On te doit ${money(v,t.home)}</span>`:v<0?`<span class="pill neg2">Tu dois ${money(-v,t.home)}</span>`:`<span class="pill">Tu es quitte</span>`};
 const PLN='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="transform:rotate(90deg)"><path fill="currentColor" d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>';
 const flag=t=>{const f=[...new Set(stopsOf(t).map(x=>ccFlag(x.cc)).filter(Boolean))];return `<span class="hflag" aria-hidden="true">${f.length?f.join(''):curFlag(t.cur||t.home)}</span>`};
 const prog=(p,lbl)=>`<span class="hprog" role="img" aria-label="${esc(lbl)}"><span class="hline"><i style="width:${p}%"></i></span><b style="left:${p}%">${PLN}</b></span>`;
 let ri=0;
 const row=(t,sub,muted)=>{let extra='',stamp='';
  if(!muted&&t.start>d0){const n=diffDays(d0,t.start),tot=Math.max(n,t.created?Math.ceil((D(t.start)-new Date(t.created))/864e5):60,1);extra=prog(Math.round(Math.min(96,Math.max(4,(1-n/tot)*100))),'Départ dans '+n+' jours')}
  if(muted)stamp=`<span class="stamp" aria-hidden="true">Voyagé<small>${D(t.end).getFullYear()}</small></span>`;
  return `<a class="hrow${muted?' muted':''}" href="#t-${esc(t.id)}" style="--i:${ri++}"><span class="dblock"><b>${D(t.start).getDate()}</b><span>${esc(mon(t.start))}</span></span>
<span class="grow"><span class="t1">${flag(t)}${esc(t.name)}</span><span class="sub">${sub}</span>${extra}</span>${stamp}${chev}</a>`};
 const sd=x=>D(x).toLocaleDateString('fr-CA',{day:'numeric',month:'short'});
 const balTxt=t=>{if(!ME[t.id]||!St.items[t.id])return '';const v=balances(t)[ME[t.id]]||0;return v>0?'On te doit '+money(v,t.home):v<0?'Tu dois '+money(-v,t.home):''};
 const pass=(t,on)=>{const ds=days(t),i=ds.indexOf(d0),n=diffDays(d0,t.start),nx=on&&St.items[t.id]?nextUp(t):null,bt=balTxt(t);
  const fl=[...new Set(stopsOf(t).map(x=>ccFlag(x.cc)).filter(Boolean))].join('')||curFlag(t.cur||t.home);
  return `<a class="pass${on?' on':''}" href="#t-${esc(t.id)}" style="--i:${ri++}"><div class="ptop"><div class="pttl"><b><span aria-hidden="true">${fl}</span> ${esc(t.name)}</b><span class="pcd">${on?'En cours':n===1?'Demain':'À venir'}</span></div>
<div class="proute"><div class="ppt"><small>DÉPART</small><strong>${esc(sd(t.start))}</strong></div><div class="pline">${PLN}</div><div class="ppt r"><small>RETOUR</small><strong>${esc(sd(t.end))}</strong></div></div></div>
<div class="ptear"></div><div class="pstub"><div class="pbig">${on?'Jour '+(i+1)+'<span>sur '+ds.length+'</span>':n+'<span>'+(n===1?'jour':'jours')+' avant le départ</span>'}</div><div class="pwho">${on&&nx?'Prochain · '+esc(untilTxt(nx))+'<br>'+esc(nx.title):esc(String(t.dest||'').split(',')[0])+'<br>'+t.people.length+' voyageur'+(t.people.length>1?'s':'')}</div></div>${bt?`<div class="pfoot">${esc(bt)}</div>`:''}</a>`};
 const cur=t=>{const ds=days(t),i=ds.indexOf(d0),nx=St.items[t.id]?nextUp(t):null;
  return `<a class="nowcard" href="#t-${esc(t.id)}" style="--i:${ri++}"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><div class="t1" style="font-size:18px">${flag(t)}${esc(t.name)}</div><div class="sub">${esc(t.dest)}</div></div>${chev}</div>
<div class="nowday">Jour ${i+1}<span> sur ${ds.length}</span></div>${prog(ds.length>1?Math.round(i/(ds.length-1)*92+4):50,'Jour '+(i+1)+' sur '+ds.length)}
${nx?`<div class="nownext"><span class="sub">Prochain · <b style="color:var(--sun)">${esc(untilTxt(nx))}</b></span><span class="t1">${nx.time?esc(nx.time)+' · ':''}${esc(nx.title)}</span></div>`:''}
<div class="row" style="flex-wrap:wrap;gap:6px">${bal(t)}${St.items[t.id]?`<span class="pill">${money(spent(t),t.home)} dépensés</span>`:''}</div></a>`};
 const demo=`<a class="hrow democard2" href="#t-demo"><span class="ico s">${I.pin}</span><span class="grow"><span class="t1">Voir un voyage exemple</span><span class="sub">Lisbonne entre amis · sans compte</span></span>${chev}</a>`;
 let body='';
 if(!St.loaded)body=`<div class="card empty">Connexion…</div>`;
 else if(!ts.length)body=`<div class="welcome"><h2>Ton premier voyage commence ici.</h2><p class="sub">Le programme jour par jour, la carte, les réservations et les dépenses partagées entre amis, au même endroit.</p>
<button class="btn pri full" data-act="newtrip">Créer un voyage</button><button class="btn full" data-act="joinform">Rejoindre avec un lien d’invitation</button>${NATIVE&&St.mode==='fb'&&!isGoogle()?`<button class="btn full" data-act="gloginopen">J’ai déjà des voyages : me connecter avec Google</button>`:''}${NATIVE?'':`<label class="btn full" style="cursor:pointer">Importer une sauvegarde<input type="file" accept=".json,application/json" data-file="import" hidden></label>`}</div>
<div class="hsec">Découvrir</div>${demo}`;
 else{
  if(now.length)body+=`<div class="hsec">En cours</div><div class="passes">${now.map(t=>pass(t,1)).join('')}</div>`;
  if(next.length)body+=`<div class="hsec">À venir</div><div class="passes">${next.map(t=>pass(t,0)).join('')}</div>`;
  if(past.length)body+=`<div class="hsec">Terminés</div><div class="hlist">${past.map(t=>row(t,esc(t.dest)+(St.items[t.id]?' · '+money(spent(t),t.home):''),1)).join('')}</div>`;
  if(NATIVE)body+=`<div class="hsec">Découvrir</div>${demo}<div class="hlinks"><button class="hl" data-act="joinform">Rejoindre avec un lien</button></div>${acctLine()}`;else
  body+=`<div class="hsec">Outils</div><div class="tools"><button class="tool" data-act="savelinks">${EIC('save',62)}<b>Sauvegarder</b><span>pour retrouver tes voyages</span></button><button class="tool" data-act="joinform">${EIC('join',62)}<b>Rejoindre</b><span>avec le lien d’un ami</span></button><label class="tool">${EIC('import',62)}<b>Importer</b><span>un fichier de voyage</span><input type="file" accept=".json,application/json" data-file="import" hidden></label></div><div class="hsec">Découvrir</div>${demo}`}
 const hr=new Date().getHours(),night=hr<6||hr>=20,dusk=hr>=17&&hr<20;
 const meName=(()=>{for(const t of St.trips){const p=ME[t.id]&&t.people.find(x=>x.id===ME[t.id]);if(p&&p.name)return p.name}return ''})();
 const hello=(hr>=5&&hr<12?'Bon matin':hr>=12&&hr<18?'Bon après-midi':'Bonsoir')+(meName?', '+meName:'');
 const sky=skyHtml();
 return `<div class="band hband">${sky}<div class="bin"><div class="row" style="justify-content:space-between"><div class="brand">Escale</div><span class="row" style="gap:8px"><button class="btn onband" data-act="help" data-v="home" aria-label="Comment fonctionne Escale" style="width:44px;padding:0;font:700 20px/1 Georgia,serif;font-style:italic">i</button>${ts.length?`<button class="btn onband" data-act="newtrip" aria-label="Nouveau voyage" style="width:44px;padding:0;font-size:24px;font-weight:400">+</button>`:''}</span></div>
<div class="hhello">${esc(hello)}</div><div class="hdate">${esc(new Date().toLocaleDateString('fr-CA',{weekday:'long',day:'numeric',month:'long'}))}</div>
<h1>Mes voyages</h1></div></div>
<div class="wrap stack">${notes()}
${acctNudge()}${St.loaded&&!(NATIVE&&St.mode==='fb')&&!linksSaved()?`<div class="note stack"><div><b>Sauvegarde tes liens</b> : si tu changes de téléphone, ils te permettront de retrouver tous tes voyages.</div><button class="btn pri" data-act="savelinks">Sauvegarder mes liens</button></div>`:''}
${Object.keys(St.missing).filter(id=>mine.includes(id)).map(id=>`<div class="card row"><div class="grow sub">Un voyage a été supprimé par un des voyageurs.</div><button class="btn sm" data-act="forget" data-id="${esc(id)}">Retirer</button></div>`).join('')}
${installCard()}${body}
<p class="foot">${esc(modeLine())}</p></div>
${ts.length?`<div class="fab" style="bottom:0;padding-bottom:calc(16px + env(safe-area-inset-bottom))"><button class="btn" data-act="newtrip">+ Nouveau voyage</button></div>`:''}`}

function tPlan(t){
 const acts=items(t,'act'),d0=today(),ds=days(t);
 const row=a=>`<div class="sw${a.done?' isdone':''}" data-drag="act" data-id="${esc(a.id)}"><div class="swbg" aria-hidden="true">Supprimer</div><div class="it${a.done?' done':''}${V.pop===a.id?' pop':''}"><span class="grip" role="img" aria-label="Glisser pour déplacer"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg></span><button class="chk" data-act="tdone" data-id="${esc(a.id)}" aria-pressed="${!!a.done}" aria-label="Marquer « ${esc(a.title)} » comme fait">${a.done?I.check:''}</button>
<button class="main" data-act="editact" data-id="${esc(a.id)}"><span class="time">${esc(a.time||'—')}</span><span class="grow"><span class="t1">${esc(a.title)}</span>${a.place||a.auto?`<span class="sub">${esc(a.place||'')}${a.auto&&a.day?(a.place?' · ':'')+'placée par l’appli':''}${a.place&&typeof a.lat!=='number'&&a.geo===geoQuery(t,a)?'<span class="nf"> · introuvable sur la carte : touche pour corriger</span>':''}</span>`:''}</span>${a.cost?`<span class="amt sub">${money(a.cost,a.cur||t.home)}</span>`:''}</button></div></div>`;
 const sorted=l=>l.slice().sort((a,b)=>(a.time||'99').localeCompare(b.time||'99'));
 loadWx(t);const W=wxCache[wxKey(t)],wd=d=>{const x=W&&W.days&&W.days.find(y=>y.d===d);if(!x)return '';const l=WX[x.code]||['—','cloud'];return `<span class="wxpill" title="${esc(l[0])}">${SV(WI[l[1]],15)}${Math.round(x.max)}°</span>`};
 const nowM=(()=>{const n=new Date();return n.getHours()*60+n.getMinutes()})();
 // Une journée : ligne de temps, trajets entre les activités, résumé, avion « maintenant », journée complétée.
 const dayBody=(d,l)=>{let km=0,out='',nowDone=d!==d0,prev=null;
  l.forEach((a,k)=>{
   if(prev&&hasGeo(prev)&&hasGeo(a)){const e=estTravel(prev,a,MODE,true);km+=e.d;out+=`<div class="trv">↓ ${fmtDur(e.s)} ${MTXT[e.how]||''}</div>`}
   if(!nowDone&&a.time&&toMin(a.time)>nowM){out+=`<div class="nowmark"><span class="np">${SV('<path fill="currentColor" stroke="none" d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>',14)}</span>Maintenant · ${fromMin(nowM)}</div>`;nowDone=true}
   out+=row(a);if(hasGeo(a))prev=a});
  if(!nowDone&&l.length)out+=`<div class="nowmark"><span class="np">✈</span>Maintenant · ${fromMin(nowM)}</div>`;
  const hrs=l.reduce((s,a)=>s+actDur(a),0),all=l.length&&l.every(a=>a.done),burst=all&&l.some(a=>a.id===V.pop);
  return {out,sum:l.length?`<span class="dsum">${l.length} activité${l.length>1?'s':''} · ${hrs} h${km?' · '+fmtKm(km):''}</span>`:'',done:all?`<div class="ddone${burst?' burst':''}">Journée complétée ✓${burst?'<i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>':''}</div>`:''}};
 let h=ds.map((d,i)=>{const l=sorted(acts.filter(a=>a.day===d)),B=dayBody(d,l);return `<div class="dayblk${d<d0?' past':''}" style="--i:${i}"><div class="dayh${d===d0?' isnow':''}" id="d-${d}"><span><b>Jour ${i+1}</b> · ${esc(fmtDay(d))}${d===d0?'<span class="today"><i class="pulse"></i>Aujourd’hui</span>':''}${wd(d)}${B.sum}</span><button class="btn sm" data-act="newact" data-day="${d}" style="min-height:36px;padding:0 10px" aria-label="Ajouter une activité au jour ${i+1}">+ Ajouter</button></div>
<div class="card tline" style="padding:4px 14px" data-drop="act" data-day="${d}">${l.length?B.out:`<div class="sub empty" style="padding:12px 0">Rien de prévu pour l’instant.</div>`}</div>${B.done}</div>`}).join('');
 const ideas=sorted(acts.filter(a=>!a.day||!ds.includes(a.day)));
 h=`<button class="card row lostbtn orgbtn" data-act="org"><span class="ico">${I.pin}</span><span class="grow"><span class="t1">Organiser mes jours</span><span class="sub">${ideas.length?ideas.length+' idée'+(ideas.length>1?'s':'')+' à placer : l’appli les répartit par quartier, jour par jour.':'Ajoute tes envies dans « Idées » : l’appli les répartit par quartier, jour par jour.'}</span></span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg></button>`+h;
 h+=`<div class="dayh"><span><b>Idées</b> · pas encore placées</span><button class="btn sm" data-act="newact" data-day="" style="min-height:36px;padding:0 10px">+ Ajouter une idée</button></div><div class="card" style="padding:4px 14px" data-drop="act" data-day="">${ideas.length?ideas.map(row).join(''):`<div class="sub empty" style="padding:12px 0">Note ici les envies sans date : tu les placeras plus tard.</div>`}</div>`;
 return h}

/* ---------- Organisateur d'itinéraire : répartit les activités sur les jours ---------- */
const DURS=[[1,'1 h'],[2,'2 h'],[3,'3 h'],[4,'Demi-journée (4 h)'],[7,'Journée entière']];
const WD=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'];
const actDur=a=>+a.dur||2;
const hasGeo=a=>typeof a.lat==='number'&&typeof a.lng==='number';
const toMin=v=>{const [h,m]=String(v).split(':');return (+h||0)*60+(+m||0)},fromMin=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const avgP=l=>({lat:l.reduce((s,p)=>s+p.lat,0)/l.length,lng:l.reduce((s,p)=>s+p.lng,0)/l.length});
const rnd=seed=>()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Une activité est « fixe » si elle a déjà un jour et une heure (ou un jour, si on ne réorganise pas tout).
let ORG_OVR=null; // activité en cours d'enregistrement (avant que la base l'ait renvoyée)
function orgSets(t,all,mode){const ds=days(t),d0=today();let acts=items(t,'act');
 if(ORG_OVR){acts=acts.filter(a=>a.id!==ORG_OVR.id);acts.push(ORG_OVR)}acts=acts.filter(a=>!a.done);
 const autoMov=a=>a.auto&&!(ds.includes(a.day)&&a.day<d0);
 if(mode==='auto'){const mov=acts.filter(autoMov);return {ds,pd:ds.filter(d=>d>=d0),acts,mov,fix:acts.filter(a=>!autoMov(a)&&ds.includes(a.day))}}
 const fixed=a=>ds.includes(a.day)&&(!!a.time||!all)&&!autoMov(a);return {ds,pd:ds.filter(d=>d>=d0),acts,fix:acts.filter(fixed),mov:acts.filter(a=>!fixed(a))}}
function orgCap(t,d,ds){const i=ds.indexOf(d),N=ds.length;return N===1?9:(i===0||i===N-1)?4:8}
function orgRun(t,x){const {ds:all,pd:ds,fix,mov}=orgSets(t,x.all,x.mode),r=rnd(x.seed*7919+13),asg={};
 const open=(a,d)=>!(a.closed||[]).includes(D(d).getDay());
 const cap={},load={};ds.forEach(d=>{cap[d]=orgCap(t,d,all);load[d]=fix.filter(a=>a.day===d).reduce((s,a)=>s+actDur(a)+0.25,0)});
 // Jours qui ont déjà des activités prévues : leur quartier sert de point d'attache.
 const ctr={},cnt={};ds.forEach(d=>{const g=fix.filter(a=>a.day===d&&hasGeo(a));if(g.length){ctr[d]=avgP(g);cnt[d]=g.length}});
 const R=x.seed>1?2000*(0.6+r()*0.9):2000; // distance pour « même quartier » (varie quand on demande une autre répartition)
 const hrs=m=>m.reduce((s,a)=>s+actDur(a)+0.25,0),maxCap=Math.max(8,...ds.map(d=>cap[d]));
 // 1. Regrouper les activités proches (≈ 2 km) tant que la journée n'est pas trop chargée.
 let cl=mov.filter(hasGeo).map(a=>({m:[a]}));
 const far=(A,B)=>Math.max(...A.m.flatMap(a=>B.m.map(b=>hav(a,b))));
 const cen=A=>avgP(A.m);
 const step=(ok,dist)=>{let bi=-1,bj=-1,bd=Infinity;for(let i=0;i<cl.length;i++)for(let j=i+1;j<cl.length;j++){const d=dist(cl[i],cl[j])*(x.seed>1?0.9+r()*0.2:1);if(d<bd&&ok(cl[i],cl[j],d)){bd=d;bi=i;bj=j}}
  if(bi<0)return false;cl[bi]={m:[...cl[bi].m,...cl[bj].m]};cl.splice(bj,1);return true};
 while(step((A,B,d)=>d<=R&&hrs(A.m)+hrs(B.m)<=maxCap,far));
 // 2. Plus de groupes que de jours : on fusionne les groupes les plus proches.
 while(cl.length>ds.length&&step(()=>true,(A,B)=>hav(cen(A),cen(B))));
 // 3. Chaque groupe (les plus gros d'abord) va au jour qui lui convient le mieux.
 const used={};
 cl.map(A=>({A,h:hrs(A.m),c:cen(A)})).sort((p,q)=>q.h-p.h).forEach(({A,h,c})=>{
  let l=ds.filter(d=>A.m.every(a=>open(a,d)));if(!l.length)l=ds.filter(d=>A.m.some(a=>open(a,d)));if(!l.length)return;
  const fits=d=>load[d]+h<=cap[d];
  const near=l.filter(d=>ctr[d]&&hav(c,ctr[d])<=R*1.5&&fits(d)).sort((p,q)=>hav(c,ctr[p])-hav(c,ctr[q]));
  const d=near[0]||l.slice().sort((p,q)=>(fits(q)-fits(p))||((used[p]?1:0)-(used[q]?1:0))||((cap[q]-load[q])-(cap[p]-load[p]))||(x.seed>1?r()-0.5:0))[0];
  A.m.forEach(a=>{asg[a.id]=d});load[d]+=h;used[d]=1;
  const n=cnt[d]||0;ctr[d]=ctr[d]?{lat:(ctr[d].lat*n+c.lat*A.m.length)/(n+A.m.length),lng:(ctr[d].lng*n+c.lng*A.m.length)/(n+A.m.length)}:c;cnt[d]=n+A.m.length});
 // 4. Corrections : jour de fermeture ou journée trop chargée → seule l'activité concernée change de jour.
 const move=a=>{const from=asg[a.id];if(from){load[from]-=actDur(a)+0.25}
  const l=ds.filter(d=>d!==from&&open(a,d));if(!l.length){if(from&&open(a,from)){load[from]+=actDur(a)+0.25;return}asg[a.id]='';return}
  const fit=l.filter(d=>load[d]+actDur(a)+0.25<=cap[d]).sort((p,q)=>(ctr[p]?hav(a,ctr[p]):5e6)-(ctr[q]?hav(a,ctr[q]):5e6));
  const d=fit[0]||(from&&open(a,from)?from:l.slice().sort((p,q)=>(load[p]-cap[p])-(load[q]-cap[q]))[0]);asg[a.id]=d;load[d]+=actDur(a)+0.25};
 mov.filter(a=>asg[a.id]&&!open(a,asg[a.id])).forEach(move);
 ds.forEach(d=>{let g=0;while(load[d]>cap[d]&&g++<20){const m=mov.filter(a=>asg[a.id]===d);if(m.length<2)break;const c=ctr[d]||avgP(m.filter(hasGeo).length?m.filter(hasGeo):[{lat:0,lng:0}]);
  const a=m.slice().sort((p,q)=>(hasGeo(q)?hav(q,c):0)-(hasGeo(p)?hav(p,c):0))[0],before=asg[a.id];move(a);if(asg[a.id]===before)break}});
 // 5. Activités sans position : là où il reste le plus de temps.
 mov.filter(a=>!hasGeo(a)).sort((a,b)=>actDur(b)-actDur(a)).forEach(a=>{const l=ds.filter(d=>open(a,d)).sort((p,q)=>(load[p]-cap[p])-(load[q]-cap[q]));if(!l.length){asg[a.id]='';return}asg[a.id]=l[0];load[l[0]]+=actDur(a)+0.25});
 x.asg=asg}
// Ordre et heures d'une journée : départ de l'hôtel, puis l'activité la plus proche à chaque fois.
function orgDay(t,d,x){const {ds,fix,mov}=orgSets(t,x.all,x.mode),i=ds.indexOf(d);
 const timed=fix.filter(a=>a.day===d&&a.time).map(a=>({a,s:toMin(a.time),e:toMin(a.time)+actDur(a)*60,fixed:1}));
 const todo=[...fix.filter(a=>a.day===d&&!a.time),...mov.filter(a=>x.asg[a.id]===d)];
 const h=hotelFor(t,d);
 let pos=h||null;const ord=[],left=todo.filter(hasGeo);
 if(left.length&&left.length<=7){// petit nombre : on essaie tous les ordres et on garde le plus court
  let best=null,bc=Infinity;const go=(path,rest,c)=>{if(c>=bc)return;if(!rest.length){bc=c;best=path;return}rest.forEach((p,j)=>{const last=path.length?path[path.length-1]:pos;go([...path,p],rest.filter((_,k)=>k!==j),c+(last?hav(last,p):0))})};go([],left,0);ord.push(...best)}
 else while(left.length){let bj=0;if(pos){let bd=Infinity;left.forEach((a,j)=>{const dd=hav(pos,a);if(dd<bd){bd=dd;bj=j}})}const a=left.splice(bj,1)[0];ord.push(a);pos=a}
 ord.push(...todo.filter(a=>!hasGeo(a)));
 let cur=i===0&&ds.length>1?14*60:9*60+30;if(d===today()){const n=new Date();cur=Math.max(cur,n.getHours()*60+n.getMinutes()+30)}let lunch=false,prev=h||null;const out=[];
 // Trajet depuis le dernier endroit où l'on se trouve (activité placée ou activité déjà prévue à heure fixe).
 const leg=(from,a)=>{const e=from&&hasGeo(a)&&hasGeo(from)?estTravel(from,a,MODE,true):null;return {e,tr:e?Math.min(180,Math.round(e.s/60)):(out.length?15:0)}};
 const lastFixed=at=>timed.filter(f=>f.e<=at&&hasGeo(f.a)).sort((p,q)=>q.e-p.e)[0];
 ord.forEach(a=>{let from=prev;const lf=lastFixed(cur);if(lf&&(!out.length||lf.e>=out[out.length-1].e))from=lf.a;
  let {e,tr}=leg(from,a);let start=cur+tr;
  if(!lunch&&start>=12*60){start+=start>=13*60?30:60;lunch=true}
  start=Math.ceil(start/15)*15;
  for(let g=0;g<10;g++){const c=timed.find(f=>start<f.e&&start+actDur(a)*60>f.s);if(!c)break;from=hasGeo(c.a)?c.a:from;({e,tr}=leg(from,a));start=Math.ceil((c.e+tr)/15)*15}
  out.push({a,s:start,e:start+actDur(a)*60,tr,trd:e?e.d:0,how:e?e.how:'',from:from===h&&h?'hôtel':''});cur=start+actDur(a)*60;if(hasGeo(a))prev=a});
 return [...out,...timed].sort((p,q)=>p.s-q.s)}
function autoPlace(t,it){ORG_OVR=it;const x={all:false,seed:1,mode:'auto'};
 try{orgRun(t,x);const {pd,mov}=orgSets(t,false,'auto'),upd={};
  pd.forEach(d=>orgDay(t,d,x).forEach(p=>{if(mov.some(a=>a.id===p.a.id))upd[p.a.id]={day:d,time:fromMin(p.s)}}));
  const prev=[];let mine=null,moved=0;
  mov.forEach(a=>{const u=upd[a.id]||{day:'',time:''};if(a.id===it.id)mine=u;if(u.day===(a.day||'')&&u.time===(a.time||''))return;if(a.id!==it.id){prev.push({...a});if(a.day)moved++}Save.item(t.id,{...a,...u,auto:true})});
  const ds=days(t),msg=mine&&mine.day?'« '+it.title+' » placée : Jour '+(ds.indexOf(mine.day)+1)+' à '+mine.time.replace(':',' h ')+(moved?' · '+moved+' autre'+(moved>1?'s':'')+' ajustée'+(moved>1?'s':''):''):'Aucun jour libre : « '+it.title+' » reste en idée.';
  const undo=()=>{prev.forEach(a=>Save.item(t.id,a));Save.item(t.id,{...it,day:'',time:'',auto:false});toast('Placement annulé : gardée en idée.')};
  toast(msg,mine&&mine.day?undo:null)}
 finally{ORG_OVR=null}}
function openOrg(t){const x={all:false,seed:1};orgRun(t,x);V.sheet={type:'org',x};paintSheet()}
function orgHtml(t,s,wrap,cancel){const x=s.x,{ds:allD,pd:ds,mov,fix}=orgSets(t,x.all),movIds=new Set(mov.map(a=>a.id));
 if(!ds.length)return wrap('Organiser mes jours',`<div class="sub">Ce voyage est terminé : il n’y a plus de jours à organiser.</div>${cancel}`);
 if(!mov.length)return wrap('Organiser mes jours',`<div class="sub">Il n’y a aucune activité à placer. Ajoute tes envies dans « Idées » (sans choisir de jour), puis reviens ici.</div><label class="ck"><input type="checkbox" data-chk="all" ${x.all?'checked':''}>Réorganiser aussi les activités déjà placées sans heure</label>${cancel}`);
 const days=ds.map(d=>{const i=allD.indexOf(d),l=orgDay(t,d,x),act=l.reduce((s,p)=>s+actDur(p.a),0),trm=l.reduce((s,p)=>s+(p.tr||0),0),tot=act+trm/60,cap=orgCap(t,d,allD);
  return `<div class="orgday"><div class="row" style="justify-content:space-between"><b>Jour ${i+1} · ${esc(fmtDay(d))}</b><span class="sub${tot>cap?' neg':''}">${act?act+' h'+(trm?' + '+fmtDur(trm*60)+' de trajet':'')+(tot>cap?' · chargé':''):'libre'}</span></div>
${l.map(p=>`${p.tr?`<div class="orgtr">↓ ${fmtDur(p.tr*60)} ${MTXT[p.how]||''}${p.trd?' · '+fmtKm(p.trd):''}${p.from?' depuis l’hôtel':''}</div>`:''}<div class="orgit"><span class="time">${fromMin(p.s)}</span><span class="grow"><span class="t1">${esc(p.a.title)}</span><span class="sub">${p.fixed||!movIds.has(p.a.id)?'Déjà prévu · ':''}${esc(DURS.find(z=>z[0]===actDur(p.a))?.[1]||actDur(p.a)+' h')}${(p.a.closed||[]).length?' · fermé '+p.a.closed.map(n=>WD[n]).join(', '):''}${hasGeo(p.a)?'':' · pas sur la carte'}</span></span>${movIds.has(p.a.id)?`<select data-org="${esc(p.a.id)}" aria-label="Changer le jour de « ${esc(p.a.title)} »">${ds.map((dd,j)=>`<option value="${dd}" ${dd===d?'selected':''}>J${allD.indexOf(dd)+1}</option>`).join('')}<option value="">Idée</option></select>`:''}</div>`).join('')||'<div class="sub">Journée libre</div>'}</div>`}).join('');
 const un=mov.filter(a=>!x.asg[a.id]);
 return wrap('Organiser mes jours',`<div class="sub">Proposition : les activités proches sont regroupées le même jour, dans l’ordre le plus court à partir de l’hôtel. Trajets estimés ${MODE==='foot'?'à pied jusqu’à 2 km, puis en transport':MTXT[MODE]} (mode choisi dans l’onglet Carte). Rien n’est enregistré avant « Appliquer ».</div>
${days}${un.length?`<div class="orgday"><b>Restent en idées</b>${un.map(a=>`<div class="orgit"><span class="grow t1">${esc(a.title)}</span><select data-org="${esc(a.id)}" aria-label="Choisir le jour de « ${esc(a.title)} »"><option value="">Idée</option>${ds.map((dd,j)=>`<option value="${dd}">J${allD.indexOf(dd)+1}</option>`).join('')}</select></div>`).join('')}</div>`:''}
<label class="ck"><input type="checkbox" data-chk="all" ${x.all?'checked':''}>Réorganiser aussi les activités déjà placées sans heure</label>
<button class="btn pri" type="submit">Appliquer ce programme</button><button type="button" class="btn" data-act="orgagain">Proposer une autre répartition</button>${cancel}`)}
function applyOrg(t,x){const {pd:ds,fix,mov}=orgSets(t,x.all),prev=[],upd={};
 ds.forEach(d=>orgDay(t,d,x).forEach(p=>{if(p.fixed)return;upd[p.a.id]={day:d,time:fromMin(p.s)}}));
 mov.forEach(a=>{if(!upd[a.id])upd[a.id]={day:'',time:''}});
 const movIds=new Set(mov.map(a=>a.id));
 [...fix,...mov].forEach(a=>{const u=upd[a.id];if(!u)return;const auto=movIds.has(a.id)?!!u.day:a.auto;if(u.day===(a.day||'')&&u.time===(a.time||'')&&!!auto===!!a.auto)return;prev.push({...a});const n={...a,...u};if(auto)n.auto=true;else delete n.auto;Save.item(t.id,n)});
 V.sheet=null;paintSheet();
 toast(prev.length?'Programme appliqué : '+prev.length+' activité'+(prev.length>1?'s':'')+' placée'+(prev.length>1?'s':'')+'.':'Rien à changer.',prev.length?()=>{prev.forEach(a=>Save.item(t.id,a));toast('Programme annulé.')}:null)}

const DAYC=['#0A74B4','#E5484D','#0E2233','#38A3E0','#B45309','#6D28D9','#0F766E'];
/* ---------- Itinéraire du jour : hébergement → activités ---------- */
const MODES={foot:['À pied','walking',4.5],transit:['Transport','transit',20],car:['Auto','driving',25],bike:['Vélo','bicycling',14]};
const MTXT={foot:'à pied',transit:'en transport',car:'en auto',bike:'à vélo'};
const CAR_TRAFIC=1.35,CAR_PARK=180; // marge trafic en ville + stationnement (secondes) par trajet en auto
// Estimation d'un trajet (sans réseau). mixed = à pied pour les courtes distances, transport au-delà de 2 km.
function estTravel(a,b,mode,mixed){const d0=hav(a,b);
 if(mode==='transit'||(mode==='foot'&&mixed&&d0*1.3>2000)){if(d0*1.3<=800)return {d:d0*1.3,s:d0*1.3/(4.5/3.6),how:'foot'};const d=d0*1.35;return {d,s:600+d/(20/3.6),how:'transit'}}
 if(mode==='car'){const d=d0*1.4;return {d,s:CAR_PARK+d/(25/3.6),how:'car'}}
 if(mode==='bike'){const d=d0*1.3;return {d,s:d/(14/3.6),how:'bike'}}
 const d=d0*1.3;return {d,s:d/(4.5/3.6),how:'foot'}}
let MODE=lsGet('escale-mode','foot');if(!MODES[MODE])MODE='foot';
let BACK=lsGet('escale-retour',true);
const hav=(a,b)=>{const R=6371000,r=x=>x*Math.PI/180,dLa=r(b.lat-a.lat),dLo=r(b.lng-a.lng),h=Math.sin(dLa/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dLo/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
const fmtKm=m=>m<1000?Math.max(10,Math.round(m/10)*10)+' m':(m/1000).toFixed(m<10000?1:0).replace('.',',')+' km';
const fmtDur=sec=>{const m=Math.max(1,Math.round(sec/60));return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+String(m%60).padStart(2,'0'):'')};
function hotelFor(t,day){const hs=items(t,'doc').filter(x=>x.kind==='hotel'&&typeof x.lat==='number');if(!hs.length)return null;
 const before=hs.filter(x=>x.date&&x.date<=day).sort((a,b)=>b.date.localeCompare(a.date));
 return before[0]||hs.slice().sort((a,b)=>(a.date||'').localeCompare(b.date||''))[0]}
function dayStops(t,day){
 const acts=items(t,'act').filter(a=>a.day===day).sort((a,b)=>(a.time||'99:99').localeCompare(b.time||'99:99')||(a.t||0)-(b.t||0));
 const h=hotelFor(t,day),stops=[],tg=acts.filter(a=>a.time&&hasGeo(a)),ug=acts.filter(a=>!a.time&&hasGeo(a));
 let pos=tg.length?tg[tg.length-1]:h;const geo=[...tg];
 while(ug.length){let bj=0;if(pos){let bd=Infinity;ug.forEach((a,j)=>{const dd=hav(pos,a);if(dd<bd){bd=dd;bj=j}})}pos=ug.splice(bj,1)[0];geo.push(pos)}
 if(h)stops.push({kind:'hotel',title:h.title,lat:h.lat,lng:h.lng,sub:h.addr});
 geo.forEach((a,i)=>stops.push({kind:'act',n:i+1,title:a.title,time:a.time,lat:a.lat,lng:a.lng,sub:a.place,id:a.id,done:a.done}));
 if(h&&geo.length&&BACK)stops.push({kind:'hotel',back:true,title:h.title,lat:h.lat,lng:h.lng,sub:h.addr});
 return {stops,hotel:h,acts,miss:acts.filter(a=>a.place&&typeof a.lat!=='number'&&a.geo===geoQuery(t,a)),wait:acts.filter(a=>a.place&&a.geo!==geoQuery(t,a))}}
const routeCache=lsGet('escale-routes2',{}),approx={},routeBusy={};
const routeKey=(st,mode)=>mode+':'+st.map(x=>x.lat.toFixed(5)+','+x.lng.toFixed(5)).join(';');
async function fetchRoute(st,mode,key){routeBusy[key]=1;let out=null;
 if(mode!=='transit')try{const r=await fetch('https://routing.openstreetmap.de/routed-'+mode+'/route/v1/driving/'+st.map(x=>x.lng+','+x.lat).join(';')+'?overview=full&geometries=geojson');
  const j=await r.json();if(j&&j.code==='Ok'&&j.routes&&j.routes[0])out={legs:j.routes[0].legs.map(l=>({d:l.distance,s:l.duration})),geo:j.routes[0].geometry.coordinates.map(c=>[+c[1].toFixed(5),+c[0].toFixed(5)])}}catch(e){}
 if(out&&mode==='car')out.legs.forEach(l=>{l.s=l.s*CAR_TRAFIC+CAR_PARK});
 if(out){routeCache[key]=out;const ks=Object.keys(routeCache);while(ks.length>40)delete routeCache[ks.shift()];lsSet('escale-routes2',routeCache)}
 else{approx[key]={approx:true,at:Date.now(),legs:st.slice(1).map((x,i)=>estTravel(st[i],x,mode,false)),geo:st.map(x=>[x.lat,x.lng])}}
 delete routeBusy[key];render()}
function getRoute(st,mode){if(st.length<2)return null;const key=routeKey(st,mode);if(routeCache[key])return routeCache[key];
 if(mode==='transit'){approx[key]=approx[key]||{approx:true,at:Date.now(),legs:st.slice(1).map((x,i)=>estTravel(st[i],x,'transit')),geo:st.map(x=>[x.lat,x.lng])};return approx[key]}
 const ap=approx[key];if(ap&&Date.now()-ap.at<60000)return ap;if(!routeBusy[key])fetchRoute(st,mode,key);return ap||'loading'}
// Pour Google Maps : l'adresse écrite si elle contient un numéro (adresse précise), sinon le point GPS.
const gpt=x=>x.sub&&/\d/.test(x.sub)?encodeURIComponent(String(x.sub).trim()):x.lat+','+x.lng;
const legLink=(a,b,mode)=>'https://www.google.com/maps/dir/?api=1&origin='+gpt(a)+'&destination='+gpt(b)+'&travelmode='+MODES[mode][1];
function fullLink(st,mode){const c=gpt;let u='https://www.google.com/maps/dir/?api=1&origin='+c(st[0])+'&destination='+c(st[st.length-1])+'&travelmode='+MODES[mode][1];const mid=st.slice(1,-1).slice(0,9);if(mid.length)u+='&waypoints='+mid.map(c).join('%7C');return u}
function pickMapDay(t){const ds=days(t);if(V.mapDay&&ds.includes(V.mapDay))return V.mapDay;
 return V.mapDay=ds.includes(today())?today():(ds.find(d=>items(t,'act').some(a=>a.day===d&&a.place))||ds[0])}
function tMap(t){
 const ds=days(t),day=pickMapDay(t),di=ds.indexOf(day),col=DAYC[di%DAYC.length],{stops,hotel,acts,miss,wait}=dayStops(t,day),rt=getRoute(stops,MODE);
 const allMissing=[...items(t,'act').filter(x=>x.place),...items(t,'doc').filter(x=>x.addr)].filter(x=>x.geo!==geoQuery(t,x)).length;
 let h=`<div class="chips daychips" role="group" aria-label="Choisir le jour">${ds.map((d,i)=>`<button class="chip" data-act="mapday" data-v="${d}" aria-pressed="${d===day}">J${i+1} · ${esc(fmtDay(d).replace(/\.$/,''))}</button>`).join('')}</div>
<div class="seg" role="group" aria-label="Moyen de transport">${Object.entries(MODES).map(([k,v])=>`<button data-act="mode2" data-v="${k}" aria-pressed="${MODE===k}">${v[0]}</button>`).join('')}</div>
<div id="mapslot" class="mapslot"></div>`;
 if(allMissing)h+=`<button class="btn full" data-act="geoall">Placer ${allMissing} lieu${allMissing>1?'x':''} sur la carte</button>`;
 if(!hotel)h+=`<div class="note">Ajoute ton hébergement avec son adresse (onglet Préparer › Réservations › Hébergement) : l’itinéraire partira de ton hôtel.</div>`;
 h+=`<div class="card"><div class="row" style="justify-content:space-between;align-items:baseline"><h2>Jour ${di+1} · ${esc(fmtDay(day))}</h2>${hotel&&stops.length>2?`<button class="link" data-act="back" style="min-height:36px">${BACK?'Sans retour':'Avec retour'}</button>`:''}</div>`;
 if(stops.length<2&&!(stops.length===1&&!hotel)){
  h+=`<div class="sub" style="padding-top:8px">${acts.length?'Ajoute un lieu à tes activités de cette journée pour voir l’itinéraire.':'Aucune activité ce jour-là.'}</div>`}
 else{
  let tot={d:0,s:0};
  h+=`<ol class="route">`+stops.map((x,k)=>{
   const leg=rt&&rt!=='loading'?rt.legs[k]:null;if(leg&&k<stops.length-1){tot.d+=leg.d;tot.s+=leg.s}
   const pin=x.kind==='hotel'?`<span class="rp h">H</span>`:`<span class="rp" style="background:${col}">${x.n}</span>`;
   const label=x.kind==='hotel'?(x.back?'Retour à l’hébergement':k===0?'Départ de l’hébergement':'Hébergement'):(x.time?x.time+' · ':'')+'Activité '+x.n;
   let li=`<li class="stop${x.done?' done':''}">${pin}<div class="grow"><div class="sub">${esc(label)}</div><div class="t1">${esc(x.title)}</div>${x.sub?`<div class="sub">${esc(x.sub)}</div>`:''}</div></li>`;
   if(k<stops.length-1){const nx=stops[k+1];
    li+=`<li class="leg"><span class="ll" style="border-color:${x.kind==='hotel'&&k===0?'var(--mut)':col}"></span><div class="grow row" style="justify-content:space-between;gap:8px">
<span>${leg?`<b>${fmtKm(leg.d)}</b> · ${fmtDur(leg.s)} ${MTXT[leg.how||MODE]}${rt.approx?' <span class="sub">(estimé)</span>':''}`:'<span class="sub">Calcul du trajet…</span>'}</span>
<a class="btn sm" href="${esc(legLink(x,nx,MODE))}" target="_blank" rel="noopener">Itinéraire</a></div></li>`}
   return li}).join('')+`</ol>`;
  if(rt&&rt!=='loading')h+=`<div class="tot"><span>Total de la journée</span><b>${fmtKm(tot.d)} · ${fmtDur(tot.s)}</b></div>${MODE==='car'?'<div class="sub">Auto : marge ajoutée pour le trafic en ville et le stationnement.</div>':MODE==='transit'?'<div class="sub">Transport en commun : temps estimé (attente comprise). Touche « Itinéraire » pour les horaires exacts dans Google Maps.</div>':''}`;
  h+=`<a class="btn dark full" style="margin-top:10px" href="${esc(fullLink(stops,MODE))}" target="_blank" rel="noopener">Ouvrir tout le trajet dans Google Maps</a>`}
 if(wait.length)h+=`<div class="sub" style="margin-top:10px">Placement sur la carte en cours : ${wait.map(a=>esc(a.title)).join(', ')}.</div>`;
 if(miss.length)h+=`<div class="sub" style="margin-top:10px">Introuvable sur la carte (précise l’adresse) : ${miss.map(a=>esc(a.title)).join(', ')}.</div>`;
 const noPlace=acts.filter(a=>!a.place);if(noPlace.length)h+=`<div class="sub" style="margin-top:10px">Sans lieu : ${noPlace.map(a=>esc(a.title)).join(', ')}.</div>`;
 h+=`</div>`;
 const ideas=items(t,'act').filter(a=>a.place&&!ds.includes(a.day));
 if(ideas.length)h+=`<div class="dayh"><span><b>Idées</b> · pas encore placées</span></div><div class="card" style="padding:4px 14px">${ideas.map(a=>`<div class="place"><span><span class="t1">${esc(a.title)}</span><span class="sub">${esc(a.place)}</span></span><a class="btn sm" href="${esc(gmaps(a.place+', '+t.dest))}" target="_blank" rel="noopener">${I.pin}Voir</a></div>`).join('')}</div>`;
 return h}

/* ---------- Carte interactive (Leaflet + OpenStreetMap) ---------- */
let Lp=null,lmap=null,layer=null,lastKey='';
const mapbox=document.createElement('div');mapbox.className='mapbox';
function loadLeaflet(){if(Lp)return Lp;Lp=new Promise((res,rej)=>{const c=document.createElement('link');c.rel='stylesheet';c.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';document.head.appendChild(c);
 const s=document.createElement('script');s.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';s.onload=()=>res(window.L);s.onerror=()=>{Lp=null;rej(new Error('leaflet'))};document.head.appendChild(s)});return Lp}
async function mountMap(t){const slot=document.getElementById('mapslot');if(!slot)return;slot.appendChild(mapbox);
 try{const L=await loadLeaflet();if(!document.getElementById('mapslot'))return;
  if(!lmap){lmap=L.map(mapbox,{scrollWheelZoom:false});L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© les contributeurs d’OpenStreetMap'}).addTo(lmap);layer=L.layerGroup().addTo(lmap)}
  lmap.invalidateSize();
  const ds=days(t),day=pickMapDay(t),di=ds.indexOf(day),col=DAYC[di%DAYC.length],{stops}=dayStops(t,day),rt=getRoute(stops,MODE);
  const key=t.id+'|'+day+'|'+MODE+'|'+JSON.stringify(stops.map(x=>[x.lat,x.lng,x.n||'H']))+'|'+(rt&&rt!=='loading'?rt.geo.length+(rt.approx?'a':''):'0')+'|'+(t.lat||'');
  if(key===lastKey)return;lastKey=key;layer.clearLayers();
  if(rt&&rt!=='loading'){if(!rt.approx){L.polyline(rt.geo,{color:'#ffffff',weight:8,opacity:.9}).addTo(layer);L.polyline(rt.geo,{color:col,weight:5,opacity:.95}).addTo(layer)}else L.polyline(rt.geo,{color:col,weight:3,opacity:.8,dashArray:'6 6'}).addTo(layer)}
  const seen={};stops.forEach(x=>{const k=x.lat+','+x.lng;if(x.kind==='hotel'&&seen[k])return;seen[k]=1;
   L.marker([x.lat,x.lng],{icon:L.divIcon({className:'',html:'<span class="pinm'+(x.kind==='hotel'?' ph':'')+'" style="background:'+(x.kind==='hotel'?'#fff':col)+'">'+(x.kind==='hotel'?'H':x.n)+'</span>',iconSize:[30,30],iconAnchor:[15,15]})}).bindPopup('<b>'+esc(x.title)+'</b>'+(x.time?'<br>'+esc(x.time):'')).addTo(layer)});
  const pts=stops.map(x=>[x.lat,x.lng]);
  if(pts.length>1)lmap.fitBounds(pts,{padding:[36,36],maxZoom:16});else if(pts.length===1)lmap.setView(pts[0],15);else if(typeof t.lat==='number')lmap.setView([t.lat,t.lng],12);else lmap.setView([30,0],2)
 }catch(e){slot.innerHTML='<div class="card empty">La carte ne peut pas se charger pour le moment (pas de connexion?).</div>'}}

function dayBudget(t){const bud=t.budget||0,d0=today();if(!bud||d0>t.end)return '';
 const tot=spent(t);
 if(d0<t.start)return `<div class="card dbud">Budget par jour : <b>${money(Math.round(bud/days(t).length),t.home)}</b></div>`;
 const sp=items(t,'exp').filter(e=>e.date===d0).reduce((s,e)=>s+expHome(t,e),0),left=diffDays(d0,t.end)+1,allow=Math.round((bud-(tot-sp))/left),rem=allow-sp;
 return `<div class="card dbud">${allow<=0?'<span class="neg">Le budget du voyage est épuisé.</span>':rem>=0?`Il te reste <b>${money(rem,t.home)}</b> aujourd’hui`:`<span class="neg">Budget du jour dépassé de <b>${money(-rem,t.home)}</b></span>`}</div>`}
/* ---------- Convertisseur ---------- */
const CV={amt:'',tid:null,from:'',to:''},FX=lsGet('escale-fx',{}),fxBusy={};
const fmtR=r=>String(Math.round(r*10000)/10000).replace('.',',');
function fxGet(f,to,cb){if(f===to)return 1;const k=f+'>'+to,c=FX[k];
 if((!c||c.d!==today())&&!fxBusy[k]&&navigator.onLine!==false){fxBusy[k]=1;fetchRate(f,to).then(r=>{delete fxBusy[k];if(r){FX[k]={r,d:today()};lsSet('escale-fx',FX)}if(cb)cb(r)})}
 return c&&c.r?c.r:null}
function convPair(t){if(CV.tid!==t.id){const p=lsGet('escale-conv-'+t.id,null);CV.tid=t.id;CV.from=p?p[0]:curForDay(t,today());CV.to=p?p[1]:(t.cur!==t.home?t.home:(t.home==='USD'?'EUR':'USD'))}return [CV.from,CV.to]}
function convRate(t){const [f,to]=convPair(t);if(f===to)return {r:1};
 if(t.rate&&f===t.cur&&to===t.home)return {r:t.rate,d:t.rateDate};if(t.rate&&f===t.home&&to===t.cur)return {r:1/t.rate,d:t.rateDate};
 const k=f+'>'+to,c=FX[k];
 if((!c||c.d!==today())&&!fxBusy[k]&&navigator.onLine!==false){fxBusy[k]=1;fetchRate(f,to).then(r=>{delete fxBusy[k];if(r){FX[k]={r,d:today()};lsSet('escale-fx',FX)}else FX[k]=FX[k]||{fail:1};if(V.sub==='conv')render()})}
 return c&&c.r?{r:c.r,d:c.d}:{busy:!!fxBusy[k]}}
function convOut(t){const [f,to]=convPair(t),x=convRate(t),c=parseAmt(CV.amt);
 return {from:f,to,x,txt:x.r?money(c>0?Math.round(c*x.r):0,to):'—'}}
function convHtml(t){const o=convOut(t),x=o.x;
 return `<div class="card stack conv"><label class="f">De<select data-cv="from">${curOptions(o.from)}</select></label><div class="curinfo">${curFlag(o.from)} <b>${esc(curName(o.from))}</b> (${esc(o.from)})${curLand(o.from)?'<br>'+esc(curLand(o.from)):''}</div>
<input id="conv" class="convin" type="text" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(CV.amt)}" aria-label="Montant en ${esc(o.from)}">
<button class="btn sm" data-act="cswap" aria-label="Inverser les monnaies">⇅ Inverser</button>
<label class="f">Vers<select data-cv="to">${curOptions(o.to)}</select></label><div class="curinfo">${curFlag(o.to)} <b>${esc(curName(o.to))}</b> (${esc(o.to)})${curLand(o.to)?'<br>'+esc(curLand(o.to)):''}</div>
<div class="convres" aria-live="polite">= <span id="cout">${o.txt}</span></div>
<div class="cq">${[5,10,20,50,100].map(n=>`<button class="btn sm" data-act="cquick" data-v="${n}">${n}</button>`).join('')}</div>
<div class="sub">${x.r?`1 ${esc(o.from)} = ${fmtR(x.r)} ${esc(o.to)} · 1 ${esc(o.to)} = ${fmtR(1/x.r)} ${esc(o.from)}${x.d?' · taux du '+esc(fmtDay(x.d)):''}`:x.busy?'Recherche du taux…':'Taux introuvable : il faut du réseau la première fois pour cette paire de monnaies.'}</div></div>`}
function tMoney(t){
 const b=balances(t),st=settle(b),sub=V.sub;
 let h=dayBudget(t)+`<div class="seg" role="group" aria-label="Argent"><button data-act="sub" data-v="bud" aria-pressed="${sub==='bud'}">Budget</button><button data-act="sub" data-v="list" aria-pressed="${sub==='list'}">Dépenses</button><button data-act="sub" data-v="conv" aria-pressed="${sub==='conv'}">Convertir</button><button data-act="sub" data-v="bal" aria-pressed="${sub==='bal'}">Soldes${st.length?' ('+st.length+')':''}</button></div>`;
 if(sub==='conv')return h+convHtml(t);
 if(sub==='list'){
  const l=[...items(t,'exp'),...items(t,'pay')].sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(b.t||0)-(a.t||0));
  if(!l.length)return h+`<div class="card empty">Aucune dépense. Ajoute la première avec le bouton en bas.</div>`;
  let last='';l.forEach(e=>{if(e.date!==last){if(last)h+='</div>';h+=`<div class="day">${esc(fmtDay(e.date))}</div><div class="card" style="padding:4px 14px">`;last=e.date}
   h+=e.type==='pay'?`<button class="exp" data-act="editexp" data-id="${esc(e.id)}"><span class="ico s">${I.pay}</span><span class="grow"><b>${esc(nm(t,e.by))}</b> a remboursé <b>${esc(nm(t,e.to))}</b></span><span class="amt">${money(e.amount,t.home)}</span></button>`
   :`<button class="exp" data-act="editexp" data-id="${esc(e.id)}"><span class="ico">${I.rec}</span><span class="grow"><span class="t1">${esc(e.desc)}</span><span class="sub">${esc(catName(e.cat))} · payé par ${esc(nm(t,e.by))}</span></span><span class="right"><span class="amt">${money(e.amount,e.cur)}</span>${e.cur!==t.home?`<span class="sub">${money(expHome(t,e),t.home)}</span>`:''}</span></button>`});
  return h+'</div>'}
 if(sub==='bal'){
  const mx=Math.max(1,...Object.values(b).map(Math.abs));
  h+=`<div class="card"><h2 style="margin-bottom:4px">Soldes</h2>${t.people.map(p=>{const v=b[p.id]||0,pc=Math.abs(v)/mx*50;return `<div class="bal"><span style="font-weight:600;overflow-wrap:anywhere">${nmMe(t,p.id)}</span><span class="amt ${v>0?'pos':v<0?'neg':''}">${v>0?'récupère '+money(v,t.home):v<0?'doit '+money(-v,t.home):'quitte'}</span>
<span class="track" aria-hidden="true"><span class="mid"></span><i style="${v>=0?'left:50%':'right:50%'};width:${pc}%;background:${v>=0?'var(--sea)':'var(--neg)'}"></i></span></div>`}).join('')}</div>
<div class="card"><h2 style="margin-bottom:4px">Pour tout régler</h2>${st.length?st.map(s=>`<div class="settle"><span><b>${nmMe(t,s.from)}</b> doit <span class="amt neg">${money(s.cents,t.home)}</span> à <b>${nmMe(t,s.to)}</b></span><button class="btn sm" data-act="paid" data-f="${esc(s.from)}" data-t="${esc(s.to)}" data-c="${s.cents}">C’est payé</button></div>`).join(''):`<div class="sub" style="padding-top:6px">Tout le monde est quitte.</div>`}</div>
<button class="btn full" data-act="copy">Copier le bilan pour l’envoyer au groupe</button>
${tripCurs(t).some(c=>c!==t.home)?`<div class="sub">Montants en ${esc(t.home)}. Taux utilisé : ${tripCurs(t).filter(c=>c!==t.home).map(c=>{const r=rateFor(t,c,()=>render());return '1 '+esc(c)+' = '+(r?fmtRate(r):'?')+' '+esc(t.home)}).join(' · ')}${t.cur!==t.home?' (celui de '+esc(t.cur)+' se change dans les réglages du voyage)':''}.</div>`:''}`;
  return h}
 const tot=spent(t),bud=t.budget||0,nd=days(t).length,ppl=t.people.length||1;
 const byCat={};items(t,'exp').forEach(e=>{byCat[e.cat||'other']=(byCat[e.cat||'other']||0)+expHome(t,e)});
 const mxc=Math.max(1,...Object.values(byCat));
 const paid={};items(t,'exp').forEach(e=>{paid[e.by]=(paid[e.by]||0)+expHome(t,e)});
 h+=`<div class="card stack"><div class="row" style="justify-content:space-between;align-items:baseline"><h2>Dépensé</h2><span class="amt" style="font-size:22px">${money(tot,t.home)}</span></div>
${bud?`<div class="meter${tot>bud?' over':''}" aria-hidden="true"><i style="width:${Math.min(100,tot/bud*100)}%"></i></div><div class="sub">${tot>bud?'Dépassement de '+money(tot-bud,t.home)+' sur le budget de '+money(bud,t.home):'Il reste '+money(bud-tot,t.home)+' sur le budget de '+money(bud,t.home)}</div>`:`<div class="sub">Aucun budget fixé. Ajoute-le dans les réglages du voyage.</div>`}</div>
<div class="stats"><div class="card stat"><div class="big-n">${money(Math.round(tot/ppl),t.home)}</div><div class="sub">par personne</div></div><div class="card stat"><div class="big-n">${money(Math.round(tot/nd),t.home)}</div><div class="sub">par jour en moyenne</div></div></div>
<div class="card"><h2 style="margin-bottom:8px">Par catégorie</h2>${Object.keys(byCat).length?CATS.filter(c=>byCat[c[0]]).map(c=>`<div style="padding:6px 0"><div class="row" style="justify-content:space-between"><span>${c[1]}</span><span class="amt">${money(byCat[c[0]],t.home)}</span></div><div class="meter" style="height:8px;margin-top:4px" aria-hidden="true"><i style="width:${byCat[c[0]]/mxc*100}%"></i></div></div>`).join(''):`<div class="sub">Aucune dépense encore.</div>`}</div>
<div class="card"><h2 style="margin-bottom:8px">Qui a payé quoi</h2>${t.people.map(p=>`<div class="row" style="justify-content:space-between;padding:6px 0"><span>${nmMe(t,p.id)}</span><span class="amt">${money(paid[p.id]||0,t.home)}</span></div>`).join('')}</div>`;
 return h}

function tPrep(t){
 const todos=items(t,'todo').sort((a,b)=>(a.done?1:0)-(b.done?1:0)||(a.t||0)-(b.t||0)),docs=items(t,'doc').sort((a,b)=>(a.date||'9').localeCompare(b.date||'9'));
 const left=todos.filter(x=>!x.done).length;
 const n=todos.length,dn=n-left,pct=n?Math.round(dn/n*100):0,PP=V.prepPct||(V.prepPct={}),from=PP[t.id]??pct;PP[t.id]=pct;
 // Valise qui se remplit à mesure qu'on coche la liste.
 const bag=`<svg class="bag${n&&!left?' full':''}" viewBox="0 0 64 64" width="58" height="58" aria-hidden="true"><defs><clipPath id="bagc"><rect x="9" y="18" width="46" height="40" rx="8"/></clipPath></defs>
<rect x="23" y="8" width="18" height="12" rx="4" fill="none" stroke="#0A74B4" stroke-width="3.5"/>
<rect x="9" y="18" width="46" height="40" rx="8" fill="#EAF6FD"/>
<g clip-path="url(#bagc)"><rect class="bagfill" x="9" width="46" height="44" style="--from:${58-40*from/100}px;--to:${58-40*pct/100}px" fill="#7CC4EE"/></g>
<rect x="9" y="18" width="46" height="40" rx="8" fill="none" stroke="#0A74B4" stroke-width="3.5"/>
<path d="M21 18v40M43 18v40" stroke="#0A74B4" stroke-width="2.5" opacity=".45"/><circle cx="18" cy="60" r="2.5" fill="#0A74B4"/><circle cx="46" cy="60" r="2.5" fill="#0A74B4"/></svg>`;
 return `<div class="card"><div class="prephead">${n?bag:''}<div class="grow"><h2>À faire avant de partir</h2><span class="sub prepmsg">${!n?'':!left?'Valise prête! ✈️ Tout est coché.':dn+' sur '+n+' · encore '+left+(left>1?' choses':' chose')}</span></div></div>
<div data-drop="todo">${todos.map(x=>`<div class="sw" data-drag="todo" data-id="${esc(x.id)}"><div class="swbg" aria-hidden="true">Supprimer</div><div class="it${x.done?' done':''}${V.pop===x.id?' pop':''}"><span class="grip" role="img" aria-label="Glisser pour déplacer"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg></span><button class="chk" data-act="tdone" data-id="${esc(x.id)}" aria-pressed="${!!x.done}" aria-label="Cocher « ${esc(x.text)} »">${x.done?I.check:''}</button><span class="grow t1" style="font-weight:500">${esc(x.text)}</span><button class="btn sm" data-act="deltodo" data-id="${esc(x.id)}" aria-label="Retirer « ${esc(x.text)} »" style="min-height:44px;width:44px;padding:0;border-color:transparent;color:var(--mut)"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div></div>`).join('')}</div>
<form class="addrow" data-form="todo" style="margin-top:10px"><input type="text" id="todo" placeholder="Ex. : Renouveler le passeport" aria-label="Nouvelle tâche" maxlength="80"><button class="btn dark" type="submit">Ajouter</button></form>
${todos.length?'':`<button class="btn full" data-act="basics" style="margin-top:10px">Ajouter la liste de base (passeport, assurance…)</button>`}</div>
<div class="card"><div class="row" style="justify-content:space-between"><h2>Réservations</h2><button class="btn sm dark" data-act="newdoc">Ajouter</button></div>
${docs.length?docs.map(x=>`<button class="exp" data-act="editdoc" data-id="${esc(x.id)}"><span class="ico">${(DOCK[x.kind]||DOCK.autre)[1]}</span><span class="grow"><span class="t1">${esc(x.title)}</span><span class="sub">${esc((DOCK[x.kind]||DOCK.autre)[0])}${x.date?' · '+esc(fmtDay(x.date)):''}${x.time?' à '+esc(x.time):''}</span>${x.ref?`<span style="display:block;margin-top:4px"><span class="code">${esc(x.ref)}</span></span>`:''}</span></button>`).join('')
 :`<div class="sub" style="padding-top:8px">Garde ici tes vols, ton hébergement et tes numéros de confirmation : tout sera au même endroit à l’aéroport.</div>`}</div>`}


/* ---------- Écran « Aujourd'hui » ---------- */
const nowHM=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const WX={0:['Ensoleillé','sun'],1:['Plutôt ensoleillé','sun'],2:['Partiellement nuageux','part'],3:['Nuageux','cloud'],45:['Brouillard','fog'],48:['Brouillard','fog'],51:['Bruine','rain'],53:['Bruine','rain'],55:['Bruine','rain'],56:['Bruine verglaçante','rain'],57:['Bruine verglaçante','rain'],61:['Faible pluie','rain'],63:['Pluie','rain'],65:['Forte pluie','rain'],66:['Pluie verglaçante','rain'],67:['Pluie verglaçante','rain'],71:['Faible neige','snow'],73:['Neige','snow'],75:['Forte neige','snow'],77:['Neige','snow'],80:['Averses','rain'],81:['Averses','rain'],82:['Fortes averses','rain'],85:['Averses de neige','snow'],86:['Averses de neige','snow'],95:['Orages','storm'],96:['Orages et grêle','storm'],99:['Orages et grêle','storm']};
const SV=(b,sz)=>'<svg width="'+sz+'" height="'+sz+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+b+'</svg>';
const WI={sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 part:'<circle cx="8" cy="8" r="3"/><path d="M8 2v1M2 8h1M3.8 3.8l.7.7M12.2 3.8l-.7.7"/><path d="M9 19h8a4 4 0 0 0 0-8 5 5 0 0 0-9.5 1.5A3.3 3.3 0 0 0 9 19z"/>',
 cloud:'<path d="M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 2A3 3 0 0 0 7 18z"/>',
 rain:'<path d="M7 14h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 2A3 3 0 0 0 7 14z"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/>',
 snow:'<path d="M7 14h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 2A3 3 0 0 0 7 14z"/><path d="M8 18h.01M12 20h.01M16 18h.01M10 22h.01M14 22h.01"/>',
 storm:'<path d="M7 14h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 2A3 3 0 0 0 7 14z"/><path d="M12 14l-2 4h4l-2 4"/>',
 fog:'<path d="M4 10h16M6 14h12M4 18h16M7 6h10"/>'};
const wxCache={};
/* ---------- Phrases utiles (hors ligne) ----------
   Même ordre de phrases pour chaque langue : « traduction|prononciation ». */
const PHR_FR=['Bonjour','Merci','S’il vous plaît','Excusez-moi','Oui / Non','Combien ça coûte?','L’addition, s’il vous plaît','Où sont les toilettes?','Je ne comprends pas','Parlez-vous anglais?','Au secours!'];
const PHR={
en:['Anglais','GB','Hello|hé-lo','Thank you|tèn-kiou','Please|pliz','Excuse me|ex-kiouz mi','Yes / No|yès / no','How much is it?|haou motch iz it','The bill, please|de bil, pliz','Where are the toilets?|ouèr ar de toï-lèts','I don’t understand|aï dont eun-der-stand','Do you speak French?|dou iou spik frèntch','Help!|hèlp'],
es:['Espagnol','ES','Hola|o-la','Gracias|gra-ssi-as','Por favor|por fa-vor','Disculpe|dis-koul-pé','Sí / No|si / no','¿Cuánto cuesta?|kouan-to kouès-ta','La cuenta, por favor|la kouèn-ta por fa-vor','¿Dónde está el baño?|don-dé ès-ta èl ba-gno','No entiendo|no èn-tièn-do','¿Habla inglés?|a-bla in-glès','¡Ayuda!|a-you-da'],
pt:['Portugais','PT','Olá|o-la','Obrigado / Obrigada|o-bri-ga-dou / o-bri-ga-da','Por favor|pour fa-vor','Com licença|kõ li-sèn-sa','Sim / Não|sĩ / nãw','Quanto custa?|kouan-tou kous-ta','A conta, por favor|a kõ-ta pour fa-vor','Onde é a casa de banho?|õ-dé è a ka-za dé ban-you','Não entendo|nãw èn-tèn-dou','Fala inglês?|fa-la in-glèch','Socorro!|sou-ko-rou'],
it:['Italien','IT','Buongiorno|bouon-djor-no','Grazie|gra-tsié','Per favore|pèr fa-vo-ré','Mi scusi|mi skou-zi','Sì / No|si / no','Quanto costa?|kouan-to kos-ta','Il conto, per favore|il kon-to pèr fa-vo-ré','Dov’è il bagno?|do-vè il ba-gno','Non capisco|non ka-pis-ko','Parla inglese?|par-la in-glé-zé','Aiuto!|a-you-to'],
de:['Allemand','DE','Guten Tag|gou-tèn tak','Danke|dan-ké','Bitte|bi-té','Entschuldigung|ènt-choul-di-goung','Ja / Nein|ya / naïn','Wie viel kostet das?|vi fil kos-tèt das','Die Rechnung, bitte|di rèch-noung, bi-té','Wo ist die Toilette?|vo ist di toï-lè-té','Ich verstehe nicht|ich fèr-chté-é nicht','Sprechen Sie Englisch?|chprè-chen zi èng-lich','Hilfe!|hil-fé'],
nl:['Néerlandais','NL','Hallo|ha-lo','Dank u wel|dank u vèl','Alstublieft|als-tu-blift','Pardon|par-don','Ja / Nee|ya / né','Hoeveel kost het?|hou-vél kost hèt','De rekening, alstublieft|de ré-ke-ning, als-tu-blift','Waar is het toilet?|var is hèt toï-lèt','Ik begrijp het niet|ik be-khraïp hèt nit','Spreekt u Engels?|sprékt u èng-els','Help!|hèlp'],
no:['Norvégien','NO','Hei|haï','Takk|tak','Vær så snill|vèr so snil','Unnskyld|unn-chul','Ja / Nei|ya / naï','Hvor mye koster det?|vour mu-é kos-ter dé','Kan jeg få regningen?|kan yaï fo raï-ning-en','Hvor er toalettet?|vour èr tou-a-lèt-te','Jeg forstår ikke|yaï for-stor ik-ké','Snakker du engelsk?|snak-ker du èng-elsk','Hjelp!|yèlp'],
sv:['Suédois','SE','Hej|héy','Tack|tak','Snälla|snèl-la','Ursäkta|our-shèk-ta','Ja / Nej|ya / néy','Hur mycket kostar det?|hur mu-ké kos-tar dé','Kan jag få notan?|kan ya fo nou-tan','Var är toaletten?|var èr tou-a-lèt-tèn','Jag förstår inte|ya feur-stor in-té','Talar du engelska?|ta-lar du èng-èl-ska','Hjälp!|yèlp'],
da:['Danois','DK','Hej|haï','Tak|tak','Vær så venlig|vèr so vèn-li','Undskyld|oun-skul','Ja / Nej|ya / naï','Hvad koster det?|va kos-ter dé','Må jeg bede om regningen?|mo yaï bé om raï-ning-en','Hvor er toilettet?|vor èr toï-lèt-tet','Jeg forstår ikke|yaï for-stor ig-gé','Taler du engelsk?|ta-ler dou èng-elsk','Hjælp!|yèlp'],
fi:['Finnois','FI','Hei|héï','Kiitos|ki-tos','Ole hyvä|o-lé hu-vè','Anteeksi|an-ték-si','Kyllä / Ei|kul-lè / éï','Paljonko tämä maksaa?|pal-yon-ko tè-mè mak-sa','Lasku, kiitos|las-kou, ki-tos','Missä on vessa?|mis-sè on vès-sa','En ymmärrä|èn um-mèr-rè','Puhutko englantia?|pou-hout-ko èn-glan-ti-a','Apua!|a-pou-a'],
pl:['Polonais','PL','Dzień dobry|djègn do-bri','Dziękuję|djièn-kou-yè','Proszę|pro-chè','Przepraszam|pchè-pra-cham','Tak / Nie|tak / nié','Ile to kosztuje?|i-lé to koch-tou-yé','Poproszę rachunek|po-pro-chè ra-hou-nek','Gdzie jest toaleta?|gdjé yest to-a-lè-ta','Nie rozumiem|nié ro-zou-miem','Czy mówi Pan/Pani po angielsku?|tchi mou-vi pan/pa-ni po an-guièl-skou','Pomocy!|po-mo-tsi'],
cs:['Tchèque','CZ','Dobrý den|do-bri dèn','Děkuji|dié-kou-yi','Prosím|pro-sim','Promiňte|pro-min-tié','Ano / Ne|a-no / nè','Kolik to stojí?|ko-lik to sto-yi','Zaplatím, prosím|za-pla-tim, pro-sim','Kde je toaleta?|gdè yè to-a-lè-ta','Nerozumím|nè-ro-zou-mim','Mluvíte anglicky?|mlou-vi-tè an-glits-ki','Pomoc!|po-mots'],
hr:['Croate','HR','Dobar dan|do-bar dan','Hvala|hva-la','Molim|mo-lim','Oprostite|o-pros-ti-té','Da / Ne|da / né','Koliko košta?|ko-li-ko koch-ta','Račun, molim|ra-tchoun, mo-lim','Gdje je WC?|gdié yé vé-tsé','Ne razumijem|né ra-zou-mi-yem','Govorite li engleski?|go-vo-ri-té li èn-glès-ki','Upomoć!|ou-po-motch'],
el:['Grec','GR','Γεια σας|ya sas','Ευχαριστώ|èf-ha-ris-to','Παρακαλώ|pa-ra-ka-lo','Συγγνώμη|si-gno-mi','Ναι / Όχι|nè / o-hi','Πόσο κάνει;|po-so ka-ni','Τον λογαριασμό, παρακαλώ|ton lo-gar-ya-zmo, pa-ra-ka-lo','Πού είναι η τουαλέτα;|pou i-nè i tou-a-lè-ta','Δεν καταλαβαίνω|dhèn ka-ta-la-vè-no','Μιλάτε αγγλικά;|mi-la-té an-gli-ka','Βοήθεια!|vo-i-thi-a'],
tr:['Turc','TR','Merhaba|mèr-ha-ba','Teşekkür ederim|té-chék-kur é-dé-rim','Lütfen|lut-fèn','Affedersiniz|af-fé-dèr-si-niz','Evet / Hayır|é-vèt / ha-yeur','Bu ne kadar?|bou né ka-dar','Hesap, lütfen|hé-sap, lut-fèn','Tuvalet nerede?|tou-va-lèt né-ré-dé','Anlamıyorum|an-la-meu-yo-roum','İngilizce biliyor musunuz?|in-gui-liz-djé bi-li-yor mou-sou-nouz','İmdat!|im-dat'],
ar:['Arabe','EG','مرحبا|mar-ha-ba','شكرا|chou-kran','من فضلك|min fad-lak','لو سمحت|law sa-maht','نعم / لا|na-‘am / la','كم السعر؟|kam as-si‘r','الحساب من فضلك|al-hi-sab min fad-lak','أين الحمام؟|ayn al-ham-mam','لا أفهم|la af-ham','هل تتكلم الإنجليزية؟|hal ta-ta-kal-lam al-in-gli-zi-ya','النجدة!|an-naj-da'],
ja:['Japonais','JP','こんにちは|kon-ni-tchi-wa','ありがとうございます|a-ri-ga-to go-za-i-mass','お願いします|o-né-gaï chi-mass','すみません|sou-mi-ma-sèn','はい / いいえ|haï / i-é','いくらですか？|i-kou-ra dé-sou-ka','お会計お願いします|o-kaï-ké o-né-gaï chi-mass','トイレはどこですか？|toï-ré wa do-ko dé-sou-ka','わかりません|wa-ka-ri-ma-sèn','英語を話せますか？|éï-go o ha-na-sé-mass-ka','助けて！|ta-sou-ké-té'],
zh:['Chinois','CN','你好|ni hao','谢谢|sié-sié','请|tsing','不好意思|bou hao yi-se','是的 / 不是|che-de / bou che','多少钱？|dwo-chao tsien','买单|maï-dan','洗手间在哪里？|si-cheou-djien zaï na-li','我听不懂|wo ting bou dong','你会说英语吗？|ni hweï chwo ying-yu ma','救命！|djiou-ming'],
ko:['Coréen','KR','안녕하세요|an-nyong-ha-sé-yo','감사합니다|kam-sa-ham-ni-da','… 주세요|… djou-sé-yo','실례합니다|chil-lé-ham-ni-da','네 / 아니요|né / a-ni-yo','얼마예요?|ol-ma-yé-yo','계산서 주세요|ké-san-so djou-sé-yo','화장실이 어디예요?|hwa-djang-chi-ri o-di-yé-yo','이해가 안 돼요|i-hè-ga an dwè-yo','영어 할 줄 아세요?|yong-o hal djoul a-sé-yo','도와주세요!|to-wa-djou-sé-yo'],
th:['Thaï','TH','สวัสดีครับ / ค่ะ|sa-wat-di khrap / kha','ขอบคุณครับ / ค่ะ|khop-khoun khrap / kha','ขอ … หน่อยครับ / ค่ะ|khor … noï khrap / kha','ขอโทษครับ / ค่ะ|kho-thot khrap / kha','ใช่ / ไม่ใช่|tchaï / maï tchaï','เท่าไหร่ครับ / คะ|thao-raï khrap / kha','เก็บเงินด้วยครับ / ค่ะ|kèp ngeun douay khrap / kha','ห้องน้ำอยู่ที่ไหน|hong-nam you thi-naï','ไม่เข้าใจ|maï khao-djaï','พูดภาษาอังกฤษได้ไหม|phout pha-sa ang-krit daï maï','ช่วยด้วย!|tchouay douay'],
vi:['Vietnamien','VN','Xin chào|sin tchao','Cảm ơn|kam eun','Làm ơn|lam eun','Xin lỗi|sin loï','Vâng / Không|veung / khom','Bao nhiêu tiền?|bao gnieou tièn','Cho tôi tính tiền|tcho toï tinh tièn','Nhà vệ sinh ở đâu?|gna vé sinh eu dô','Tôi không hiểu|toï khom hiéou','Bạn có nói tiếng Anh không?|ban ko noï tiéng an khom','Cứu tôi!|kiou toï'],
id:['Indonésien','ID','Halo|ha-lo','Terima kasih|té-ri-ma ka-si','Tolong|to-long','Permisi|pèr-mi-si','Ya / Tidak|ya / ti-dak','Berapa harganya?|bé-ra-pa har-ga-gna','Minta bon, ya?|min-ta bon, ya','Di mana toilet?|di ma-na toï-lèt','Saya tidak mengerti|sa-ya ti-dak mè-ngèr-ti','Bisa bahasa Inggris?|bi-sa ba-ha-sa ing-gris','Tolong!|to-long']};
// Langue de chaque pays. Pays francophones : pas de carte. Autres pays : anglais.
const CC_LANG=(()=>{const m={};('es:ES,MX,AR,CL,CO,PE,CU,DO,CR,GT,HN,NI,PA,SV,UY,PY,BO,EC,VE,PR pt:PT,BR,CV,AO,MZ it:IT,SM,VA de:DE,AT,CH,LI nl:NL,SR,AW,CW,SX '
 +'no:NO,SJ sv:SE da:DK,GL,FO fi:FI pl:PL cs:CZ hr:HR,BA,ME el:GR,CY tr:TR ar:MA,TN,DZ,EG,JO,AE,SA,QA,OM,KW,BH,LB ja:JP zh:CN,TW ko:KR th:TH vi:VN id:ID '
 +'fr:FR,MC,LU,BE,HT,SN,CI,ML,BF,NE,TG,BJ,GA,CG,CD,CM,MG,GP,MQ,GF,RE,YT,PM,BL,MF,PF,NC,WF').split(' ').forEach(g=>{const [l,c]=g.split(':');c.split(',').forEach(cc=>m[cc]=l)});return m})();
const langOf=cc=>cc?(CC_LANG[cc]||'en'):'';
// Pays du voyage : les villes ajoutées, sinon la monnaie (si un seul pays l'utilise), sinon le nom dans la destination.
function tripCCs(t){const s=stopsOf(t).map(x=>x.cc).filter(Boolean);if(s.length)return [...new Set(s)];
 const byCur=Object.keys(CC_CUR).filter(c=>CC_CUR[c]===t.cur);if(t.cur!==t.home&&byCur.length===1)return byCur;
 const d=String(t.dest||'').toLowerCase();return Object.keys(CC_LANG).concat(Object.keys(CC_CUR)).filter((c,i,a)=>a.indexOf(c)===i&&d.includes(String(ccName(c)).toLowerCase())).slice(0,4)}
const phrLangs=t=>[...new Set(tripCCs(t).map(langOf).filter(l=>l&&l!=='fr'&&PHR[l]))];
function phrCard(t){const L=phrLangs(t);if(!L.length)return '';const x=stopFor(t,today()),l0=(x&&langOf(x.cc));const l=PHR[l0]&&l0!=='fr'?l0:L[0];
 return `<button class="card row lostbtn" data-act="phr" data-v="${l}"><span class="ico" aria-hidden="true" style="font-size:24px">💬</span><span class="grow"><span class="t1">Phrases utiles</span><span class="sub">${ccFlag(PHR[l][1])} ${PHR[l][0]} : bonjour, merci, combien, toilettes…</span></span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg></button>`}
function phrHtml(t,l){const L=[...new Set([...phrLangs(t),l])],P=PHR[l];
 return `<div class="row" style="gap:8px;flex-wrap:wrap">${L.map(k=>`<button type="button" class="btn sm ${k===l?'pri':''}" data-act="phr" data-v="${k}" aria-pressed="${k===l}">${ccFlag(PHR[k][1])} ${PHR[k][0]}</button>`).join('')}</div>
<label class="f">Autre langue<select data-phr="1">${Object.keys(PHR).sort((a,b)=>PHR[a][0].localeCompare(PHR[b][0],'fr')).map(k=>`<option value="${k}" ${k===l?'selected':''}>${PHR[k][0]}</option>`).join('')}</select></label>
<div class="sub">Montre l’écran ou lis la prononciation. Marche sans Internet.</div>
<div class="stack" style="gap:10px">${PHR_FR.map((fr,i)=>{const [tr,pr]=P[i+2].split('|');return `<div class="card" style="padding:14px 16px"><div class="sub">${esc(fr)}</div><div lang="${l}" style="font-size:22px;font-weight:700;margin:2px 0;overflow-wrap:anywhere">${esc(tr)}</div><div class="sub" style="font-style:italic">« ${esc(pr)} »</div></div>`}).join('')}</div>
<div class="sub">Traductions de base faites par Escale : elles peuvent contenir de petites erreurs.</div>
<button type="button" class="btn" data-act="close">Fermer</button>`}
const wxKey=t=>t.id+'|'+today()+'|'+t.lat+'|'+stopsOf(t).map(x=>x.id+x.start+x.end+x.lat).join(',');
const wxLoc=(t,d)=>{const x=stopFor(t,d);return x&&typeof x.lat==='number'?{lat:x.lat,lng:x.lng,city:x.title}:typeof t.lat==='number'?{lat:t.lat,lng:t.lng,city:t.dest.split(',')[0]}:null};
async function loadWx(t){
 const d0=today(),key=wxKey(t);if(wxCache[key])return;
 const s0=d0>t.start?d0:t.start;let e0=addDays(s0,6);if(e0>t.end)e0=t.end;const lim=addDays(d0,15);if(e0>lim)e0=lim;
 if(!wxLoc(t,s0))return;
 if(d0>t.end||s0>lim){wxCache[key]={none:true};return}
 // Les jours qui se suivent dans la même ville sont demandés ensemble.
 const grp=[];for(let d=s0;d<=e0;d=addDays(d,1)){const l=wxLoc(t,d);if(!l)continue;const g=grp[grp.length-1];if(g&&g.l.lat===l.lat&&g.l.lng===l.lng&&addDays(g.e,1)===d)g.e=d;else grp.push({l,s:d,e:d})}
 wxCache[key]={loading:true};
 try{const out=[];for(const g of grp){const u='https://api.open-meteo.com/v1/forecast?latitude='+g.l.lat+'&longitude='+g.l.lng+'&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&start_date='+g.s+'&end_date='+g.e;
   const j=await (await fetch(u)).json();const dl=j.daily;dl.time.forEach((d,i)=>out.push({d,city:g.l.city,code:dl.weather_code[i],max:dl.temperature_2m_max[i],min:dl.temperature_2m_min[i],rain:dl.precipitation_probability_max[i]}))}
  wxCache[key]={days:out}
 }catch(e){wxCache[key]={err:true}}
 render()}
function wxCard(t){
 const w=wxCache[wxKey(t)];if(!w&&!wxLoc(t,today()>t.start?today():t.start))return '';
 if(!w||w.loading)return `<div class="card sub">Chargement de la météo…</div>`;
 if(w.none)return '';if(w.err||!w.days||!w.days.length)return `<div class="card sub">Météo indisponible pour le moment.</div>`;
 const f=w.days[0],lab=WX[f.code]||['—','cloud'],r=x=>Math.round(x);
 return `<div class="card wx"><div class="row"><span class="wxi">${SV(WI[lab[1]],44)}</span><div class="grow"><div class="sub">Météo à ${esc(f.city||t.dest.split(',')[0])} · ${f.d===today()?'aujourd’hui':esc(fmtDay(f.d))}</div>
<div class="big-n">${r(f.max)}° <span class="sub" style="font-size:16px">/ ${r(f.min)}°</span></div><div>${lab[0]}${f.rain!=null?' · '+f.rain+' % de risque de pluie':''}</div></div></div>
${w.days.length>1?`<div class="wxs">${w.days.slice(1).map(x=>{const l=WX[x.code]||['—','cloud'];return `<div><span class="sub">${esc(fmtDay(x.d).split(' ')[0])}</span>${SV(WI[l[1]],22)}<b>${r(x.max)}°</b><span class="sub">${r(x.min)}°</span></div>`}).join('')}</div>`:''}</div>`}
function nextUp(t){
 const d0=today(),n=nowHM(),c=[];
 items(t,'act').forEach(a=>{if(a.day&&a.time&&!a.done&&(a.day>d0||(a.day===d0&&a.time>=n)))c.push({when:a.day+'T'+a.time,day:a.day,time:a.time,title:a.title,where:a.place?a.place+', '+t.dest:'',place:a.place,kind:'act'})});
 items(t,'doc').forEach(x=>{if(x.date&&(x.date>d0||(x.date===d0&&(x.time||'23:59')>=n)))c.push({when:x.date+'T'+(x.time||'00:00'),day:x.date,time:x.time,title:x.title,where:x.addr||'',place:x.addr,ref:x.ref,kind:'doc'})});
 c.sort((a,b)=>a.when.localeCompare(b.when));return c[0]}
function untilTxt(nx){const ms=new Date(nx.when)-new Date();if(isNaN(ms))return '';const m=Math.round(ms/60000);
 if(nx.day===today())return m<1?'maintenant':m<60?'dans '+m+' min':'dans '+Math.floor(m/60)+' h'+(m%60?' '+String(m%60).padStart(2,'0'):'');
 const dd=diffDays(today(),nx.day);return dd===1?'demain':'dans '+dd+' jours'}
function tToday(t){
 const d0=today(),ds=days(t),inTrip=d0>=t.start&&d0<=t.end,before=d0<t.start;loadWx(t);autoRate(t);
 const nx=nextUp(t);let h='';
 if(before){const n=diffDays(d0,t.start),todo=items(t,'todo'),left=todo.filter(x=>!x.done).length;
  h+=`<div class="card hero"><div class="sub">Départ pour ${esc(t.dest)}</div><div class="cd">${n===1?'Demain!':n+' jours'}</div><div class="sub">${n===1?'C’est le grand départ.':'avant le départ, le '+esc(fmtLong(t.start))}</div></div>`;
  h+=wxCard(t);
  h+=`<button class="card row" data-act="tab" data-v="prep" style="width:100%;text-align:left;font:inherit;color:inherit;cursor:pointer"><span class="ico">${I.tick}</span><span class="grow"><span class="t1">${todo.length?(left?'Il reste '+left+' chose'+(left>1?'s':'')+' à préparer':'Tout est prêt!'):'Prépare ta liste avant le départ'}</span><span class="sub">Ouvrir l’onglet Préparer</span></span></button>`}
 else if(inTrip){const i=ds.indexOf(d0);h+=`<div class="card hero"><div class="cd">Jour ${i+1}</div><div class="sub">sur ${ds.length} · ${esc(new Date().toLocaleDateString('fr-CA',{weekday:'long',day:'numeric',month:'long'}))}</div></div>`;h+=wxCard(t)}
 else{const tot=spent(t),st=settle(balances(t));
  h+=`<div class="card hero"><div class="sub">Voyage terminé</div><div class="cd">${money(tot,t.home)}</div><div class="sub">dépensés à ${t.people.length} · ${st.length?st.length+' remboursement'+(st.length>1?'s':'')+' à faire':'tout le monde est quitte'}</div></div>
<button class="btn full dark" data-act="gobal">Voir qui doit quoi</button>`}
 if(!(d0>t.end))h+=phrCard(t);
 if(!(d0>t.end))h+=`<button class="card row lostbtn" data-act="lost"><span class="ico">${I.bed}</span><span class="grow"><span class="t1">Je suis perdu</span><span class="sub">L’adresse de l’hôtel à montrer au taxi, et le chemin du retour</span></span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg></button>`;
 if(nx&&!(d0>t.end))h+=`<div class="card nx"><div class="sub">Prochain rendez-vous · <b style="color:var(--sun)">${esc(untilTxt(nx))}</b></div>
<div class="row" style="align-items:flex-start;margin-top:6px"><span class="ico${nx.kind==='doc'?'':' s'}">${nx.kind==='doc'?I.plane:I.pin}</span><div class="grow"><div class="t1" style="font-size:17px">${esc(nx.title)}</div>
<div class="sub">${nx.day===d0?'Aujourd’hui':esc(fmtDay(nx.day))}${nx.time?' à '+esc(nx.time):''}${nx.place?' · '+esc(nx.place):''}</div>${nx.ref?`<div style="margin-top:4px"><span class="code">${esc(nx.ref)}</span></div>`:''}</div></div>
${nx.where?`<a class="btn sm full" style="margin-top:10px" href="${esc(gmaps(nx.where))}" target="_blank" rel="noopener">${I.pin}Y aller</a>`:''}</div>`;
 if(inTrip){const acts=items(t,'act').filter(a=>a.day===d0).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99'));
  const exp=items(t,'exp').filter(e=>e.date===d0),sp=exp.reduce((s,e)=>s+expHome(t,e),0),b=balances(t),mine=ME[t.id]?b[ME[t.id]]||0:null;
  h+=`<div class="card"><div class="row" style="justify-content:space-between"><h2>Programme du jour</h2><button class="btn sm" data-act="newact" data-day="${d0}" style="min-height:36px;padding:0 10px">+ Ajouter</button></div>
${acts.length?acts.map(a=>`<div class="it${a.done?' done':''}${V.pop===a.id?' pop':''}"><button class="chk" data-act="tdone" data-id="${esc(a.id)}" aria-pressed="${!!a.done}" aria-label="Marquer « ${esc(a.title)} » comme fait">${a.done?I.check:''}</button><button class="main" data-act="editact" data-id="${esc(a.id)}"><span class="time">${esc(a.time||'—')}</span><span class="grow"><span class="t1">${esc(a.title)}</span>${a.place?`<span class="sub">${esc(a.place)}</span>`:''}</span></button></div>`).join(''):`<div class="sub" style="padding-top:8px">Journée libre! Ajoute une activité si l’envie te prend.</div>`}</div>
${(()=>{const {stops}=dayStops(t,d0);if(stops.length<2)return '';const rt=getRoute(stops,MODE);let d=0,s=0;if(rt&&rt!=='loading')rt.legs.forEach(l=>{d+=l.d;s+=l.s});
 return `<button class="card row" data-act="gomap" data-v="${d0}" style="width:100%;text-align:left;font:inherit;color:inherit;cursor:pointer"><span class="ico">${I.pin}</span><span class="grow"><span class="t1">Itinéraire du jour</span><span class="sub">${rt&&rt!=='loading'?fmtKm(d)+' · '+fmtDur(s)+' '+MTXT[MODE]+' · '+(stops.length-1)+' étape'+(stops.length>2?'s':''):'Calcul du trajet…'}</span></span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg></button>`})()}
<div class="stats"><div class="card stat"><div class="big-n">${money(sp,t.home)}</div><div class="sub">dépensés aujourd’hui</div></div><button class="card stat" data-act="gobal" style="text-align:left;font:inherit;color:inherit;cursor:pointer"><div class="big-n ${mine>0?'pos':mine<0?'neg':''}">${mine===null?'—':money(Math.abs(mine),t.home)}</div><div class="sub">${mine===null?'choisis ton prénom':mine>0?'on te doit':mine<0?'tu dois':'tu es quitte'}</div></button></div>`}
 return h}

/* ---------- Livret souvenir (PDF via Imprimer) ---------- */
const longDay=s=>D(s).toLocaleDateString('fr-CA',{weekday:'long',day:'numeric',month:'long'});
function fmtRange(a,b){const A=D(a),B=D(b),m=d=>d.toLocaleDateString('fr-CA',{month:'long'}),j=d=>d.getDate()===1?'1er':d.getDate();
 if(a===b)return 'le '+j(A)+' '+m(A)+' '+A.getFullYear();
 return A.getFullYear()!==B.getFullYear()?`du ${j(A)} ${m(A)} ${A.getFullYear()} au ${j(B)} ${m(B)} ${B.getFullYear()}`:A.getMonth()!==B.getMonth()?`du ${j(A)} ${m(A)} au ${j(B)} ${m(B)} ${B.getFullYear()}`:`du ${j(A)} au ${j(B)} ${m(B)} ${B.getFullYear()}`}
const bstars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
/* Réglages du livret (gardés sur ce téléphone) */
const BKP=[['stats','Le voyage en chiffres'],['best','Nos meilleurs moments'],['trophy','Les trophées du voyage'],['money','Le budget'],['stays','Nos escales (hébergements et trajets)'],['days','Les journées'],['other','Autres souvenirs']];
const BKT=[['ocean','Océan','#0A74B4'],['sunset','Coucher de soleil','#C2410C'],['forest','Forêt','#27753A'],['rose','Rose','#C2367A'],['lilac','Lilas','#6A4BD8']];
const bkGet=t=>({title:'',intro:'',end:'',cover:'',theme:'ocean',off:[],...lsGet('escale-book-'+t.id,{})});
const bkSet=(t,o)=>lsSet('escale-book-'+t.id,o);
const andJoin=a=>a.length>1?a.slice(0,-1).join(', ')+' et '+a[a.length-1]:a.join('');
function bookHtml(t,o=bkGet(t)){const ds=days(t),P=photoMap(t),acts=items(t,'act'),V_=items(t,'vlog'),src=id=>P[id]&&P[id].data,on=k=>!(o.off||[]).includes(k);
 const vph=v=>(v.photos||[]).filter(src);
 const names=t.people.map(p=>p.name).filter(Boolean);
 const best=V_.filter(v=>vph(v).length).sort((a,b)=>(b.rating||0)-(a.rating||0)||(a.t||0)-(b.t||0));
 const cover=o.cover&&src(o.cover)?src(o.cover):best[0]?src(vph(best[0])[0]):'';
 let km=0;ds.forEach(d=>{let prev=hotelFor(t,d);acts.filter(a=>a.day===d&&hasGeo(a)).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99')).forEach(a=>{if(prev)km+=hav(prev,a)*1.3;prev=a})});
 const nPh=V_.reduce((s,v)=>s+vph(v).length,0),nAct=acts.filter(a=>ds.includes(a.day)).length;
 const pola=(id,cap,cls='')=>`<figure class="pola ${cls}"><img src="${src(id)}" alt="">${cap?`<figcaption>${esc(cap)}</figcaption>`:''}</figure>`;
 const mem=v=>{const ph=vph(v);return `<div class="bmem"><div class="bmemh"><h3>${esc(v.title)}</h3>${v.rating?`<span class="bst">${bstars(v.rating)}</span>`:''}</div>
<div class="bsub">${[v.place,v.by&&nm(t,v.by)!=='(personne retirée)'?'par '+nm(t,v.by):''].filter(Boolean).map(esc).join(' · ')}</div>
${v.desc?`<p class="bdesc">${esc(v.desc)}</p>`:''}${ph.length?`<div class="bgrid${ph.length===1?' one':''}">${ph.map(id=>pola(id,'')).join('')}</div>`:''}
</div>`};
 let h=`<section class="bpage bcover"><div class="bkick">Notre carnet de voyage</div><h1 class="btitle">${esc(o.title||t.name)}</h1>${o.intro?`<p class="bintro">${esc(o.intro)}</p>`:''}
${cover?`<figure class="pola"><img src="${cover}" alt=""></figure>`:''}<div class="bsubt">${esc(t.dest)}</div><div class="bdates">${esc(fmtRange(t.start,t.end))}</div>
${names.length?`<div class="bnames">${names.map(esc).join(' · ')}</div>`:''}<div class="bplane">✈︎ ♡ ✈︎</div></section>`;
 const bestL=best.filter(v=>(v.rating||0)>=4);
 if(on('stats')||(on('best')&&bestL.length))h+=`<section class="bpage">${on('stats')?`<h2 class="bh">Le voyage en chiffres</h2><div class="bstats">
${[[ds.length,'jour'+(ds.length>1?'s':'')],[names.length,'voyageur'+(names.length>1?'s':'')],[nAct,'activité'+(nAct>1?'s':'')],[V_.length,'souvenir'+(V_.length>1?'s':'')],[nPh,'photo'+(nPh>1?'s':'')],[km?Math.round(km/1000)+' km':'—','parcourus (environ)']].map(([n,l])=>`<div class="bstat"><b>${n}</b><span>${l}</span></div>`).join('')}</div>
${t.cur!==t.home?`<p class="bnote">Les monnaies du voyage : ${esc(curName(t.cur))} et ${esc(curName(t.home))}.</p>`:''}`:''}
${on('best')&&bestL.length?`<h2 class="bh">Nos meilleurs moments</h2><div class="bgrid">${bestL.slice(0,4).map(v=>pola(vph(v)[0],v.title)).join('')}</div>`:''}</section>`;
 const who=ids=>andJoin(ids.map(id=>nm(t,id)).filter(n=>n!=='(personne retirée)'));
 const top=f=>{const c={};t.people.forEach(p=>c[p.id]=0);f(c);const m=Math.max(0,...Object.values(c));return m>0?{ids:Object.keys(c).filter(k=>c[k]===m),n:m}:null};
 if(on('trophy')){const T=[],ex=items(t,'exp');
  const ph=top(c=>V_.forEach(v=>{if(v.by in c)c[v.by]+=vph(v).length}));if(ph&&who(ph.ids))T.push(['📸','Paparazzi du voyage',esc(who(ph.ids)),ph.n+' photo'+(ph.n>1?'s':'')]);
  const wr=top(c=>V_.forEach(v=>{if(v.by in c)c[v.by]++}));if(wr&&who(wr.ids))T.push(['✍️','Plume d’or',esc(who(wr.ids)),wr.n+' souvenir'+(wr.n>1?'s':'')+' écrit'+(wr.n>1?'s':'')]);
  const pd=top(c=>ex.forEach(e=>{if(e.by in c)c[e.by]+=expHome(t,e)}));if(pd&&who(pd.ids))T.push(['💳','Carte de crédit du groupe',esc(who(pd.ids)),money(pd.n,t.home)+' payés au total']);
  let bd=null;ds.forEach((d,i)=>{const n=acts.filter(a=>a.day===d).length;if(n&&(!bd||n>bd.n))bd={d,i,n}});if(bd&&bd.n>1)T.push(['🏃','Journée marathon','Jour '+(bd.i+1),esc(longDay(bd.d))+' · '+bd.n+' activités']);
  const ea=acts.filter(a=>a.time&&ds.includes(a.day)).sort((a,b)=>a.time.localeCompare(b.time))[0];if(ea&&ea.time<'09:00')T.push(['⏰','Réveil le plus matinal',ea.time.replace(':','h'),esc(ea.title)]);
  const fav=best.find(v=>v.rating);if(fav)T.push(['⭐','Moment préféré',esc(fav.title),'<span class="bst">'+bstars(fav.rating)+'</span>']);
  if(T.length>=2)h+=`<section class="bpage"><h2 class="bh">Les trophées du voyage</h2><div class="btro">${T.map(([e,l,w,d])=>`<div class="btr"><div class="btre">${e}</div><div class="btrl">${l}</div><div class="btrw">${w}</div><div class="bsub">${d}</div></div>`).join('')}</div></section>`}
 const ex=items(t,'exp');
 if(on('money')&&ex.length){const tot=ex.reduce((a,e)=>a+expHome(t,e),0),np=t.people.length||1,H=t.home;
  const cat={};ex.forEach(e=>{const k=CATS.some(c=>c[0]===e.cat)?e.cat:'other';cat[k]=(cat[k]||0)+expHome(t,e)});
  const per={};t.people.forEach(p=>per[p.id]=0);ex.forEach(e=>{const sh=shares(t,e);for(const id in sh)if(id in per)per[id]+=sh[id]});
  const big=ex.slice().sort((a,b)=>expHome(t,b)-expHome(t,a))[0],mx=Math.max(1,...Object.values(cat)),mp=Math.max(1,...Object.values(per));
  const bar=(l,v,m)=>`<div class="bbar"><span>${esc(l)}</span><i><b style="width:${Math.max(2,Math.round(v/m*100))}%"></b></i><em>${money(v,H)}</em></div>`;
  h+=`<section class="bpage"><h2 class="bh">Le budget</h2><div class="bstats m">
<div class="bstat"><b>${money(tot,H)}</b><span>dépensés en tout</span></div><div class="bstat"><b>${money(Math.round(tot/np),H)}</b><span>par personne</span></div><div class="bstat"><b>${money(Math.round(tot/Math.max(1,ds.length)),H)}</b><span>par jour</span></div></div>
${t.budget?`<p class="bnote">Budget prévu : ${money(t.budget,H)}. ${tot<=t.budget?'Mission réussie : on est resté dedans! 🎉':'On l’a dépassé de '+money(tot-t.budget,H)+'… mais ça valait la peine!'}</p>`:''}
<h3 class="bh3">Par catégorie</h3>${CATS.filter(c=>cat[c[0]]).sort((a,b)=>cat[b[0]]-cat[a[0]]).map(c=>bar(c[1],cat[c[0]],mx)).join('')}
${np>1?`<h3 class="bh3">La part de chacun</h3>${t.people.filter(p=>per[p.id]).map(p=>bar(p.name,per[p.id],mp)).join('')}`:''}
<p class="bnote">La plus grosse dépense : <b>${esc(big.desc)}</b>, ${money(expHome(t,big),H)}.</p></section>`}
 const DK={vol:'✈️',hotel:'🛏️',auto:'🚗',autre:'📌'},st=items(t,'doc').filter(x=>DK[x.kind]).sort((a,b)=>((a.date||'9')+(a.time||'')).localeCompare((b.date||'9')+(b.time||'')));
 if(on('stays')&&st.length)h+=`<section class="bpage"><h2 class="bh">Nos escales</h2><div class="bstays">${st.map(x=>`<div class="bstay"><span class="bse">${DK[x.kind]}</span><div><b>${esc(x.title)}</b><div class="bsub">${[x.date?longDay(x.date)+(x.time?' · '+x.time.replace(':','h'):''):'',x.addr].filter(Boolean).map(esc).join(' · ')}</div></div></div>`).join('')}</div></section>`;
 if(on('days'))ds.forEach((d,i)=>{const A=acts.filter(a=>a.day===d).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99')),M=V_.filter(v=>v.day===d).sort((a,b)=>(a.t||0)-(b.t||0));if(!A.length&&!M.length)return;
  h+=`<section class="bpage bday${M.length?'':' flow'}"><div class="bkick">Jour ${i+1}</div><h2 class="bh">${esc(longDay(d))}</h2>
${A.length?`<div class="btl">${A.map(a=>`<div><span class="btime">${esc(a.time||'')}</span> <b>${esc(a.title)}</b>${a.place?` <span class="bsub">· ${esc(a.place)}</span>`:''}</div>`).join('')}</div>`:''}${M.map(mem).join('')}</section>`});
 const other=V_.filter(v=>!ds.includes(v.day));if(on('other')&&other.length)h+=`<section class="bpage"><h2 class="bh">Autres souvenirs</h2>${other.map(mem).join('')}</section>`;
 h+=`<section class="bpage bend"><div class="btitle" style="font-size:46px">Merci pour ce voyage</div><p class="bdesc" style="text-align:center">${o.end?esc(o.end):(names.length?esc(andJoin(names))+', ':'')+'on recommence quand?'}</p><div class="bplane">♡</div><div class="bsub" style="text-align:center">Carnet créé avec Escale · ${esc(new Date().toLocaleDateString('fr-CA',{day:'numeric',month:'long',year:'numeric'}))}</div></section>`;
 return `<div class="book th-${BKT.some(x=>x[0]===o.theme)?o.theme:'ocean'}">${h}</div>`}
function openBook(){V.sheet={type:'book'};paintSheet();scrollTo(0,0)}
function bkRefresh(){const t=curT(),bx=document.querySelector('.lost .book');if(!t||!bx||!V.sheet||V.sheet.type!=='book')return;const o=bkGet(t);bx.outerHTML=bookHtml(t,o);
 document.querySelectorAll('[data-act=bktheme]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===o.theme));
 document.querySelectorAll('[data-act=bkcover]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===(o.cover||'')))}
function bkInput(el){const t=curT();if(!t)return;const o=bkGet(t),k=el.dataset.bk;
 if(k==='page'){o.off=(o.off||[]).filter(x=>x!==el.value);if(!el.checked)o.off.push(el.value)}else o[k]=el.value.trim()?el.value:'';
 bkSet(t,o);bkRefresh()}
function bkPanel(t){const o=bkGet(t),P=photoMap(t),ph=[];items(t,'vlog').forEach(v=>(v.photos||[]).forEach(id=>{if(P[id]&&P[id].data)ph.push(id)}));
 return `<details class="bcust card"${V.sheet.open?' open':''}><summary>✏️ Personnaliser le livret</summary><div class="stack">
<label class="f">Titre<input type="text" data-bk="title" value="${esc(o.title)}" placeholder="${esc(t.name)}" maxlength="60"></label>
<label class="f">Petit mot sur la couverture<input type="text" data-bk="intro" value="${esc(o.intro)}" placeholder="Ex. : Le plus beau voyage de notre vie" maxlength="120"></label>
<label class="f">Message de la dernière page<textarea data-bk="end" rows="2" maxlength="300" placeholder="Ex. : Merci la gang, on recommence quand?">${esc(o.end)}</textarea></label>
<div class="f">Couleurs<div class="bkthemes">${BKT.map(([k,l,c])=>`<button type="button" class="bkth" data-act="bktheme" data-v="${k}" aria-pressed="${o.theme===k}"><i style="background:${c}"></i>${l}</button>`).join('')}</div></div>
${ph.length?`<div class="f">Photo de couverture<div class="bkcovers"><button type="button" class="bkcv auto" data-act="bkcover" data-v="" aria-pressed="${!o.cover}">Auto</button>${ph.slice(0,40).map(id=>`<button type="button" class="bkcv" data-act="bkcover" data-v="${esc(id)}" aria-pressed="${o.cover===id}"><img src="${photoURL(P[id])}" alt="Photo"></button>`).join('')}</div></div>`:''}
<div class="f">Pages du livret${BKP.map(([k,l])=>`<label class="ck"><input type="checkbox" data-bk="page" value="${k}" ${(o.off||[]).includes(k)?'':'checked'}> ${l}</label>`).join('')}</div>
<button type="button" class="btn pri" data-act="bkdone">Voir le résultat</button>
<button type="button" class="btn" data-act="bkreset">Remettre le livret comme au début</button>
<div class="sub">Ces choix sont gardés sur ce téléphone.</div></div></details>`}
async function printBook(t){let r=document.getElementById('printroot');if(!r){r=document.createElement('div');r.id='printroot';document.body.appendChild(r)}
 r.innerHTML=bookHtml(t);const old=document.title;document.title='Carnet de voyage - '+t.name;
 try{await document.fonts.ready}catch(e){}await Promise.all([...r.querySelectorAll('img')].map(i=>i.decode?i.decode().catch(()=>{}):0));
 const done=()=>{document.title=old;r.innerHTML='';removeEventListener('afterprint',done)};addEventListener('afterprint',done);
 if(NATIVE){toast('Préparation du livret…');try{const r=await nat().savePdf({name:'Carnet de voyage - '+t.name});done();toast(r&&r.saved?'Livret enregistré dans tes Téléchargements.':'Livret prêt : choisis où l’enregistrer.')}
  catch(e){const why=x=>String(x&&(x.code?x.code+' : ':'')+(x&&x.message||x)).slice(0,160);try{await nat().print({name:'Carnet de voyage - '+t.name});done()}catch(e2){done();toast('Impossible d’enregistrer le livret. Détail : '+why(e)+' / '+why(e2))}}return}
 try{window.print()}catch(e){done();toast('Impossible d’ouvrir l’impression sur cet appareil.')}}
// Appel direct au code Android (l'app n'a pas @capacitor/core : on passe par le pont natif de Capacitor).
const natCall=(pl,m,o)=>window.Capacitor.nativePromise(pl,m,o||{});
function nat(){return new Proxy({},{get:(_,m)=>o=>natCall('EscaleNative',m,o)})}

/* ---------- Sauvegarde (fichier) et import ---------- */
const TRIP_KEYS=['name','dest','start','end','people','home','cur','rate','rateAuto','rateDate','budget','created','geo','lat','lng'];
function exportTrip(t){const data={app:'escale',format:1,exported:new Date().toISOString(),trip:{...t},items:(St.items[t.id]||[]).map(i=>({...i}))};
 const name=('Escale - '+t.name+' - '+today()).replace(/[\\/:*?"<>|]+/g,'').replace(/\s+/g,' ')+'.json';
 if(NATIVE){nat().shareFile({name,text:JSON.stringify(data),mime:'application/json',title:'Enregistrer la sauvegarde'}).then(()=>toast('Choisis où garder ta sauvegarde : Google Drive, courriel…')).catch(()=>toast('Impossible d’enregistrer la sauvegarde.'));return}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove();
 toast('Sauvegarde enregistrée : regarde dans tes Téléchargements (« '+name+' »).')}
async function importTrip(file){let d;try{d=JSON.parse(await file.text())}catch(e){return toast('Ce fichier n’est pas une sauvegarde Escale.')}
 const tr=d&&d.trip;if(!d||d.app!=='escale'||!tr||typeof tr.name!=='string'||!tr.start||!tr.end||!Array.isArray(tr.people))return toast('Ce fichier n’est pas une sauvegarde Escale.');
 const id=secretId(),trip={id};TRIP_KEYS.forEach(k=>{if(tr[k]!==undefined)trip[k]=tr[k]});
 trip.name=String(trip.name).slice(0,60);trip.dest=String(trip.dest||'').slice(0,80);trip.people=trip.people.slice(0,30);trip.created=Date.now();
 const ok=['act','exp','pay','todo','doc'],L=(Array.isArray(d.items)?d.items:[]).filter(i=>i&&typeof i.id==='string'&&ok.includes(i.type)&&Object.keys(i).length<=26);
 if(ME[tr.id]&&trip.people.some(p=>p.id===ME[tr.id])){ME[id]=ME[tr.id];saveMe()}
 Save.trip(trip);L.forEach(i=>{const it={...i};if(typeof it.title==='string')it.title=it.title.slice(0,80);if(typeof it.note==='string')it.note=it.note.slice(0,500);Save.item(id,it)});
 location.hash='t-'+id;toast('« '+trip.name+' » importé : '+L.length+' élément'+(L.length>1?'s':'')+'.')}

/* ---------- Glisser pour réordonner (poignée) et balayer vers la gauche pour supprimer ---------- */
const DRAG={on:false,later:false};
function dragEnd(){DRAG.on=false;if(DRAG.later){DRAG.later=false;render()}}
function applyTodoOrder(t,ids){const L=items(t,'todo'),by=Object.fromEntries(L.map(x=>[x.id,x])),base=Math.min(...L.map(x=>x.t||0))||Date.now();
 ids.forEach((id,i)=>{const x=by[id];if(x&&x.t!==base+i)Save.item(t.id,{...x,t:base+i})})}
function applyActMove(t,id,day,ids){const L=items(t,'act'),by=Object.fromEntries(L.map(x=>[x.id,x])),m=by[id];if(!m)return;
 const prev=[],put=(x,u)=>{if(Object.keys(u).every(k=>(x[k]||'')===(u[k]||''))&&!x.auto)return;prev.push({...x});const n={...x,...u};delete n.auto;Save.item(t.id,n)};
 if(!day){put(m,{day:'',time:''})}
 else{const list=ids.map(i=>by[i]).filter(Boolean),pos=list.indexOf(m),others=list.filter(x=>x!==m);
  if(!m.time||m.day!==day&&!m.time){// activité sans heure : heure entre ses voisines si on la pose parmi des activités à heure fixe
   const before=list.slice(0,pos).filter(x=>x.time).pop(),after=list.slice(pos+1).find(x=>x.time);let tm='';
   if(after||before){const b=before?toMin(before.time)+actDur(before)*60:Math.max(6*60,toMin(after.time)-actDur(m)*60);tm=fromMin(Math.ceil(b/15)*15)}
   put(m,{day,time:tm});
  }else{// on échange les heures : les heures restent dans l'ordre, les activités prennent la place choisie
   const timed=list.filter(x=>x.time||x===m),slots=timed.map(x=>x===m?m.time:x.time).sort();
   timed.forEach((x,i)=>{if(x===m)put(m,{day,time:slots[i]});else if(x.time!==slots[i])put(x,{time:slots[i]})})}}
 if(prev.length)toast(day?'Activité déplacée.':'Activité remise dans les idées.',()=>{prev.forEach(a=>Save.item(t.id,a));toast('Déplacement annulé.')})}
(function(){let st=null;
 const rows=c=>[...c.querySelectorAll(':scope > [data-drag]')];
 document.addEventListener('pointerdown',e=>{const g=e.target.closest('.grip'),r=e.target.closest('[data-drag]');if(!r||e.button>0)return;
  if(g){e.preventDefault();const b=r.getBoundingClientRect(),gh=r.cloneNode(true);gh.classList.add('dghost');gh.style.cssText=`left:${b.left}px;top:${b.top}px;width:${b.width}px`;document.body.appendChild(gh);
   r.classList.add('dragging');DRAG.on=true;st={kind:'drag',r,gh,y0:e.clientY,top:b.top,pid:e.pointerId,type:r.dataset.drag};try{g.setPointerCapture(e.pointerId)}catch(_){}if(navigator.vibrate)navigator.vibrate(15);return}
  if(e.target.closest('input,select,textarea'))return;
  st={kind:'swipe',r,it:r.querySelector('.it'),x0:e.clientX,y0:e.clientY,pid:e.pointerId,dx:0,live:false}},{passive:false});
 let scr=null;
 const autoScroll=y=>{cancelAnimationFrame(scr);const h=innerHeight,v=y<90?-12:y>h-150?12:0;if(!v||!st||st.kind!=='drag')return;const go=()=>{if(!st||st.kind!=='drag')return;scrollBy(0,v);scr=requestAnimationFrame(go)};scr=requestAnimationFrame(go)};
 document.addEventListener('pointermove',e=>{if(!st||e.pointerId!==st.pid)return;
  if(st.kind==='drag'){e.preventDefault();st.lastY=e.clientY;st.gh.style.transform=`translateY(${e.clientY-st.y0}px)`;autoScroll(e.clientY);
   st.gh.style.display='none';const el=document.elementFromPoint(e.clientX,e.clientY);st.gh.style.display='';
   const c=el&&el.closest(`[data-drop="${st.type}"]`);if(!c)return;const ls=rows(c).filter(x=>x!==st.r);
   const nx=ls.find(x=>{const b=x.getBoundingClientRect();return e.clientY<b.top+b.height/2});
   if(nx){if(nx.previousElementSibling!==st.r)c.insertBefore(st.r,nx)}else if(c.lastElementChild!==st.r){const em=c.querySelector(':scope > .empty');if(em)em.remove();c.appendChild(st.r)}return}
  const dx=e.clientX-st.x0,dy=e.clientY-st.y0;
  if(!st.live){if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){st=null;return}if(dx<-12&&Math.abs(dx)>Math.abs(dy)*1.5){st.live=true;st.r.classList.add('swiping');try{st.r.setPointerCapture(e.pointerId)}catch(_){}}else return}
  st.dx=Math.min(0,dx);st.it.style.transform=`translateX(${st.dx}px)`;st.r.classList.toggle('arm',st.dx<-st.r.offsetWidth*0.35)},{passive:false});
 const finish=e=>{if(!st||(e&&e.pointerId!==st.pid))return;const s=st;st=null;cancelAnimationFrame(scr);const t=curT();
  if(s.kind==='drag'){s.gh.remove();s.r.classList.remove('dragging');const c=s.r.parentElement,ids=rows(c).map(x=>x.dataset.id);DRAG.on=false;DRAG.later=false;
   if(t&&e&&e.type==='pointerup'){if(s.type==='todo')applyTodoOrder(t,ids);else applyActMove(t,s.r.dataset.id,c.dataset.day||'',ids)}render();return}
  if(!s.live)return;s.r.classList.remove('swiping');
  if(t&&e&&e.type==='pointerup'&&s.dx<-s.r.offsetWidth*0.35){s.it.style.transform='translateX(-110%)';s.r.classList.add('gone');
   const it=(St.items[t.id]||[]).find(x=>x.id===s.r.dataset.id);DRAG.swallow=Date.now();
   setTimeout(()=>{if(!it)return render();Save.del(t.id,it.id);toast(it.type==='todo'?'Tâche retirée.':'Activité supprimée.',()=>Save.item(t.id,JSON.parse(JSON.stringify(it))))},180)}
  else{s.it.style.transform='';s.r.classList.remove('arm');if(s.live)DRAG.swallow=Date.now()}};
 document.addEventListener('pointerup',finish);document.addEventListener('pointercancel',finish);
 // Un balayage ne doit pas ouvrir l'activité.
 document.addEventListener('click',e=>{if(DRAG.swallow&&Date.now()-DRAG.swallow<400){e.stopPropagation();e.preventDefault()}},true);
})();

/* ---------- Sauvegarder mes liens ---------- */
function linksText(){const ts=St.trips.filter(t=>t.id!=='demo').sort((a,b)=>(a.start||'').localeCompare(b.start||''));
 return 'Mes voyages Escale (garde ce message : il permet de retrouver tes voyages sur un autre téléphone)\n\n'+ts.map(t=>'• '+t.name+' ('+fmtRange(t.start,t.end)+')\n'+inviteLink(t)).join('\n\n')}
async function saveLinks(){const ts=St.trips.filter(t=>t.id!=='demo');if(!ts.length)return toast('Aucun voyage à sauvegarder.');
 const text=linksText();let ok=false;
 if(NATIVE){try{await nat().shareText({title:'Mes voyages Escale',text});ok=true}catch(e){}}
 if(!ok&&navigator.share){try{await navigator.share({title:'Mes voyages Escale',text});ok=true}catch(e){if(e&&e.name==='AbortError')return}}
 if(!ok){try{await navigator.clipboard.writeText(text);ok=true;toast('Liens copiés : colle-les dans tes notes ou envoie-les-toi.')}catch(e){V.sheet={type:'links',text};paintSheet();return}}
 lsSet('escale-liens-ok',ts.map(t=>t.id).sort().join(','));render()}
const linksSaved=()=>{const ids=St.trips.filter(t=>t.id!=='demo').map(t=>t.id).sort().join(',');return !ids||lsGet('escale-liens-ok','')===ids};

/* ---------- Mode perdu ---------- */
function lostHotel(t){const hs=items(t,'doc').filter(x=>x.kind==='hotel'&&(x.addr||x.title));if(!hs.length)return null;const d0=today();
 const before=hs.filter(x=>x.date&&x.date<=d0).sort((a,b)=>b.date.localeCompare(a.date));
 return before[0]||hs.slice().sort((a,b)=>(a.date||'').localeCompare(b.date||''))[0]}
const LOST={pos:null,err:'',head:null,wid:null,wl:null,ori:null};
const CARD8=['le nord','le nord-est','l’est','le sud-est','le sud','le sud-ouest','l’ouest','le nord-ouest'];
function bearing(a,b){const r=x=>x*Math.PI/180,y=Math.sin(r(b.lng-a.lng))*Math.cos(r(b.lat)),x=Math.cos(r(a.lat))*Math.sin(r(b.lat))-Math.sin(r(a.lat))*Math.cos(r(b.lat))*Math.cos(r(b.lng-a.lng));return (Math.atan2(y,x)*180/Math.PI+360)%360}
function openLost(){V.sheet={type:'lost'};paintSheet();scrollTo(0,0);
 LOST.pos=null;LOST.err='';LOST.head=null;
 if(navigator.geolocation)LOST.wid=navigator.geolocation.watchPosition(p=>{LOST.pos={lat:p.coords.latitude,lng:p.coords.longitude,acc:p.coords.accuracy};LOST.err='';paintDir()},e=>{LOST.err=e.code===1?'Autorise la localisation pour voir la direction de l’hôtel.':'Position introuvable pour le moment.';paintDir()},{enableHighAccuracy:true,maximumAge:10000,timeout:30000});
 else LOST.err='Ton téléphone ne donne pas sa position.';
 LOST.ori=e=>{if(e.alpha==null)return;LOST.head=(360-e.alpha)%360;paintDir()};window.addEventListener('deviceorientationabsolute',LOST.ori);
 try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(w=>{LOST.wl=w}).catch(()=>{})}catch(e){}
 paintDir()}
function stopLost(){if(LOST.wid!=null&&navigator.geolocation)navigator.geolocation.clearWatch(LOST.wid);LOST.wid=null;if(LOST.ori)window.removeEventListener('deviceorientationabsolute',LOST.ori);LOST.ori=null;if(LOST.wl){LOST.wl.release().catch(()=>{});LOST.wl=null}}
function paintDir(){const el=document.getElementById('lostdir');if(!el)return;const t=curT(),h=t&&lostHotel(t);
 if(!h||typeof h.lat!=='number'){el.innerHTML=`<div class="sub">La direction s’affichera quand l’adresse de l’hôtel sera placée sur la carte (il faut du réseau une fois).</div>`;return}
 if(!LOST.pos){el.innerHTML=`<div class="sub">${esc(LOST.err||'Recherche de ta position…')}</div>`;return}
 const d=hav(LOST.pos,h),br=bearing(LOST.pos,h),rot=LOST.head==null?br:br-LOST.head;
 el.innerHTML=d<60?`<div class="t1" style="font-size:20px">Tu es arrivé à l’hôtel!</div>`:`<div class="arrow" style="transform:rotate(${Math.round(rot)}deg)">${SV('<path d="M12 3l6 16-6-4-6 4z" fill="currentColor"/>',96)}</div>
<div class="lostd"><b>${fmtKm(d)}</b> vers ${CARD8[Math.round(br/45)%8]}</div>
<div class="sub">${LOST.head==null?'La flèche pointe comme sur une carte : le haut = le nord.':'Tiens ton téléphone à plat : la flèche montre l’hôtel.'} Fonctionne sans réseau.</div>`}
function lostHtml(t){const h=lostHotel(t),close=`<button type="button" class="btn" data-act="close">Fermer</button>`;
 if(!h)return `<div class="lost"><div class="lostin"><h2>Mode perdu</h2><div class="card stack"><div>Aucun hébergement enregistré.</div><div class="sub">Ajoute ton hôtel avec son adresse (onglet Préparer › Réservations › Hébergement). Il sera ensuite disponible ici, même sans réseau.</div><button type="button" class="btn pri" data-act="lostadd">Ajouter mon hôtel</button></div>${close}</div></div>`;
 const q=typeof h.lat==='number'?h.lat+','+h.lng:encodeURIComponent((h.addr||h.title)+', '+t.dest);
 const dir=m=>'https://www.google.com/maps/dir/?api=1&destination='+q+'&travelmode='+m;
 return `<div class="lost" role="dialog" aria-modal="true" aria-label="Mode perdu"><div class="lostin">
<div class="row" style="justify-content:space-between"><h2>Mode perdu</h2>${close}</div>
<div class="card taxi"><div class="sub">Please take me to this address · Merci de m’amener à cette adresse</div>
<div class="hname">${esc(h.title||'Hôtel')}</div>${h.addr?`<div class="haddr">${esc(h.addr)}</div>`:''}<div class="sub">${esc(t.dest)}</div>
${h.ref?`<div class="sub">Réservation <span class="code">${esc(h.ref)}</span></div>`:''}${h.note?`<div class="sub">${esc(h.note)}</div>`:''}</div>
<div class="card stack" style="align-items:center;text-align:center"><h3>Le chemin du retour</h3><div id="lostdir" class="stack" style="align-items:center"></div></div>
<div class="two"><a class="btn pri" href="${esc(dir('walking'))}" target="_blank" rel="noopener">À pied</a><a class="btn pri" href="${esc(dir('transit'))}" target="_blank" rel="noopener">En transport</a></div>
<div class="sub" style="text-align:center">Ces deux boutons ouvrent Google Maps (réseau nécessaire).</div>
<button type="button" class="btn" data-act="lostcopy">Copier l’adresse</button></div></div>`}

/* ---------- Vlog : journal du voyage ---------- */
const STAR='<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/></svg>';

const stars=n=>[1,2,3,4,5].map(k=>`<span class="st${k<=n?' on':''}">${STAR}</span>`).join('');
const purl={};
function photoURL(p){if(!p||!p.data)return '';const k=p.id+':'+p.data.length;if(purl[k])return purl[k];
 try{const c=p.data.indexOf(',');const mime=(p.data.slice(0,c).match(/data:([^;]+)/)||[])[1]||'image/jpeg';const bin=atob(p.data.slice(c+1));const u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);purl[k]=URL.createObjectURL(new Blob([u8],{type:mime}))}catch(e){purl[k]=p.data}
 return purl[k]}
const photoMap=t=>Object.fromEntries(items(t,'photo').map(p=>[p.id,p]));
async function shrink(file){const url=URL.createObjectURL(file);
 try{const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url});
  let max=1280,q=.72,out=null;
  for(let k=0;k<6;k++){const sc=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)),w=Math.max(1,Math.round(img.naturalWidth*sc)),h=Math.max(1,Math.round(img.naturalHeight*sc));
   const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(img,0,0,w,h);
   out={data:c.toDataURL('image/jpeg',q),w,h};if(out.data.length<550000)break;max=Math.round(max*.8);q=Math.max(.45,q-.07)}
  return out}finally{URL.revokeObjectURL(url)}}
function tVlog(t){
 const ds=days(t),P=photoMap(t),L=items(t,'vlog').sort((a,b)=>(b.day||'').localeCompare(a.day||'')||(b.t||0)-(a.t||0));
 if(!L.length)return `<div class="welcome"><h2>Le journal de votre voyage</h2><p class="sub">Gardez vos souvenirs au même endroit : des photos, quelques mots, et une note sur 5. Tout le groupe les voit.</p><button class="btn pri full" data-act="newvlog">Ajouter un premier souvenir</button></div>`;
 let h=`<button class="card row lostbtn" data-act="book"><span class="ico">${TABI.vlog}</span><span class="grow"><span class="t1">Créer le livret souvenir</span><span class="sub">Un joli PDF avec vos photos, vos notes et vos activités, jour par jour.</span></span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg></button>`,last=null;
 L.forEach(v=>{if(v.day!==last){last=v.day;const i=ds.indexOf(v.day);h+=`<div class="hsec">${i>=0?'Jour '+(i+1)+' · ':''}${esc(v.day?fmtDay(v.day):'Sans date')}</div>`}
  const ph=(v.photos||[]).map(id=>P[id]).filter(Boolean);
  h+=`<article class="vcard">${ph.length?`<div class="vgrid n${Math.min(ph.length,4)}">${ph.slice(0,4).map((p,k)=>`<button class="vph" data-act="viewphoto" data-id="${esc(v.id)}" data-v="${k}" aria-label="Voir la photo ${k+1} sur ${ph.length}"><img src="${photoURL(p)}" alt="" loading="lazy">${k===3&&ph.length>4?`<span class="more">+${ph.length-4}</span>`:''}</button>`).join('')}</div>`:''}
<div class="vbody"><div class="row" style="justify-content:space-between;align-items:flex-start;gap:10px"><div class="grow"><div class="t1" style="font-size:17px">${esc(v.title)}</div><div class="sub">${esc(nm(t,v.by))}${v.place?' · '+esc(v.place):''}</div></div>${v.rating?`<span class="stars" role="img" aria-label="Note : ${v.rating} sur 5">${stars(v.rating)}</span>`:''}</div>
${v.desc?`<p class="vdesc">${esc(v.desc)}</p>`:''}
<button class="link" data-act="editvlog" data-id="${esc(v.id)}" style="align-self:flex-start;min-height:36px;padding:0">Modifier</button></div></article>`});
 return h}
function openVlog(v){const t=curT(),d0=today(),ds=days(t);
 V.sheet={type:'vlog',isNew:!v,x:v?{...v,photos:[...(v.photos||[])],videos:[...(v.videos||[])],newPhotos:[],removed:[],place:v.place||'',desc:v.desc||''}
  :{id:uid(),title:'',day:ds.includes(d0)?d0:(d0>t.end?t.end:t.start),place:'',desc:'',rating:0,videos:[],photos:[],newPhotos:[],removed:[],by:ME[t.id]||t.people[0].id,t:Date.now()}};paintSheet()}
async function addPhotos(files){const s=V.sheet;if(!s||s.type!=='vlog')return;const x=s.x;
 const room=10-x.photos.length-x.newPhotos.length,list=[...files].slice(0,Math.max(0,room));if(!list.length){s.err='Maximum 10 photos par souvenir.';return paintSheet()}
 s.busy=true;s.err='';paintSheet();
 for(const f of list){try{const r=await shrink(f);if(r)x.newPhotos.push({id:uid(),...r})}catch(e){s.err='Une photo n’a pas pu être lue (format non pris en charge).'}}
 s.busy=false;if(V.sheet===s)paintSheet()}
/* ---------- Aide : « Comment ça marche » pour chaque onglet ----------
   Chaque bloc : [titre, [phrases…]]. */
const HELP={
prep:['Préparer : avant le départ','Tout ce qu’il faut régler avant de partir, au même endroit pour tout le groupe.',[
 ['À faire avant de partir',['Ta liste de choses à ne pas oublier : passeport, assurance, adaptateur…','Touche « Ajouter la liste de base » pour partir d’une liste toute prête, ou écris tes propres éléments avec « Ajouter ».','Coche un élément quand c’est fait. La liste est partagée : tout le groupe voit ce qui est réglé.']],
 ['Réservations',['Garde tes vols, ton hébergement, ta location d’auto et tes numéros de confirmation : tout sera sous la main à l’aéroport.','Mets l’adresse de ton hôtel : la Carte partira de là, et « Je suis perdu » pourra la montrer au taxi, même sans réseau.']],
 ['Astuces',['Pour changer l’ordre, maintiens la poignée ⋮⋮ et glisse.','Pour supprimer, balaie l’élément vers la gauche.']]]],
plan:['Jours : le programme','Le programme du voyage, jour par jour, partagé avec tout le groupe.',[
 ['Ajouter une activité',['Touche le bouton bleu en bas, ou « + Ajouter » à côté d’un jour.','Tu peux indiquer l’heure, la durée, le lieu, un coût prévu et une note. Le lieu sert à placer l’activité sur la carte et à calculer les trajets.']],
 ['Choisir le jour : 3 façons',['« Sans date (auto) », choisi d’avance avec le bouton bleu : l’appli place l’activité elle-même, au meilleur jour et à la meilleure heure, selon le quartier, ton temps libre et les heures de fermeture. Elle peut encore la déplacer plus tard pour optimiser tes journées.','Un jour précis : l’activité reste fixée à ce jour. Choisis-le si tu veux être sûr qu’elle ne bouge pas.','« Garder en idée » : elle attend dans « Idées » sans être placée. Plus tard, « Organiser mes jours » te propose une répartition de toutes tes idées, que tu acceptes ou non.']],
 ['Astuces',['Coche une activité quand c’est fait.','Maintiens la poignée ⋮⋮ pour changer l’ordre. Balaie vers la gauche pour supprimer.','« Introuvable sur la carte » : touche l’activité et corrige l’adresse.']]]],
today:['Aujourd’hui : ta journée','L’essentiel du jour, sur un seul écran.',[
 ['Avant le départ',['Le compte à rebours et ce qu’il reste à préparer.']],
 ['Pendant le voyage',['Le programme du jour et ton prochain rendez-vous.','L’itinéraire du jour, la météo de la ville où tu es, et ce que le groupe a dépensé aujourd’hui.','Qui doit quoi, en un coup d’œil.']],
 ['Les outils',['« J’ai payé quelque chose » : ajoute une dépense en quelques secondes.','« Phrases utiles » : bonjour, merci, combien… dans la langue du pays du jour, avec la prononciation.','« Je suis perdu » : l’adresse de ton hôtel en gros, à montrer au taxi, et le chemin du retour.']]]],
map:['Carte : les trajets','Voir où sont tes activités et combien de temps il faut pour s’y rendre.',[
 ['Comment l’utiliser',['Choisis un jour en haut : la carte montre ses activités, numérotées dans l’ordre du programme.','Choisis comment tu te déplaces : À pied, Transport, Auto ou Vélo.','Tu vois le temps entre chaque arrêt et le total de la journée.']],
 ['Bon à savoir',['Le trajet part de ton hébergement : ajoute-le dans Préparer › Réservations.','« Ouvrir tout le trajet dans Google Maps » te guide pas à pas.','Les temps sont des estimations : en transport en commun, l’attente est comprise; en auto, une marge est ajoutée pour le trafic.']]]],
money:['Argent : les dépenses du groupe','Fini les calculs : l’appli sait qui a payé quoi et qui doit combien.',[
 ['Ajouter une dépense',['Indique le montant, la monnaie, qui a payé et entre qui on partage : à parts égales ou avec des montants différents.','La monnaie du pays du jour est choisie d’avance. Tout est converti dans ta monnaie avec le taux du jour, et ce taux reste attaché à la dépense.']],
 ['Les quatre sections',['Budget : ce que vous avez dépensé au total, par personne, par jour et par catégorie, et ce qu’il reste sur votre budget (à fixer dans les réglages du voyage).','Dépenses : la liste de tout ce qui a été payé. Touche une dépense pour la modifier.','Convertir : une calculatrice de monnaie.','Soldes : qui doit combien à qui. « Pour tout régler » propose le moins de remboursements possible.']],
 ['Rembourser',['Quand quelqu’un rembourse, touche « C’est payé » : les soldes se mettent à jour pour tout le monde.','« Copier le bilan » te permet de l’envoyer dans la conversation du groupe.']]]],
vlog:['Vlog : vos souvenirs','Le journal du voyage, que tout le groupe remplit ensemble.',[
 ['Ajouter un souvenir',['Jusqu’à 10 photos, quelques mots, et une note sur 5.','Tout le groupe voit les souvenirs des autres.','Les photos sont réduites automatiquement pour que l’appli reste rapide.']],
 ['Le livret souvenir',['À la fin, « Créer le livret souvenir » fait un joli PDF avec vos photos, vos notes et vos activités, jour par jour, plus les trophées du voyage, le budget et vos hébergements.','« Personnaliser le livret » permet de changer le titre, les couleurs, la photo de couverture, le message de la fin et les pages à garder.','Tu peux le garder, le partager ou l’imprimer.']]]]};
HELP.home=['Escale : comment ça marche','Organise un voyage de groupe : le programme, la carte, les réservations et les dépenses, partagés entre amis.',[
 ['Commencer',['Créer un voyage : nom, destination, dates et voyageurs. Si tu visites plusieurs pays, ajoute les villes dans les réglages du voyage.','Voir un voyage exemple : pour tout essayer sans rien enregistrer.']],
 ['Voyager à plusieurs',['Inviter ton groupe : dans un voyage, « Inviter » te donne un lien à envoyer dans la conversation du groupe. Personne n’a de compte à créer.','Rejoindre : touche le lien reçu, ou colle-le dans « Rejoindre ou récupérer avec un lien ».']],
 ['Ne rien perdre',NATIVE?['Connecte-toi avec Google : ton compte garde la liste de tes voyages.','Sur un nouveau téléphone, installe Escale et connecte-toi avec le même compte : tes voyages reviennent.']:['Sauvegarder mes liens : garde un message avec les liens de tous tes voyages, pour les retrouver si tu changes de téléphone.','Importer une sauvegarde : remet un voyage enregistré dans un fichier.']],
 ['Installer Escale sur ton téléphone',['Android (Chrome) : touche « Installer Escale » sur l’accueil. Sinon, touche les ⋮ en haut à droite de Chrome, puis « Ajouter à l’écran d’accueil », puis « Installer ».','iPhone (Safari) : touche le bouton Partager (le carré avec la flèche), puis « Sur l’écran d’accueil », puis « Ajouter ».','Ensuite, ouvre Escale avec son icône : elle s’ouvre en plein écran, comme une vraie app.']],
 ['Dans un voyage',['Le bouton i en haut explique l’onglet où tu te trouves.']]]];
/* ---------- Installer l'app sur le téléphone ---------- */
let INST=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();INST=e;if(!V.sheet)render()});
addEventListener('appinstalled',()=>{INST=null;render()});
const isApp=()=>{if(NATIVE)return true;try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){return false}};
const isIOS=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const instLater=()=>{try{return +localStorage.getItem('escale-inst-later')>Date.now()}catch(e){return false}};
const canInstall=()=>!isApp()&&(INST||isIOS());
function installCard(){if(!canInstall()||instLater())return '';
 return `<div class="note stack"><div><b>Installe Escale sur ton téléphone</b> : une icône sur ton écran d’accueil, et l’app s’ouvre en plein écran.</div><div class="row" style="gap:8px"><button class="btn pri grow" data-act="install">Installer Escale</button><button class="btn" data-act="instlater">Plus tard</button></div></div>`}
const installHtml=()=>`<ol style="margin:0;padding-left:22px;display:grid;gap:10px;font-size:17px"><li>Dans <b>Safari</b>, touche le bouton <b>Partager</b> (le carré avec la flèche vers le haut), en bas ou en haut de l’écran.</li><li>Fais défiler et touche <b>« Sur l’écran d’accueil »</b>.</li><li>Touche <b>« Ajouter »</b>.</li></ol>
<div class="sub">Ensuite, ouvre Escale avec sa nouvelle icône : elle s’ouvre en plein écran, comme une vraie app.</div>
<button type="button" class="btn pri" data-act="close">J’ai compris</button>`;

const TABN={prep:'Préparer',plan:'Jours',today:'Aujourd’hui',map:'Carte',money:'Argent',vlog:'Vlog'};
function helpHtml(k){const [h,intro,sec]=HELP[k];
 return `<p style="margin:0;font-size:17px">${esc(intro)}</p>
${sec.map(([t,L])=>`<div class="card stack" style="padding:14px 16px;gap:8px"><h3 style="margin:0;font-size:17px">${esc(t)}</h3><ul style="margin:0;padding-left:20px;display:grid;gap:6px">${L.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}
${k==='home'?'<p class="sub" style="margin:0;font-size:13px">Icônes : d’après Fluent Emoji de Microsoft (licence MIT), personnalisées pour Escale.</p>':''}
<button type="button" class="btn pri" data-act="close">J’ai compris</button>`}
const TABI=Object.fromEntries(['today','plan','map','money','vlog','prep'].map(k=>[k,EIC(k,34)]));
const TABD={prep:'Valises, réservations et documents',plan:'Ton programme jour par jour',today:'Ce qui se passe aujourd’hui',map:'Tous tes lieux sur la carte',money:'Budget, dépenses et remboursements',vlog:'Photos et souvenirs du groupe'};
function trip(t){if(t.id!=='demo')setTimeout(()=>retryMissing(t),1500);tripCurs(t).forEach(c=>{if(c!==t.cur)rateFor(t,c)});
 watch(t.id);
 if(!V.tab)V.tab='today';
 const tabs=[['prep','Préparer'],['plan','Jours'],['today','Aujourd’hui'],['map','Carte'],['money','Argent'],['vlog','Vlog']];
 const body={today:tToday,plan:tPlan,map:tMap,money:tMoney,vlog:tVlog,prep:tPrep}[V.tab](t);
 const fab={today:today()<=t.end?['newexp','J’ai payé quelque chose']:null,plan:['newact','Ajouter une activité'],money:['newexp','Ajouter une dépense'],vlog:items(t,'vlog').length?['newvlog','Ajouter un souvenir']:null}[V.tab];
 const b=balances(t),mine=ME[t.id]?b[ME[t.id]]||0:null;
 return `<div class="band hband tband">${skyHtml()}<div class="bin"><div class="bandrow"><a class="btn sm onband" href="#" aria-label="Retour aux voyages">${I.back}Voyages</a><span class="row" style="gap:8px"><button class="btn sm onband" data-act="help" data-v="${V.tab}" aria-label="Comment fonctionne l’onglet ${esc(TABN[V.tab])}" style="width:44px;padding:0;font:700 20px/1 Georgia,serif;font-style:italic">i</button><button class="btn sm onband" data-act="invite">Inviter</button><button class="btn sm onband" data-act="settings" aria-label="Réglages du voyage" style="width:44px;padding:0">${I.gear}</button></span></div>
<h1>${esc(t.name)}</h1><p class="tag">${esc(t.dest)} · ${esc(fmtLong(t.start))} au ${esc(fmtLong(t.end))} · ${t.people.length} voyageur${t.people.length>1?'s':''}</p>
<div class="status">${esc(status(t))}${mine!==null&&St.items[t.id]?' · '+(mine>0?'tu récupères '+money(mine,t.home):mine<0?'tu dois '+money(-mine,t.home):'tu es quitte'):''}</div></div></div>
<div class="wrap stack"><div class="tabhero"><span class="ti">${EIC(V.tab,64)}</span><div><b>${esc(TABN[V.tab])}</b><span class="d">${esc(TABD[V.tab])}</span></div></div>${t.id==='demo'?demoBar():notes()}
${!ME[t.id]?`<div class="card stack"><h3>Qui es-tu dans ce voyage?</h3><div class="row" style="flex-wrap:wrap;gap:8px">${t.people.map(p=>`<button class="btn sm" data-act="iam" data-id="${esc(p.id)}">${esc(p.name)}</button>`).join('')}<button class="btn sm" data-act="newme">Je ne suis pas dans la liste</button></div></div>`:''}
${!St.items[t.id]?`<div class="card empty">Chargement…</div>`:body}
<p class="foot">${esc(modeLine())}</p></div>
${fab&&!St.ro?`<div class="fab"><button class="btn" data-act="${fab[0]}">+ ${fab[1]}</button></div>`:''}
<nav class="bnav" aria-label="Sections du voyage"><div>${tabs.map(([k,l])=>`<button data-act="tab" data-v="${k}" ${V.tab===k?'aria-current="page"':''}>${TABI[k]}<span>${l}</span></button>`).join('')}</div></nav>`}

/* ---------- Formulaires ---------- */
function sheetHtml(){
 const s=V.sheet;if(!s)return '';const t=curT();
 const wrap=(title,inner)=>`<div class="ov" data-act="close"><form class="sheet" role="dialog" aria-modal="true" aria-labelledby="st" novalidate data-form="sheet"><h2 id="st">${title}</h2>${inner}</form></div>`;
 const err=s.err?`<div class="err" role="alert">${esc(s.err)}</div>`:'';
 const cancel=`<button type="button" class="btn" data-act="close">Annuler</button>`;
 if(s.type==='trip'){const x=s.x;return wrap(s.isNew?'Nouveau voyage':'Réglages du voyage',`
<label class="f">Nom du voyage<input type="text" data-k="name" value="${esc(x.name)}" placeholder="Ex. : Portugal entre amis" maxlength="60"></label>
<label class="f">Destination<input type="text" data-k="dest" value="${esc(x.dest)}" placeholder="Ex. : Lisbonne, Portugal" maxlength="80"></label>
<div class="two"><label class="f">Départ<input type="date" data-k="start" value="${esc(x.start)}"></label><label class="f">Retour<input type="date" data-k="end" value="${esc(x.end)}"></label></div>
<div class="f" style="font-size:14px;font-weight:600">Plusieurs pays?</div>
<div class="sub">Ajoute chaque ville avec ses dates : chaque jour aura sa monnaie, sa météo et ses adresses. Laisse vide si tu restes au même endroit.</div>
${(x.stops||[]).map((p,i)=>`<div class="card stack" style="padding:12px;gap:8px;background:var(--bg)">
<div class="row" style="gap:8px;flex-wrap:nowrap"><input type="text" class="inp" style="flex:1;min-width:0;width:auto" data-sg="${i}" data-sk="title" value="${esc(p.title)}" placeholder="Ville (ex. : Oslo)" aria-label="Ville ${i+1}" maxlength="60"><button type="button" class="btn sm" data-act="delstop" data-v="${i}" aria-label="Retirer ${esc(p.title||'cette ville')}">✕</button></div>
<div class="sub" id="stinfo${i}">${esc(stopInfo(p))}</div>
<div class="two"><label class="f">Du<input type="date" data-sg="${i}" data-sk="start" value="${esc(p.start)}"></label><label class="f">Au<input type="date" data-sg="${i}" data-sk="end" value="${esc(p.end)}"></label></div>
<label class="f">Monnaie<select data-sg="${i}" data-sk="cur" id="stcur${i}">${curOptions(p.cur||x.cur)}</select></label></div>`).join('')}
<button type="button" class="btn sm" data-act="addstop">+ Ajouter une ville</button>
<div class="f" style="font-size:14px;font-weight:600">Qui part?</div>
${x.people.map((p,i)=>`<input type="text" class="inp" data-pp="${i}" value="${esc(p.name)}" placeholder="${i===0?'Ton prénom':'Prénom '+(i+1)}" aria-label="${i===0?'Ton prénom':'Prénom '+(i+1)}" maxlength="40">`).join('')}
<button type="button" class="btn sm" data-act="morep">Ajouter une personne</button>
<div class="two"><label class="f">Ta monnaie<select data-k="home">${curOptions(x.home)}</select></label>
<label class="f">Monnaie sur place<select data-k="cur">${curOptions(x.cur)}</select></label></div>
${x.cur!==x.home?`<div class="card stack" style="padding:14px;gap:10px;background:var(--bg)"><label class="f">Taux : 1 ${esc(x.cur)} = combien de ${esc(x.home)}?<input type="text" inputmode="decimal" data-k="rateTxt" value="${esc(x.rateTxt)}" placeholder="Ex. : 1,50"></label>
${s.rateMsg?`<div class="sub">${esc(s.rateMsg)}</div>`:''}<button type="button" class="btn sm" data-act="getrate">Obtenir le taux du jour</button>
<label class="ck"><input type="checkbox" data-chk="rateAuto" ${x.rateAuto!==false?'checked':''}>Mettre à jour le taux automatiquement chaque jour</label>
<div class="sub">Chaque dépense garde le taux du jour où elle a été ajoutée : les comptes déjà faits ne bougent pas.</div></div>`:''}
<label class="f">Budget total du groupe (${esc(x.home)}, optionnel)<input type="text" inputmode="decimal" data-k="budTxt" value="${esc(x.budTxt)}" placeholder="Ex. : 4000"></label>
${err}<button class="btn pri" type="submit">${s.isNew?'Créer le voyage':'Enregistrer'}</button>
${s.isNew?'':`<button type="button" class="btn" data-act="export">Sauvegarder le voyage (fichier)</button><button type="button" class="btn danger" data-act="leave">Supprimer de mon téléphone</button><div class="sub">Le voyage disparaît seulement de ton téléphone : il reste pour les autres voyageurs.</div>`}${cancel}`)}
 if(s.type==='act'){const x=s.x,ds=days(t);return wrap(s.isNew?'Nouvelle activité':'Modifier l’activité',`
<label class="f">Quoi?<input type="text" data-k="title" value="${esc(x.title)}" placeholder="Ex. : Visite du château" maxlength="80"></label>
<div class="two"><label class="f">Jour<select data-k="day"><option value="__auto" ${x.day==='__auto'?'selected':''}>Sans date (auto)</option><option value="" ${x.day===''?'selected':''}>Garder en idée</option>${ds.map((d,i)=>`<option value="${d}" ${d===x.day?'selected':''}>Jour ${i+1} · ${esc(fmtDay(d))}</option>`).join('')}</select></label>
<label class="f">Heure<input type="time" data-k="time" value="${esc(x.time)}"></label></div>${x.auto&&x._day?`<div class="sub">Placée par l’appli : Jour ${days(t).indexOf(x._day)+1} à ${esc(x._time||'—')}. Elle peut encore bouger pour optimiser tes journées. Choisis un jour précis pour la fixer.</div>`:'<div class="sub">« Sans date » : l’appli choisit le jour et l’heure (quartier, temps libre, fermetures).</div>'}
<label class="f">Lieu ou adresse<input type="text" data-k="place" value="${esc(x.place)}" placeholder="Ex. : Castelo de São Jorge" maxlength="120"></label>
<label class="f">Durée environ<select data-k="dur">${DURS.map(([v,l])=>`<option value="${v}" ${v===actDur(x)?'selected':''}>${l}</option>`).join('')}</select></label>
<div class="f"><span>Fermé le</span><div class="wdays">${[1,2,3,4,5,6,0].map(n=>`<button type="button" class="chip" data-act="cday" data-v="${n}" aria-pressed="${(x.closed||[]).includes(n)}">${WD[n]}</button>`).join('')}</div></div>
<label class="f">Coût prévu par personne (${esc(t.cur)}, optionnel)<input type="text" inputmode="decimal" data-k="costTxt" value="${esc(x.costTxt)}" placeholder="0,00"></label>
<label class="f">Notes<textarea data-k="note" maxlength="500" placeholder="Réservation, heures d’ouverture, conseils…">${esc(x.note)}</textarea></label>
${err}<button class="btn pri" type="submit">${s.isNew?'Ajouter':'Enregistrer'}</button>
${s.isNew?'':`<button type="button" class="btn danger" data-act="delitem">Supprimer l’activité</button>`}${cancel}`)}
 if(s.type==='doc'){const x=s.x;return wrap(s.isNew?'Nouvelle réservation':'Réservation',`
<label class="f">Type<select data-k="kind">${Object.entries(DOCK).map(([k,v])=>`<option value="${k}" ${k===x.kind?'selected':''}>${v[0]}</option>`).join('')}</select></label>
<label class="f">Nom<input type="text" data-k="title" value="${esc(x.title)}" placeholder="Ex. : Vol Montréal – Lisbonne" maxlength="80"></label>
<div class="two"><label class="f">Date<input type="date" data-k="date" value="${esc(x.date)}"></label><label class="f">Heure<input type="time" data-k="time" value="${esc(x.time)}"></label></div>
<label class="f">Numéro de confirmation<input type="text" data-k="ref" value="${esc(x.ref)}" placeholder="Ex. : 4XK7PQ" maxlength="40" autocapitalize="characters"></label>
<label class="f">Adresse (pour la carte et l’itinéraire)<input type="text" data-k="addr" value="${esc(x.addr)}" placeholder="Pour la retrouver sur la carte" maxlength="160"></label>
<label class="f">Notes<textarea data-k="note" maxlength="500">${esc(x.note)}</textarea></label>
${err}<button class="btn pri" type="submit">${s.isNew?'Ajouter':'Enregistrer'}</button>
${s.isNew?'':`<button type="button" class="btn danger" data-act="delitem">Supprimer</button>`}${cancel}`)}
 if(s.type==='exp'){const x=s.x,P=t.people;return wrap(s.isNew?'Nouvelle dépense':'Modifier la dépense',`
<div class="two"><label class="f">Montant<input type="text" inputmode="decimal" class="big" data-k="amtTxt" value="${esc(x.amtTxt)}" placeholder="0,00" autocomplete="off"></label>
<label class="f">Monnaie<select data-k="cur" style="height:60px">${[...new Set([curForDay(t,x.date),...tripCurs(t),t.home,x.cur].filter(Boolean))].map(c=>`<option value="${c}" ${c===x.cur?'selected':''}>${curFlag(c)} ${c}</option>`).join('')}</select></label></div>
${x.cur!==t.home?(expRate(t,x)||fxBusy[x.cur+'>'+t.home])&&!x.rateTxt?`<div class="sub" id="exprate">${esc(expRateTxt(t,x))}</div>`:`<label class="f">Taux : 1 ${esc(x.cur)} = combien de ${esc(t.home)}?<input type="text" inputmode="decimal" data-k="rateTxt" value="${esc(x.rateTxt||'')}" placeholder="Ex. : 0,13"></label>`:''}
<label class="f">Pour quoi?<input type="text" data-k="desc" value="${esc(x.desc)}" placeholder="Ex. : Souper au restaurant" maxlength="80"></label>
<div class="two"><label class="f">Catégorie<select data-k="cat">${CATS.map(c=>`<option value="${c[0]}" ${c[0]===x.cat?'selected':''}>${c[1]}</option>`).join('')}</select></label>
<label class="f">Payé par<select data-k="by">${P.map(p=>`<option value="${esc(p.id)}" ${p.id===x.by?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label></div>
<label class="f">Date<input type="date" data-k="date" value="${esc(x.date)}"></label>
<div class="seg" role="group" aria-label="Façon de partager"><button type="button" data-act="mode" data-v="eq" aria-pressed="${x.mode!=='exact'}">Parts égales</button><button type="button" data-act="mode" data-v="exact" aria-pressed="${x.mode==='exact'}">Montants précis</button></div>
${x.mode==='exact'?P.map(p=>`<div class="split"><span>${esc(p.name)}</span><input type="text" inputmode="decimal" class="inp" data-part="${esc(p.id)}" value="${esc(x.partsTxt[p.id]||'')}" placeholder="0,00" aria-label="Part de ${esc(p.name)}"></div>`).join('')
 :`<fieldset style="border:0;padding:0;margin:0"><legend class="sub" style="margin-bottom:4px">Partagé entre</legend>${P.map(p=>`<label class="ck"><input type="checkbox" data-sp="${esc(p.id)}" ${x.split.includes(p.id)?'checked':''}>${esc(p.name)}</label>`).join('')}</fieldset>`}
<div class="sub" id="left">${leftTxt()}</div>
${err}<button class="btn pri" type="submit">${s.isNew?'Ajouter':'Enregistrer'}</button>
${s.isNew?'':`<button type="button" class="btn danger" data-act="delitem">Supprimer la dépense</button>`}${cancel}`)}
 if(s.type==='pay'){const x=s.x;return wrap('Remboursement',`<div><b>${esc(nm(t,x.by))}</b> a remboursé <b>${esc(nm(t,x.to))}</b> : <span class="amt">${money(x.amount,t.home)}</span></div><div class="sub">${esc(fmtDay(x.date))}</div>
<button type="button" class="btn danger" data-act="delitem">Supprimer ce remboursement</button><button type="button" class="btn" data-act="close">Fermer</button>`)}
 if(s.type==='join')return wrap('Rejoindre un voyage',`<div class="sub">Colle ici le lien d’invitation qu’un ami t’a envoyé${NATIVE?'':', ou le texte de « Sauvegarder mes liens » pour récupérer tous tes voyages d’un coup'}.</div>${err}<label class="f">Lien d’invitation<input type="text" data-k="link" value="${esc(s.x.link)}" placeholder="https://…?join=…" autocomplete="off"></label><button type="button" class="btn" data-act="pastejoin">Coller le lien copié</button><button class="btn pri">Rejoindre</button>${cancel}`);
 if(s.type==='invite')return wrap('Inviter les voyageurs',`<div class="sub">${s.copied?'Lien copié! ':''}Envoie ce lien dans la conversation du groupe. Chaque personne l’ouvre, choisit son prénom et le voyage reste dans son Escale, comme si elle l’avait créé. Toute personne qui a le lien peut modifier le voyage.</div><div class="linkbox">${esc(s.link)}</div><button type="button" class="btn pri" data-act="copylink">Copier le lien</button><button type="button" class="btn" data-act="close">Fermer</button>`);
 if(s.type==='me')return wrap('Ton prénom',`<label class="f">Prénom<input type="text" id="mename" maxlength="40"></label>${err}<button class="btn pri" type="submit">Rejoindre le voyage</button>${cancel}`);
 if(s.type==='leave')return wrap('Supprimer de ton téléphone?',`<div class="sub">Le voyage reste intact pour les autres. Tu pourras le retrouver avec le lien d’invitation${NATIVE?'':' (garde-le avec « Sauvegarder mes liens »)'}.</div><button type="button" class="btn pri" data-act="leaveok">Supprimer de mon téléphone</button>${cancel}`);
 if(s.type==='lost')return lostHtml(t);
 if(s.type==='help')return wrap(HELP[s.k][0],helpHtml(s.k));
 if(s.type==='install')return wrap('Installer Escale sur ton iPhone',installHtml());
 if(s.type==='phr')return wrap('Phrases utiles',phrHtml(t,s.l));
 if(s.type==='book')return `<div class="lost" role="dialog" aria-modal="true" aria-label="Livret souvenir"><div class="lostin" style="max-width:780px"><div class="row" style="justify-content:space-between"><h2>Livret souvenir</h2><button type="button" class="btn" data-act="close">Fermer</button></div>
<div class="sub">Voici l’aperçu. Touche « Enregistrer en PDF », ${NATIVE?'le livret est rangé dans tes <b>Téléchargements</b> et tu peux le partager.':'puis dans Chrome choisis <b>Enregistrer au format PDF</b> comme imprimante et touche le bouton PDF.'}</div>
${bkPanel(t)}<button type="button" class="btn pri" data-act="bookprint">Enregistrer en PDF</button>${bookHtml(t)}<button type="button" class="btn pri" data-act="bookprint">Enregistrer en PDF</button></div></div>`;
 if(s.type==='org')return orgHtml(t,s,wrap,cancel);
 if(s.type==='photo'){const P=photoMap(t),v=items(t,'vlog').find(x=>x.id===s.vid),ph=v?(v.photos||[]).map(id=>P[id]).filter(Boolean):[];if(!ph.length)return '';const k=Math.max(0,Math.min(s.k,ph.length-1));s.k=k;
  return `<div class="ov viewer" data-act="close"><div class="vwin" role="dialog" aria-modal="true" aria-label="Photo ${k+1} sur ${ph.length}"><img src="${photoURL(ph[k])}" alt="${esc(v.title)}"><div class="vnav"><button type="button" class="btn sm" data-act="phprev" ${k<=0?'disabled':''}>Précédente</button><span>${k+1} / ${ph.length}</span><button type="button" class="btn sm" data-act="phnext" ${k>=ph.length-1?'disabled':''}>Suivante</button></div><button type="button" class="btn sm" data-act="close">Fermer</button></div></div>`}
 if(s.type==='vlog'){const x=s.x,ds=days(t),P=photoMap(t),all=[...x.photos.map(id=>({id,src:photoURL(P[id])})),...x.newPhotos.map(p=>({id:p.id,src:photoURL(p)}))];
  return wrap(s.isNew?'Nouveau souvenir':'Modifier le souvenir',`
<label class="f">Titre<input type="text" data-k="title" value="${esc(x.title)}" placeholder="Ex. : Coucher de soleil à Belém" maxlength="80"></label>
<div class="two"><label class="f">Jour<select data-k="day">${ds.map((d,i)=>`<option value="${d}" ${d===x.day?'selected':''}>Jour ${i+1} · ${esc(fmtDay(d))}</option>`).join('')}</select></label>
<label class="f">Lieu (optionnel)<input type="text" data-k="place" value="${esc(x.place)}" maxlength="80"></label></div>
<div class="f" style="font-size:14px;font-weight:600">Note<span class="starpick" role="group" aria-label="Note sur 5">${[1,2,3,4,5].map(n=>`<button type="button" data-act="star" data-v="${n}" aria-label="${n} étoile${n>1?'s':''}" aria-pressed="${x.rating>=n}">${STAR}</button>`).join('')}</span></div>
<label class="f">Description<textarea data-k="desc" maxlength="2000" placeholder="Raconte ce moment…">${esc(x.desc)}</textarea></label>
<div class="f" style="font-size:14px;font-weight:600">Photos (${all.length}/10)</div>
<div class="pgrid">${all.map(p=>`<div class="pth"><img src="${p.src}" alt=""><button type="button" data-act="rmphoto" data-id="${esc(p.id)}" aria-label="Retirer cette photo">×</button></div>`).join('')}
${all.length<10?`<label class="padd${s.busy?' busy':''}"><input type="file" accept="image/*" multiple data-file="vlog" hidden ${s.busy?'disabled':''}><b>${s.busy?'…':'+'}</b><span>${s.busy?'Préparation':'Ajouter'}</span></label>`:''}</div>
${err}<button class="btn pri" type="submit" ${s.busy?'disabled':''}>${s.isNew?'Publier le souvenir':'Enregistrer'}</button>
${s.isNew?'':`<button type="button" class="btn danger" data-act="delvlog">Supprimer le souvenir</button>`}${cancel}`)}
 if(s.type==='login')return wrap(s.why==='newtrip'?'Connecte-toi pour créer ton voyage':s.why==='join'?'Connecte-toi pour rejoindre le voyage':'Garde tes voyages',`<div class="sub">${s.why==='newtrip'?'Ton voyage sera lié à ton compte Google : tu le retrouveras sur n’importe quel téléphone. Tes amis se connecteront aussi avec Google pour le rejoindre.':s.why==='join'?'Pour rejoindre le voyage de tes amis, connecte-toi avec ton compte Google. Tu retrouveras ce voyage sur n’importe quel téléphone.':'Connecte-toi avec Google : la liste de tes voyages sera gardée dans ton compte, et tu la retrouveras sur n’importe quel téléphone.'}</div>${err}<button type="button" class="btn pri" data-act="glogin"${s.busy?' disabled':''}>${s.busy?'Connexion…':'Continuer avec Google'}</button>${cancel}`);
 if(s.type==='links')return wrap('Mes liens',`<div class="sub">Copie ce texte (appui long) et garde-le dans tes notes ou envoie-le-toi.</div><textarea rows="10" readonly style="font-size:14px">${esc(s.text)}</textarea>${cancel}`);
 if(s.type==='copy')return wrap('Bilan à envoyer',`<div class="sub">${s.copied?'Copié! Colle-le dans la conversation du groupe.':'Sélectionne le texte et copie-le.'}</div><textarea class="copy" readonly>${esc(s.text)}</textarea><button type="button" class="btn" data-act="close">Fermer</button>`);
 return ''}
function expRate(t,x){if(x.rate&&x.cur===x.origCur)return x.rate;if(x.cur===t.home)return 1;if(x.cur===t.cur&&t.rate)return t.rate;
 const m=parseRate(x.rateTxt||'');if(!isNaN(m))return m;const k=x.cur+'>'+t.home;return FX[k]&&FX[k].r?FX[k].r:null}
const expRateTxt=(t,x)=>{const r=expRate(t,x);return r?'1 '+x.cur+' = '+fmtRate(r)+' '+t.home:fxBusy[x.cur+'>'+t.home]?'Recherche du taux…':''};
function leftTxt(){const s=V.sheet;if(!s||s.type!=='exp')return '';const x=s.x,c=parseAmt(x.amtTxt),t=curT();
 if(x.mode==='exact'){const sum=Object.values(x.partsTxt).reduce((a,v)=>a+(parseAmt(v)||0),0);if(!(c>0))return 'Entre d’abord le montant.';const r=c-sum;return r===0?'Les parts correspondent au montant.':r>0?'Il reste '+money(r,x.cur)+' à répartir.':'Les parts dépassent le montant de '+money(-r,x.cur)+'.'}
 const n=x.split.length;if(!(c>0)||!n)return '';let txt=money(Math.floor(c/n),x.cur)+' par personne';if(x.cur!==t.home){const r=expRate(t,x);if(r)txt+=' (≈ '+money(Math.floor(toHome(t,c,x.cur,r)/n),t.home)+')'}return txt}

/* ---------- Rendu ---------- */
function render(){if(DRAG.on){DRAG.later=true;return}refreshSplash();const r=route(),t=curT(),cf=document.activeElement&&document.activeElement.id==='conv';
 const ROOT=document.documentElement;$('#app').innerHTML=r&&t?trip(t):r&&St.loaded&&(St.missing[r]||St.mode==='local')?`<div class="wrap"><div class="card empty stack" style="align-items:center"><div>Ce voyage n’existe plus.</div><a class="btn" href="#">Retour</a></div></div>`:home();
 if(r&&t)ROOT.dataset.tab=V.tab;else delete ROOT.dataset.tab;
 // Animations d'entrée seulement quand on change d'écran (pas à chaque mise à jour des données).
 {const k=(r||'home')+'|'+(t?V.tab||'':''),A=$('#app');if(k!==V.animKey){V.animKey=k;A.classList.add('anim');clearTimeout(V.animT);V.animT=setTimeout(()=>A.classList.remove('anim'),1200)}}
 if(cf){const i=$('#conv');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}} if(!V.sheet)$('#sheet').innerHTML='';paintToast();if(t&&V.tab==='map'&&St.items[t.id]){mountMap(t);const dc=document.querySelector('.daychips'),c=dc&&dc.querySelector('[aria-pressed=true]');if(c)dc.scrollLeft=c.offsetLeft-dc.clientWidth/2+c.clientWidth/2}}
function paintSheet(){if(!V.sheet||V.sheet.type!=='lost')stopLost();else setTimeout(paintDir,0);const had=document.activeElement&&document.activeElement.closest('.sheet');$('#sheet').innerHTML=sheetHtml();if(V.sheet&&!had){const f=$('#sheet input:not([type=checkbox]),#sheet .btn');if(f)f.focus(V.sheet.type==='help'?{preventScroll:true}:undefined)}}
let tt;function toast(msg,undo){V.toast={msg,undo};paintToast();clearTimeout(tt);tt=setTimeout(()=>{V.toast=null;paintToast()},String(msg).length>80?15000:6000)}
function paintToast(){$('#toast').innerHTML=V.toast?`<div class="toast"><span>${esc(V.toast.msg)}</span>${V.toast.undo?'<button data-act="undo">Annuler</button>':''}</div>`:''}
const fmtIn=c=>(c/100).toFixed(2).replace('.',',');

/* ---------- Ouvrir les formulaires ---------- */
function openTrip(t){const d=today();
 V.sheet={type:'trip',isNew:!t,x:t?{...t,people:t.people.map(p=>({...p})),rateTxt:String(t.rate||'').replace('.',','),budTxt:t.budget?fmtIn(t.budget):'',stops:stopsOf(t).map(p=>({...p}))}
  :{id:secretId(),name:'',dest:'',start:addDays(d,30),end:addDays(d,37),people:[{id:uid(),name:''},{id:uid(),name:''}],home:'CAD',cur:'CAD',rateTxt:'',budTxt:'',rateAuto:true,created:Date.now(),stops:[]}};paintSheet()}
function openAct(a,day){const t=curT();V.sheet={type:'act',isNew:!a,x:a?{...a,costTxt:a.cost?fmtIn(a.cost):'',...(a.auto?{day:'__auto',_day:a.day,_time:a.time,time:''}:{})}:{id:uid(),type:'act',title:'',day:day||'__auto',time:'',place:'',note:'',costTxt:'',done:false,t:Date.now()}};paintSheet()}
function openDoc(x){V.sheet={type:'doc',isNew:!x,x:x?{...x}:{id:uid(),type:'doc',kind:'vol',title:'',date:'',time:'',ref:'',addr:'',note:'',t:Date.now()}};paintSheet()}
function openExp(e){const t=curT();
 if(e&&e.type==='pay'){V.sheet={type:'pay',x:e};return paintSheet()}
 V.sheet={type:'exp',isNew:!e,x:e?{...e,origCur:e.cur,amtTxt:fmtIn(e.amount),split:(e.split||t.people.map(p=>p.id)).slice(),partsTxt:Object.fromEntries(Object.entries(e.parts||{}).map(([k,v])=>[k,fmtIn(v)]))}
  :{id:uid(),type:'exp',amtTxt:'',cur:curForDay(t,today()),desc:'',cat:'food',by:ME[t.id]||t.people[0].id,date:(today()>=t.start&&today()<=t.end)?today():today(),mode:'eq',split:t.people.map(p=>p.id),partsTxt:{},t:Date.now()}};paintSheet();
 tripCurs(t).forEach(c=>rateFor(t,c,r=>{const S=V.sheet,x=S&&S.type==='exp'&&S.x;if(!x)return;if(!r&&x.cur===c)return paintSheet();const el=$('#exprate');if(el)el.textContent=expRateTxt(t,x);const l=$('#left');if(l)l.textContent=leftTxt()}))}

const stopInfo=p=>p.look?'Recherche du pays…':p.cc?ccFlag(p.cc)+' '+ccName(p.cc):p.title&&p.miss?'Pays introuvable : choisis la monnaie à la main.':'';
// Trouve le pays (et la monnaie) d'une ville, sans redessiner le formulaire.
async function lookStop(p){const q=(p.title||'').trim(),i=V.sheet&&V.sheet.x.stops?V.sheet.x.stops.indexOf(p):-1;p.cc='';p.lat=null;p.lng=null;p.miss=0;p.look=q?1:0;
 const info=()=>{const k=V.sheet&&V.sheet.x.stops?V.sheet.x.stops.indexOf(p):-1,el=$('#stinfo'+k);if(el)el.textContent=stopInfo(p);const c=$('#stcur'+k);if(c&&p.cur)c.value=p.cur};
 info();if(!q)return;const g=await photon(q);if((p.title||'').trim()!==q)return;p.look=0;
 if(g&&g.cc){p.cc=g.cc;p.lat=g.lat;p.lng=g.lng;if(!p.curPicked&&CC_CUR[g.cc])p.cur=CC_CUR[g.cc]}else p.miss=1;info()}
// Après l'enregistrement : compléter une étape dont le pays n'a pas encore été trouvé.
async function fixStop(tid,it){const g=await photon(it.title);if(!g||!g.cc)return;const cur=(St.items[tid]||[]).find(i=>i.id===it.id);if(!cur||cur.title!==it.title)return;
 Save.item(tid,{...cur,cc:g.cc,lat:g.lat,lng:g.lng})}

/* ---------- Enregistrer ---------- */
function submitSheet(){const s=V.sheet,t=curT(),x=s.x,bad=m=>{s.err=m;paintSheet()};
 if(s.type==='links')return;
 if(s.type==='org')return applyOrg(t,x);
 if(s.type==='join'){const ids=[...new Set([...String(x.link||'').matchAll(/join[-=]([a-z0-9]{16,})/gi)].map(m=>m[1]))];if(!ids.length){const one=joinId(x.link);if(one)ids.push(one)}
  if(!ids.length)return bad('Ce texte ne contient pas de lien d’invitation Escale. Copie le lien complet.');V.sheet=null;paintSheet();if(gateJoin(ids))return;
  if(ids.length===1){joinTrip(ids[0]);location.hash='t-'+ids[0];return}
  ids.forEach(id=>{addMine(id);if(St.mode==='fb')watch(id)});location.hash='';render();toast(ids.length+' voyages ajoutés à ta liste.');return}
 if(s.type==='vlog'){if(s.busy)return;if(!x.title.trim())return bad('Donne un titre au souvenir.');
  const ids=x.photos.filter(id=>!x.removed.includes(id));
  x.newPhotos.forEach((p,i)=>{Save.item(t.id,{id:p.id,type:'doc',kind:'photo',data:p.data,w:p.w,h:p.h,vlog:x.id,t:Date.now()+i});ids.push(p.id)});
  x.removed.forEach(id=>Save.del(t.id,id));
  const it={id:x.id,type:'doc',kind:'vlog',title:x.title.trim(),day:x.day||'',place:(x.place||'').trim(),desc:(x.desc||'').trim().slice(0,2000),rating:x.rating||0,videos:x.videos.slice(0,5),photos:ids,by:x.by||ME[t.id]||t.people[0].id,t:x.t||Date.now()};
  const isNew=s.isNew;V.sheet=null;paintSheet();Save.item(t.id,it);if(V.tab!=='vlog'){V.tab='vlog';render()}toast(isNew?'Souvenir publié.':'Souvenir modifié.');return}
 if(s.type==='me'){const n=($('#mename').value||'').trim();if(!n)return bad('Écris ton prénom.');if(t.people.some(p=>p.name.toLowerCase()===n.toLowerCase()))return bad('Ce prénom est déjà dans le voyage : choisis-le dans la liste.');
  const p={id:uid(),name:n};ME[t.id]=p.id;saveMe();V.sheet=null;paintSheet();Save.trip({...t,people:[...t.people,p]});toast('Bienvenue dans le voyage, '+n+'!');return}
 if(s.type==='trip'){
  if(!x.name.trim())return bad('Donne un nom au voyage.');
  if(!x.dest.trim())return bad('Indique la destination.');
  if(!x.start||!x.end)return bad('Choisis les dates de départ et de retour.');
  if(x.end<x.start)return bad('Le retour doit être après le départ.');
  if(diffDays(x.start,x.end)>89)return bad('Un voyage peut durer 90 jours au maximum.');
  const people=x.people.map(p=>({id:p.id,name:p.name.trim()})).filter(p=>p.name);
  if(!people.length)return bad('Écris au moins ton prénom.');
  if(new Set(people.map(p=>p.name.toLowerCase())).size!==people.length)return bad('Deux personnes ont le même prénom : ajoute une initiale.');
  let rate=1;if(x.cur!==x.home){rate=parseRate(x.rateTxt);if(isNaN(rate))return bad('Entre le taux de change (ex. : 1,50).')}
  let budget=0;if(x.budTxt.trim()){budget=parseAmt(x.budTxt);if(!(budget>0))return bad('Le budget doit être un montant valide.')}
  const stops=[];for(const p of x.stops||[]){const c=(p.title||'').trim();if(!c)continue;
   if(!p.start||!p.end)return bad('Choisis les dates à '+c+'.');if(p.end<p.start)return bad('À '+c+', la date de fin doit être après le début.');
   if(p.start<x.start||p.end>x.end)return bad('Les dates à '+c+' doivent être pendant le voyage.');
   const it={id:p.id,type:'doc',kind:'stop',title:c,cc:p.cc||'',cur:p.cur||x.cur,start:p.start,end:p.end,t:p.t||Date.now()};if(typeof p.lat==='number'){it.lat=p.lat;it.lng=p.lng}stops.push(it)}
  if(stops.length>20)return bad('Un voyage peut avoir 20 villes au maximum.');
  if(!s.isNew&&t){const used=new Set();(St.items[t.id]||[]).forEach(i=>{if(i.by)used.add(i.by);if(i.to)used.add(i.to);(i.split||[]).forEach(p=>used.add(p));Object.keys(i.parts||{}).forEach(p=>used.add(p))});
   const gone=t.people.filter(p=>!people.some(q=>q.id===p.id)&&used.has(p.id));if(gone.length)return bad(gone[0].name+' a des dépenses : on ne peut pas le retirer du voyage.')}
  const trip={id:x.id,name:x.name.trim(),dest:x.dest.trim(),start:x.start,end:x.end,people,home:x.home,cur:x.cur,rate,rateAuto:x.rateAuto!==false,rateDate:x.rateDate||today(),budget,created:x.created||Date.now()};if(x.geo&&x.geo===trip.dest){trip.geo=x.geo;trip.lat=x.lat;trip.lng=x.lng}
  if(s.isNew)ME[trip.id]=people[0].id,saveMe();
  V.sheet=null;paintSheet();Save.trip(trip);locateTrip(trip);
  {const old=s.isNew||!t?[]:items(t,'stop'),same=(a,b)=>JSON.stringify(a)===JSON.stringify(clean(b));
   stops.forEach(it=>{const o=old.find(z=>z.id===it.id);if(o&&same({...it,id:o.id},o))return;Save.item(trip.id,it);if(!it.cc)fixStop(trip.id,it)});
   old.filter(o=>!stops.some(it=>it.id===o.id)).forEach(o=>Save.del(trip.id,o.id))}if(s.isNew){V.tab=null;location.hash='t-'+trip.id;setTimeout(()=>{V.sheet={type:'invite',link:inviteLink(trip)};paintSheet()},350)}else toast('Voyage mis à jour.');return}
 if(s.type==='act'){
  if(!x.title.trim())return bad('Écris le nom de l’activité.');
  let cost=0;if(x.costTxt.trim()){cost=parseAmt(x.costTxt);if(isNaN(cost)||cost<0)return bad('Le coût doit être un montant valide.')}
  const isAuto=x.day==='__auto',it={id:x.id,type:'act',title:x.title.trim(),day:isAuto?(x._day||''):(x.day||''),time:isAuto?(x._time||''):(x.time||''),place:x.place.trim(),note:x.note.trim(),cost,cur:t.cur,done:!!x.done,t:x.t||Date.now(),dur:+x.dur||2};if((x.closed||[]).length)it.closed=x.closed.slice().sort();if(isAuto)it.auto=true;
  if(x.geo&&x.geo===geoQuery(t,it)){it.geo=x.geo;it.lat=x.lat;it.lng=x.lng}V.sheet=null;paintSheet();Save.item(t.id,it);const needGeo=it.place&&it.geo!==geoQuery(t,it);
  if(isAuto){toast('Placement de « '+it.title+' »…');(needGeo?locate(t,it):Promise.resolve(it)).then(n=>setTimeout(()=>autoPlace(curT()||t,n||it),250))}
  else{if(needGeo)locate(t,it);toast(s.isNew?'Activité ajoutée.':'Activité modifiée.')}return}
 if(s.type==='doc'){
  if(!x.title.trim())return bad('Donne un nom à la réservation.');
  const it={id:x.id,type:'doc',kind:x.kind,title:x.title.trim(),date:x.date||'',time:x.time||'',ref:x.ref.trim(),addr:x.addr.trim(),note:x.note.trim(),t:x.t||Date.now()};
  if(x.geo&&x.geo===geoQuery(t,it)){it.geo=x.geo;it.lat=x.lat;it.lng=x.lng}V.sheet=null;paintSheet();Save.item(t.id,it);if(it.addr&&it.geo!==geoQuery(t,it))locate(t,it);toast(s.isNew?'Réservation ajoutée.':'Réservation modifiée.');return}
 if(s.type==='exp'){
  const c=parseAmt(x.amtTxt);if(!(c>0))return bad('Entre un montant plus grand que 0.');if(c>=1e10)return bad('Ce montant est trop élevé.');
  if(!x.desc.trim())return bad('Écris à quoi correspond la dépense.');
  const it={id:x.id,type:'exp',amount:c,cur:x.cur,desc:x.desc.trim(),cat:x.cat,by:x.by,date:x.date||today(),mode:x.mode,t:x.t||Date.now()};if(x.cur!==t.home){const r=expRate(t,x);if(!r)return bad('Entre le taux de change pour '+x.cur+' (1 '+x.cur+' = combien de '+t.home+'?).');it.rate=r}
  if(x.mode==='exact'){const parts={};let sum=0;for(const p of t.people){const v=parseAmt(x.partsTxt[p.id]||'0');if(isNaN(v)||v<0)return bad('Une des parts n’est pas un montant valide.');if(v>0){parts[p.id]=v;sum+=v}}
   if(sum!==c)return bad('La somme des parts ('+money(sum,x.cur)+') doit égaler le montant ('+money(c,x.cur)+').');it.parts=parts}
  else{if(!x.split.length)return bad('Choisis au moins une personne.');it.split=x.split.slice()}
  V.sheet=null;paintSheet();Save.item(t.id,it);toast(s.isNew?'Dépense ajoutée.':'Dépense modifiée.')}}

/* ---------- Événements ---------- */
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target.dataset.form;
 if(f==='sheet')return submitSheet();
 if(f==='todo'){const t=curT(),inp=$('#todo'),v=(inp.value||'').trim();if(!v)return;Save.item(t.id,{id:uid(),type:'todo',text:v,done:false,t:Date.now()});setTimeout(()=>{const i=$('#todo');if(i)i.focus()},0)}});
document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('bcust')&&V.sheet)V.sheet.open=e.target.open},true);
document.addEventListener('input',e=>{if(e.target.dataset.bk&&e.target.type!=='checkbox')return bkInput(e.target);if(e.target.id==='conv'){CV.amt=e.target.value;const t=curT(),o=t&&convOut(t),c=$('#cout');if(o&&c)c.textContent=o.txt;return}
 const s=V.sheet,el=e.target;if(!s||!el.closest('.sheet'))return;const x=s.x;
 if(el.dataset.k&&el.tagName!=='SELECT')x[el.dataset.k]=el.value;
 else if(el.dataset.pp)x.people[+el.dataset.pp].name=el.value;
 else if(el.dataset.sg!==undefined&&el.tagName!=='SELECT')x.stops[+el.dataset.sg][el.dataset.sk]=el.value;
 else if(el.dataset.part)x.partsTxt[el.dataset.part]=el.value;
 const l=$('#left');if(l)l.textContent=leftTxt()});
document.addEventListener('change',e=>{if(e.target.dataset.bk==='page')return bkInput(e.target);if(e.target.dataset.phr&&V.sheet&&V.sheet.type==='phr'){V.sheet={type:'phr',l:e.target.value};paintSheet();return}
 if(e.target.dataset.file==='import'){const f=e.target.files&&e.target.files[0];e.target.value='';if(f)importTrip(f);return}
 if(e.target.dataset.cv){const t=curT();convPair(t);CV[e.target.dataset.cv]=e.target.value;lsSet('escale-conv-'+t.id,[CV.from,CV.to]);render();return}
 const s=V.sheet,el=e.target;if(!s||!el.closest('.sheet'))return;
 if(s.type==='org'){if(el.dataset.org!==undefined)s.x.asg[el.dataset.org]=el.value;else if(el.dataset.chk){s.x.all=el.checked;orgRun(curT(),s.x)}const sc=$('#sheet .sheet')?.scrollTop;paintSheet();const sh=$('#sheet .sheet');if(sh&&sc)sh.scrollTop=sc;return}
 if(el.dataset.file==='vlog'){if(el.files&&el.files.length)addPhotos(el.files);el.value='';return}const x=s.x;
 if(el.dataset.chk){x[el.dataset.chk]=el.checked}
 else if(el.dataset.k){x[el.dataset.k]=el.value;if(s.type==='trip'&&(el.dataset.k==='cur'||el.dataset.k==='home')){s.rateMsg='';paintSheet();sheetRate()}}
 else if(el.dataset.sg!==undefined){const p=x.stops[+el.dataset.sg];p[el.dataset.sk]=el.value;if(el.dataset.sk==='cur')p.curPicked=1;if(el.dataset.sk==='title')lookStop(p)}
 else if(el.dataset.sp)x.split=el.checked?[...new Set([...x.split,el.dataset.sp])]:x.split.filter(i=>i!==el.dataset.sp);
 if(s.type==='exp'&&el.dataset.k==='cur'){x.curPicked=1;x.rateTxt='';paintSheet()}
 if(s.type==='exp'&&el.dataset.k==='date'&&s.isNew&&!x.curPicked){const c=curForDay(curT(),x.date);if(c!==x.cur){x.cur=c;x.rateTxt='';paintSheet()}}
 const l=$('#left');if(l)l.textContent=leftTxt()});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b)return;
 if(b.classList.contains('ov')&&e.target!==b)return;
 const a=b.dataset.act,t=curT(),id=b.dataset.id,find=()=>(St.items[t.id]||[]).find(i=>i.id===id);
 if(a==='newtrip'){if(NATIVE&&St.mode==='fb'&&!isGoogle()){V.sheet={type:'login',why:'newtrip'};paintSheet()}else openTrip(null)}
 else if(a==='gloginopen'){V.sheet={type:'login',why:''};paintSheet()}
 else if(a==='glogin'){if(!V.sheet||!V.sheet.busy)googleSignIn()}
 else if(a==='glogout')googleSignOut();
 else if(a==='acctlater'){lsSet('escale-acct-plustard',Date.now()+14*864e5);render()}
 else if(a==='settings')openTrip(t);
 else if(a==='addstop'){const x=V.sheet.x,L=x.stops,last=L[L.length-1],st=last&&last.end&&last.end<x.end?last.end:x.start;L.push({id:uid(),title:'',start:st,end:x.end,cur:x.cur,cc:'',t:Date.now()});paintSheet();const l=document.querySelectorAll('#sheet [data-sk=title]');l[l.length-1].focus()}
 else if(a==='delstop'){V.sheet.x.stops.splice(+b.dataset.v,1);paintSheet()}
 else if(a==='morep'){V.sheet.x.people.push({id:uid(),name:''});paintSheet();const l=document.querySelectorAll('#sheet [data-pp]');l[l.length-1].focus()}
 else if(a==='close'){V.sheet=null;paintSheet()}
 else if(a==='tab'){V.tab=b.dataset.v;render()}
 else if(a==='sub'){V.sub=b.dataset.v;render()}
 else if(a==='iam'){ME[t.id]=id;saveMe();render();toast('C’est noté, '+nm(t,id)+'!')}
 else if(a==='newact')openAct(null,b.dataset.day);
 else if(a==='editact')openAct(find());
 else if(a==='newdoc')openDoc(null);
 else if(a==='editdoc')openDoc(find());
 else if(a==='newexp')openExp(null);
 else if(a==='editexp')openExp(find());
 else if(a==='mode'){V.sheet.x.mode=b.dataset.v;paintSheet()}
 else if(a==='tdone'){const it=find();if(it){V.pop=it.done?null:it.id;clearTimeout(V.popT);V.popT=setTimeout(()=>{V.pop=null},700);Save.item(t.id,{...it,done:!it.done})}}
 else if(a==='deltodo'){const it=find();if(it){Save.del(t.id,id);toast('Tâche retirée.',()=>Save.item(t.id,JSON.parse(JSON.stringify(it))))}}
 else if(a==='basics'){['Passeport valide au moins 6 mois après le retour','Assurance voyage','Prévenir la banque du voyage','Adaptateur de prise électrique','Copies des documents importants','Chargeurs et batterie externe','Médicaments','Un peu d’argent local'].forEach((x,i)=>Save.item(t.id,{id:uid(),type:'todo',text:x,done:false,t:Date.now()+i}))}
 else if(a==='delitem'){const x=V.sheet.x,full=(St.items[t.id]||[]).find(i=>i.id===x.id);V.sheet=null;paintSheet();Save.del(t.id,x.id);if(full){const c=JSON.parse(JSON.stringify(full));toast('Supprimé.',()=>Save.item(t.id,c))}}
 else if(a==='paid'){const it={id:uid(),type:'pay',by:b.dataset.f,to:b.dataset.t,amount:+b.dataset.c,date:today(),t:Date.now()};Save.item(t.id,it);toast('Remboursement noté.',()=>Save.del(t.id,it.id))}
 
 else if(a==='invite'&&t&&t.id==='demo'){toast('Dans l’exemple, l’invitation est désactivée. Crée ton vrai voyage pour inviter tes amis.')}
 else if(a==='invite'){const link=inviteLink(t);if(navigator.share){try{await navigator.share({title:'Escale – '+t.name,text:'Rejoins notre voyage « '+t.name+' » sur Escale :',url:link});return}catch(err){if(err&&err.name==='AbortError')return}}
  let ok=false;try{await navigator.clipboard.writeText(link);ok=true}catch(err){}V.sheet={type:'invite',link,copied:ok};paintSheet()}
 else if(a==='copylink'){let ok=false;try{await navigator.clipboard.writeText(V.sheet.link);ok=true}catch(err){}V.sheet.copied=ok;paintSheet();if(!ok)toast('Copie impossible : sélectionne le lien à la main.')}
 else if(a==='getrate')sheetRate();
 else if(a==='newvlog')openVlog(null);
 else if(a==='editvlog')openVlog(find());
 else if(a==='star'){const n=+b.dataset.v;V.sheet.x.rating=V.sheet.x.rating===n?0:n;paintSheet()}
 else if(a==='rmphoto'){const x=V.sheet.x;if(x.photos.includes(id)){if(!x.removed.includes(id))x.removed.push(id);x.photos=x.photos.filter(p=>p!==id)}else x.newPhotos=x.newPhotos.filter(p=>p.id!==id);paintSheet()}
 else if(a==='viewphoto'){V.sheet={type:'photo',vid:id,k:+b.dataset.v};paintSheet()}
 else if(a==='phprev'){V.sheet.k--;paintSheet()}
 else if(a==='phnext'){V.sheet.k++;paintSheet()}
 else if(a==='delvlog'){const vid=V.sheet.x.id,full=(St.items[t.id]||[]).find(i=>i.id===vid);V.sheet=null;paintSheet();if(!full)return;
  const ph=(full.photos||[]).map(pid=>(St.items[t.id]||[]).find(i=>i.id===pid)).filter(Boolean),copies=[full,...ph].map(o=>JSON.parse(JSON.stringify(o)));
  ph.forEach(p=>Save.del(t.id,p.id));Save.del(t.id,vid);toast('Souvenir supprimé.',()=>copies.slice(1).concat(copies[0]).forEach(c=>Save.item(t.id,c)))}
 else if(a==='lost')openLost();
 else if(a==='install'){if(INST){const e=INST;e.prompt();e.userChoice.then(()=>{INST=null;render()}).catch(()=>{})}else{V.sheet={type:'install'};paintSheet()}}
 else if(a==='instlater'){try{localStorage.setItem('escale-inst-later',Date.now()+30*864e5)}catch(e){}render()}
 else if(a==='help'){V.sheet={type:'help',k:b.dataset.v};paintSheet()}
 else if(a==='phr'){V.sheet={type:'phr',l:b.dataset.v};paintSheet()}
 else if(a==='savelinks')saveLinks();
 else if(a==='book')openBook();
 else if(a==='bktheme'||a==='bkcover'){const o=bkGet(t);o[a==='bktheme'?'theme':'cover']=b.dataset.v;bkSet(t,o);bkRefresh()}
 else if(a==='bkdone'){V.sheet.open=false;const d=document.querySelector('.bcust');if(d)d.open=false;const bx=document.querySelector('.lost .book');if(bx)bx.scrollIntoView({behavior:'smooth',block:'start'});toast('Livret mis à jour.')}
 else if(a==='bkreset'){lsSet('escale-book-'+t.id,{});V.sheet.open=true;paintSheet();toast('Livret remis comme au début.')}
 else if(a==='bookprint')printBook(t);
 else if(a==='export')exportTrip(t);
 else if(a==='org')openOrg(t);
 else if(a==='orgagain'){V.sheet.x.seed++;orgRun(t,V.sheet.x);paintSheet();toast('Nouvelle répartition proposée.')}
 else if(a==='cday'){const x=V.sheet.x,n=+b.dataset.v;x.closed=(x.closed||[]).includes(n)?x.closed.filter(v=>v!==n):[...(x.closed||[]),n];b.setAttribute('aria-pressed',x.closed.includes(n))}
 else if(a==='joinform'){V.sheet={type:'join',x:{link:''}};paintSheet()}
 else if(a==='pastejoin'){try{V.sheet.x.link=await navigator.clipboard.readText()}catch(err){V.sheet.err='Impossible de lire le presse-papiers : colle le lien à la main (appui long dans la case).'}paintSheet()}
 else if(a==='cquick'){CV.amt=b.dataset.v;render();const i=$('#conv');if(i)i.focus()}
 else if(a==='cswap'){convPair(t);[CV.from,CV.to]=[CV.to,CV.from];lsSet('escale-conv-'+t.id,[CV.from,CV.to]);render()}
 else if(a==='lostadd'){openDoc(null);V.sheet.x.kind='hotel';paintSheet()}
 else if(a==='lostcopy'){const h=lostHotel(t);const txt=[h.title,h.addr,t.dest].filter(Boolean).join('\n');let ok=false;try{await navigator.clipboard.writeText(txt);ok=true}catch(err){}toast(ok?'Adresse copiée.':'Copie impossible.')}
 else if(a==='mapday'){V.mapDay=b.dataset.v;render()}
 else if(a==='mode2'){MODE=b.dataset.v;lsSet('escale-mode',MODE);render()}
 else if(a==='back'){BACK=!BACK;lsSet('escale-retour',BACK);render()}
 else if(a==='gomap'){V.tab='map';V.mapDay=b.dataset.v||null;render();scrollTo(0,0)}
 else if(a==='gobal'){V.tab='money';V.sub='bal';render();scrollTo(0,0)}
 else if(a==='newme'){V.sheet={type:'me'};paintSheet()}
 else if(a==='leave'){V.sheet={type:'leave'};paintSheet()}
 else if(a==='leaveok'){const tid=t.id;V.sheet=null;paintSheet();forget(tid);location.hash='';render()}
 else if(a==='forget'){forget(id);render()}
 else if(a==='geoall'){const l=[...items(t,'act').filter(x=>x.place),...items(t,'doc').filter(x=>x.addr)].filter(x=>x.geo!==geoQuery(t,x));toast('Placement de '+l.length+' lieu'+(l.length>1?'x':'')+' sur la carte…');l.forEach(x=>locate(t,x))}

 else if(a==='copy'){const bl=balances(t),st=settle(bl);
  const text=`${t.name} — bilan Escale\nTotal dépensé : ${money(spent(t),t.home)}\n\n`+t.people.map(p=>{const v=bl[p.id]||0;return `${p.name} : ${v>0?'récupère '+money(v,t.home):v<0?'doit '+money(-v,t.home):'quitte'}`}).join('\n')+'\n\n'+(st.length?'Pour tout régler :\n'+st.map(s=>`• ${nm(t,s.from)} doit ${money(s.cents,t.home)} à ${nm(t,s.to)}`).join('\n'):'Tout le monde est quitte!');
  let ok=false;try{await navigator.clipboard.writeText(text);ok=true}catch(err){}V.sheet={type:'copy',text,copied:ok};paintSheet()}
 else if(a==='undo'&&V.toast&&V.toast.undo){const u=V.toast.undo;V.toast=null;paintToast();u()}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&V.sheet){V.sheet=null;paintSheet()}});
function joinTrip(id){const isNew=!mine.includes(id);addMine(id);watch(id);if(isNew)setTimeout(()=>toast('Voyage ajouté à tes voyages. Il restera dans ton Escale.'),400)}
function handleHash(){const q=new URLSearchParams(location.search).get('join');
 if(q){const id=q.replace(/[^a-z0-9]/gi,'');history.replaceState(null,'',location.pathname+(id.length>=16?'#t-'+id:''));if(id.length>=16){joinTrip(id);return true}}
 const h=location.hash.slice(1);if(h.startsWith('join-')){const id=h.slice(5).replace(/[^a-z0-9]/gi,'');if(id.length>=16){joinTrip(id);location.replace('#t-'+id);return true}}return false}
window.addEventListener('online',()=>{St.offline=false;render()});window.addEventListener('offline',()=>{St.offline=true;render()});
window.addEventListener('hashchange',()=>{if(handleHash())return;V.tab=null;V.sub='list';V.mapDay=null;V.sheet=null;paintSheet();render();scrollTo(0,0)});

window.__escaleOK=true;
if(!NATIVE&&'serviceWorker' in navigator&&location.protocol==='https:'){const hadCtrl=!!navigator.serviceWorker.controller;let reloaded=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadCtrl&&!reloaded){reloaded=true;location.reload()}});navigator.serviceWorker.register('sw.js').then(r=>r.update()).catch(()=>{})}
/* ---------- Écran d'ouverture : glisser l'avion pour décoller ---------- */
const FROM_LINK=/[?&]join=|#join-/.test(location.search+location.hash);
function splashLine(){const d0=today(),ts=St.trips.filter(t=>t.id!=='demo'),city=t=>String(t.dest||t.name).split(',')[0].trim();
 const now=ts.find(t=>t.start<=d0&&t.end>=d0);if(now)return 'Jour '+(diffDays(now.start,d0)+1)+' à '+city(now)+' : prêt pour aujourd’hui?';
 const nx=ts.filter(t=>t.start>d0).sort((a,b)=>a.start.localeCompare(b.start))[0];
 if(nx){const n=diffDays(d0,nx.start);if(n<=90)return 'Prêt pour '+city(nx)+'? Départ '+(n===1?'demain!':'dans '+n+' jours')}
 return 'Prêt pour ton voyage?'}
function refreshSplash(){const el=document.getElementById('splashline');if(el)el.textContent=splashLine()}
function openSplash(){if(FROM_LINK)return;
 const PL='<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" style="transform:rotate(90deg)"><path fill="currentColor" d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>';
 const el=document.createElement('div');el.id='splash';el.setAttribute('role','dialog');el.setAttribute('aria-label','Bienvenue dans Escale');
 const hr=new Date().getHours(),sky=hr>=5&&hr<8?'dawn':hr>=8&&hr<17?'day':hr>=17&&hr<20?'dusk':'night';el.className='sky-'+sky;
 const stars=sky==='night'?Array.from({length:40},()=>`<i style="left:${(Math.random()*100).toFixed(1)}%;top:${(Math.random()*62).toFixed(1)}%;animation-delay:${(Math.random()*3).toFixed(2)}s;transform:scale(${(0.5+Math.random()).toFixed(2)})"></i>`).join(''):'';
 const FAR='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style="transform:rotate(80deg)"><path fill="currentColor" d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>';
 el.innerHTML=`${stars?`<div class="stars">${stars}</div><div class="moon"></div>`:`<div class="sun"><div class="rays"></div></div>`}
<div class="farplane"><span class="ftrail"></span>${FAR}</div>
${[1,2,3,4,5].map(n=>`<div class="cloud k${n}"></div>`).join('')}
<div class="spin"><div class="sbrand">Escale</div><div class="sline" id="splashline">${esc(splashLine())}</div></div>
<div class="strack"><span class="strail"></span><span class="shint">Glisse pour décoller</span><button type="button" class="splane" aria-label="Décoller : entrer dans l’appli"><span class="bob">${PL}</span></button></div>`;
 document.body.appendChild(el);document.documentElement.classList.add('splashing');
 const tr=el.querySelector('.strack'),pl=el.querySelector('.splane'),hint=el.querySelector('.shint'),trail=el.querySelector('.strail');let st=null,gone=false;
 const max=()=>tr.clientWidth-pl.offsetWidth-8;
 const fly=()=>{if(gone)return;gone=true;try{navigator.vibrate&&navigator.vibrate([15,40,30,40,60])}catch(_){}pl.style.transition='';el.classList.add('takeoff');pl.style.transform='';
  setTimeout(()=>{el.remove();document.documentElement.classList.remove('splashing')},matchMedia('(prefers-reduced-motion: reduce)').matches?150:1200)};
 pl.addEventListener('pointerdown',e=>{if(gone)return;e.preventDefault();st={x0:e.clientX,dx:0};pl.setPointerCapture(e.pointerId);pl.style.transition='none'});
 pl.addEventListener('pointermove',e=>{if(!st)return;const dx=Math.max(0,Math.min(max(),e.clientX-st.x0));st.dx=dx;pl.style.transform=`translateX(${dx}px) rotate(${-dx/max()*12}deg)`;hint.style.opacity=String(1-dx/max());trail.style.width=(dx+20)+'px';el.classList.add('dragging')});
 const up=()=>{if(!st)return;const d=st.dx;st=null;pl.style.transition='';el.classList.remove('dragging');if(d>=max()*0.85){pl.style.transform=`translateX(${max()}px)`;fly()}else{pl.style.transform='';hint.style.opacity='';trail.style.width=''}};
 pl.addEventListener('pointerup',up);pl.addEventListener('pointercancel',up);
 pl.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '||e.key==='ArrowRight'){e.preventDefault();fly()}});
 setTimeout(()=>{try{pl.focus({preventScroll:true})}catch(_){}},300)}
(function(){const b=document.createElement('div');b.id='bgsky';b.setAttribute('aria-hidden','true');b.innerHTML='<span class="bgc g1"></span><span class="bgc g2"></span><span class="bgc g3"></span>';document.body.prepend(b)})();
handleHash();
/* Dans l'app : ouvrir le voyage quand on touche un lien d'invitation (au démarrage ou app déjà ouverte) */
function openJoinUrl(url){const m=String(url||'').match(/join[-=]([a-z0-9]{16,})/i);if(!m)return;const id=m[1];
 const sp=document.getElementById('splash');if(sp){sp.remove();document.documentElement.classList.remove('splashing')}
 V.sheet=null;paintSheet();if(gateJoin([id]))return;joinTrip(id);if(location.hash==='#t-'+id)render();else location.hash='t-'+id}
if(NATIVE){try{window.Capacitor.nativeCallback('App','addListener',{eventName:'appUrlOpen'},d=>openJoinUrl(d&&d.url));natCall('App','getLaunchUrl').then(r=>{if(r&&r.url)openJoinUrl(r.url)}).catch(()=>{})}catch(e){}}
openSplash();
render();
if(configured)startFirebase();else startLocal();

}
