// The reading code of the two approved pages (../../pains-and-ideas-2026-12-27/), copied out so it can be tried in Node.
// ---------- the words ----------
const AR=/[\u0600-\u06FF]/;
const MARKS=/[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF\u061C]/g;
const digits=s=>s.replace(/[\u0660-\u0669]/g,c=>c.charCodeAt(0)-0x660).replace(/[\u06F0-\u06F9]/g,c=>c.charCodeAt(0)-0x6F0);
const fold=s=>digits(s.replace(MARKS,'').normalize('NFC')).toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[’`]/g,"'");
const STOP=new Set(fold(`بد لابد كانك فقد فهو فهي فهذا فيها no-one bottom line provide provided include includes included including consider considered require required requires allow allows allowed create change follow show shows call called set sets term terms result results general normal normally however place put run let given giving actually assume assuming believe understand wrong true correct exactly yourself themselves itself himself your yours mine theirs etc happened means meaning means receive received bring brought leave left help helps matter matters exist exists constitute continue continued decide decided forth party various important significant similar related entire whole several sometimes certainly essentially typically necessarily clearly obviously especially instead otherwise along among across toward towards upon per type types level amount number numbers issue issues problem problems situation situations situation real full non pre early late soon later earlier next previous following above below today yesterday i.e e.g talk talking talked wrote write written read reading link links page answers questions questioned comment comments post posts a an the of to and in is it that for as on with this be are or by not you if have at from they but their will can which was any all what so do its has more who such one an i we your my would there about when than then them may just only up also other being how out no these those into were does did had been very over same some even most much many like get make because could should might must where while each every own too here both through before after between under again against during without within since until though although however therefore thus hence etc eg ie us our he she his her him me am im i'm i've i'd i'll it's that's there's don't doesn't didn't isn't aren't can't won't wouldn't couldn't you're you'd you'll you've they're we're let's what's cannot really actually well yes yeah ok okay thing things something anything nothing everything someone anyone people way lot case cases good bad better best new old first last second go going goes went come came see say said says think know want need use used using take took give given put still never always ever often usually generally probably maybe perhaps quite rather pretty enough less least few several another else back down off around whether why sure right left time times day days week year years month months now today long short great big small high low different able kind sort part point question answer example instance fact reason sense read look find found try tell ask keep work works start end mean means happen happens seem seems depend depends particular specific certain likely possible simply basically based due per via regardless otherwise already yet instead further note course far done doing made making hi hello thanks thank please sorry hope com www http https org net html
يمكنك يمكنكم فاذا بصوره عامه مرحبا نظر امر رابط تجد انا انو انهو داك ديك دايما زايد ليهو ليهم كيكون حيت كاين عافاك خاصك الا نهار امبارح لحاله لحالها بروحها خليها وخليها وخليه تجلس عادي عموما للاسف اكتر كتار بتجي بترجع بصير بعدين وبعدين كلها معمول معموله ثق اهم اود ارجو راجع قمت قام يقوم تقوم وجدت عليك فيفضل يفضل انت انتي انتو انتم هو هي هم هن نحن احنا نحنا هذا هذه هاد هاي هادا هدا هادي ده دي دا دول ديل ذا ذي ذلك تلك هناك هنا هني هون هنه الذي التي الذين اللي الي اي ايه ايوه ايوا نعم لا لاء كلا ما مو مش مب ماب موب مهو مافي ماكو في من عن على علي الى ل ب ك و ف ثم او ام ان اذا اذ لو لولا لكن لكنه بل حتى حتي منذ مع عند عندي عندك عنده عندها بعد قبل بين كل بعض غير سوي كان كانت كانوا يكون تكون يكن كنت كنا ليس ليست لم لن لما قد قال قالت لقد سوف راح رح حا هل كيف كيفاش كيفك شنو شنوا شو ايش وش وشو شلون ليش ليه علاش لماذا متى متي امتي امتين وين فين اين كم بكم ماذا مين جدا كثير كتير بزاف وايد واجد مره شوي شويه شويا اوي قوي خالص كده كدا كذا هيك هكذا هكا كيده طيب تمام اوكي حاضر يعني بس فقط ايضا كمان برضو برضه هسع هسه هلا هلق الحين دلوقتي دلوقت توا دابا الان اليوم بكره بكرا غدا امس يوم ايام شهر سنه ساعه وقت مره مرات ياريت لازم ممكن يمكن بدك بدي بده عايز عاوز عايزه داير دايره دايرين ابي ابغي ابغا تبي تبغي بغيت بغيتي يبي نبغي كنبغي حاجه حاجات شي شيء اشياء واحد واحده اول ثاني تاني اخر اخري اخرى الله والله ان شاء انشاءالله انشالله الحمد لله شكرا العفو السلام عليكم وعليكم ورحمه وبركاته مرحبا اهلا هلا صباح مساء الخير النور اخي اختي اخوي حبيبي حبيبتي عزيزي عزيزتي استاذ يا ياخي زول ياخ عشان علشان لان لانه لانها لانك بسبب حول خلال ضمن دون بدون تحت فوق جنب امام وراء حيث حين عندما بينما كما مثل زي متل ديال ديالك بتاع بتاعك تبع حق حقك هذي نفس نفسه لك لكم له لها لهم لنا لي بك به بها بهم فيه فيها فيهم منه منها منهم عنه عنها عليه عليها عليهم اليه اليها معاك معك معه معها الا انه انها انهم انك اني انو ليك ليها ليهو فيك منك تكون تقدر تقدري اقدر نقدر يقدر تعمل اعمل عمل عملت خلي خليه خلاص بالله فضلك رجاء ارجو طبعا اكيد مثلا يجب يتم تم وهو وهي وما ولا فلا كانو ولم ولن وان وقد فان وهذا وهذه وذلك لذلك لذا بذلك ومن وفي وعلي وعن والي ابدا دايما دائما احيانا هنالك اذن او`).split(/\s+/));
function stem(w){ // w is folded
  if(/\d/.test(w))return w;
  if(AR.test(w)){
    let s=w; const p=[/^(?:وال|فال|بال|كال|ولل|عال|هال|شال)/,/^(?:ال|لل)/,/^[وف](?=\S{4})/];
    for(const r of p)if(r.test(s)&&s.replace(r,'').length>=3){s=s.replace(r,'');break}
    if(/^(?:ال|لل)/.test(s)&&s.length>=5)s=s.slice(2);
    for(const r of [/(?:تهم|تها|تكم|يات|اتي|اتك|اته)$/,/(?:ات|ان|ون|ين|يه|ها|هم|كم|نا|وا|ته|تي|تك)$/,/[هيكت]$/])if(r.test(s)&&s.replace(r,'').length>=3){s=s.replace(r,'');break}
    return s}
  let s=w.replace(/'s$|'$/,'');
  if(s.length>3){
    if(s.length>4&&/ies$/.test(s))s=s.slice(0,-3)+'y'; else if(/(ss|sh|ch|x)es$/.test(s))s=s.slice(0,-2); else if(/[^su]s$/.test(s))s=s.slice(0,-1)}
  for(const r of ['ations','ation','ments','ment','ions','ion','ures','ure','able','ing','ed','ly'])if(s.endsWith(r)&&s.length-r.length>=3&&/[aeiouy]/.test(s.slice(0,-r.length))){s=s.slice(0,-r.length);if(/([^aeiouls])\1$/.test(s))s=s.slice(0,-1);break}
  return s.length>4?s.replace(/e$/,''):s}
const WORD=/\$?[\p{L}\p{M}\p{N}\u0640]+(?:\([a-z]\))?(?:[.,'’\-\/_][\p{L}\p{M}\p{N}\u0640]+(?:\([a-z]\))?)*%?/giu;
const UNIT=/^(day|week|month|year|hour|minute|second|time|percent|يوم|ايام|اسبوع|اسابيع|شهر|شهور|اشهر|سنه|سنين|سنوات|عام|ساع|ساعه|ساعات|دقيقه|دقايق|مره|مرات|ريال|جنيه|درهم|دينار|دولار|الف|الاف|مليون|كيلو|كيلوبايت|كغ|غرام|جرام|مل|لتر|ملي|حبه|حبات|قرص|ml|kg|mg|gb|mb|km|cm|dollar|edit|تعديل|تعديلات|حرف|كلمه|كلمات|بكسل)s?$/;
// every unit of a sentence that can be compared: a word, two words together, a number with what it counts
function units(text){
  const out=[]; let prev=null; MARKS.lastIndex=0; let m; WORD.lastIndex=0;
  while((m=WORD.exec(text))){
    const f=fold(m[0]),a=m.index,b=a+m[0].length; let gap=prev?text.slice(prev.b,a):'x';
    const num=/^\$?\d[\d.,]*(k|m|%)?$/.test(f)||/^\d+(st|nd|rd|th)$/.test(f), hy=f.match(/^(\d+)-(\p{L}+)$/u);
    if(hy&&UNIT.test(hy[2])){out.push({k:hy[1]+' '+stem(hy[2]),a,b,n:1});prev={a,b,num:0,stop:1};continue}
    const stop=STOP.has(f)||f.length<2;
    if(prev&&prev.num&&/^[\s\u00A0-]*$/.test(gap)&&(UNIT.test(f)||(!stop&&!num&&!/^\$|%$/.test(prev.f)))){
      const unit=UNIT.test(f); const last=out[out.length-1]; if(last&&last.a===prev.a&&last.num)out.pop();
      out.push({k:prev.f.replace(/,/g,'')+' '+stem(f),a:prev.a,b,n:unit?1:2}); if(unit){prev={a,b,num:0,stop:1,f};continue}}
    if(num){ if(/^\$|%$/.test(f)||/[km]$/.test(f))out.push({k:f.replace(/,/g,''),a,b,n:1,num:1}); else out.push({k:f.replace(/,/g,''),a,b,n:3,num:1}); prev={a,b,num:1,f,stop:0};continue}
    if(!stop){const k=stem(f); out.push({k,a,b,w:1});
      if(prev&&!prev.stop&&!prev.num&&/^[ \u00A0]+$/.test(gap)&&prev.k!==k)out.push({k:prev.k+' '+k,a:prev.a,b,p:1});
      prev={a,b,k,f,stop:0,num:0}} else prev={a,b,stop:1,num:0,f}}
  return out}
const ABB=/(?:\b(?:e\.g|i\.e|etc|vs|Dr|Mr|Mrs|Ms|Sec|No|Inc|St|U\.S|approx|p)|\b[A-Z])\.$/;
function sentences(t){ // the writer's own marks: a line, a full stop, a question
  const out=[]; let i=0;
  for(const line of t.split(/(\n+)/)){ const at=i; i+=line.length; if(!line.trim())continue;
    let s=0; const r=/[.!?؟۔…]+["”»)\]]*(?=\s|$)/g; let m;
    while((m=r.exec(line))){const e=m.index+m[0].length; if(e<line.length&&ABB.test(line.slice(s,e)))continue; push(line.slice(s,e)); s=e}
    push(line.slice(s))}
  function push(x){ const hi=x.match(/^\s*(?:و\s?عليكم السلام|السلام عليكم|أهلا وسهلا|مرحبا|أهلا)(?:\s+(?:و\s?رحمة الله|تعالى|و\s?بركاته|بك|بكم|بكِ|أخي|أخي الكريم|عزيزي))*\s*[،,.!:]\s*(?=\S)/); if(hi){out.push(hi[0].trim()); x=x.slice(hi[0].length)}
    x=x.trim(); if(x.replace(/[^\p{L}\p{N}]/gu,'').length>1)out.push(x)}
  return out}
// ---------- what is brought in ----------
const SYS=/^(?:<?(?:media omitted|null|this message was edited|تم استبعاد الوسائط|تم إدراج|الوسائط غير مدرجة|تم تعديل هذه الرسالة)>?|(?:image|video|audio|sticker|document|gif|contact card|video note) omitted|(?:تم )?(?:استبعاد|حذف|إزالة) (?:ال)?(?:صورة|فيديو|مقطع|صوت|ملصق|مستند|وسائط|رسالة|هذه الرسالة).*|(?:صورة|فيديو|ملصق|مستند|صوت|مقطع فيديو|رسالة صوتية|gif)(?: غير مدرجة?| محذوفة?| تم استبعادها?)|you deleted this message\.?|this message was deleted\.?|(?:لقد )?(?:قمت بحذف|حذفت) هذه الرسالة\.?|تم حذف هذه الرسالة\.?|missed (?:voice|video) call.*|مكالمة (?:صوتية|فيديو) فائتة.*|waiting for this message.*|(?:location|الموقع): https?:.*)$/i;
const HEAD=/^\[?(\d{1,4})[\/.\-](\d{1,2})[\/.\-](\d{1,4}),?،?\s+(?:(?:at|في)\s+)?(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?\s*(am|pm|a\.m\.|p\.m\.|ص|م|صباحا|مساء)?\s*(?:\]|\s[-–]\s)\s*(.*)$/i;
function whatsapp(raw){
  const rows=[]; const lines=raw.replace(/\r/g,'').split('\n');
  for(const L of lines){
    const c=digits(L.replace(MARKS,'')).replace(/[\u202F\u00A0]/g,' ').replace(/[\u064B-\u0652]/g,''); const m=c.match(HEAD);
    if(m){ const plain=L.replace(MARKS,'').replace(/[\u202F\u00A0]/g,' ');
      const rest=plain.slice(plain.length-[...m[8]].join('').length); // same length: only digits and marks were changed
      const k=plain.endsWith(m[8])?m[8]:(plain.match(/^(?:\[.*?\]|.*?\s[-–]\s)\s*(.*)$/)||[])[1]||rest;
      const at=k.indexOf(': '); const end=/:$/.test(k)&&at<0?k.length-1:at;
      rows.push({d:[+m[1],+m[2],+m[3]],h:+m[4],mi:+m[5],ap:m[7]||'',who:end>0?k.slice(0,end).trim():'',t:end>0?k.slice(end+1).trim():''}); }
    else if(rows.length&&rows[rows.length-1].who)rows[rows.length-1].t+='\n'+L.replace(MARKS,'')}
  if(rows.filter(r=>r.who).length<2)return null;
  // which of the first two numbers is the day: the order that never goes back in time
  const make=(r,md)=>{let[a,b,y]=r.d; if(a>31){[y,a,b]=[a,b,y];return Date.UTC(y,a-1,b,hour(r),r.mi)} if(y<100)y+=2000; const[mo,da]=md?[a,b]:[b,a]; return mo>12?NaN:Date.UTC(y,mo-1,da,hour(r),r.mi)};
  const hour=r=>{let h=r.h; if(/^(p|م)/i.test(r.ap)&&h<12)h+=12; if(/^(a|ص)/i.test(r.ap)&&h===12)h=0; return h};
  const bad=md=>{let n=0,p=-1/0; for(const r of rows){const t=make(r,md); if(isNaN(t))n+=50; else{if(t<p)n++; if(p>0&&t-p>4e9)n+=.01; p=t}} return n};
  const us=rows.some(r=>/^[ap]/i.test(r.ap))&&rows.every(r=>r.d[2]<100); const x=bad(true),y=bad(false); const md=x===y?us:x<y;
  for(const r of rows)r.at=make(r,md);
  const who={}; for(const r of rows)if(r.who)who[r.who]=(who[r.who]||0)+1;
  return {rows,who}}
// one person's messages; a pause of a quarter of an hour, or somebody else's long turn, ends an answer
function mine(chat,name){
  const out=[]; let cur=null,brk=false;
  for(const r of chat.rows){ if(!r.who)continue;
    if(r.who!==name){ if(cur&&r.t.split(/\s+/).length>5)brk=true; continue}
    const t=r.t.split('\n').filter(l=>!SYS.test(l.trim())).join('\n').replace(/https?:\/\/\S+/g,'').replace(/<(?:This message was edited|تم تعديل هذه الرسالة)>/g,'').trim(); if(!t)continue;
    if(cur&&!brk&&r.at-cur.last<9e5){cur.t+='\n'+t;cur.last=r.at}else out.push(cur={t,at:r.at,last:r.at}); brk=false}
  return out.map(({t,at})=>({t,at}))}
const unhtml=s=>s.replace(/<blockquote>[\s\S]*?<\/blockquote>/g,'\n').replace(/<pre>[\s\S]*?<\/pre>/g,'\n').replace(/<\/?(?:p|li|br|ul|ol|h\d|hr)\b[^>]*>/gi,'\n').replace(/<[^>]+>/g,'').replace(/&#x([0-9a-f]+);/gi,(_,h)=>String.fromCodePoint(parseInt(h,16))).replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(+n)).replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\n{2,}/g,'\n').trim();
function tweets(raw){
  const j=JSON.parse(raw.slice(raw.indexOf('['))); const by=new Map(),out=[];
  const all=j.map(x=>x.tweet||x).filter(x=>(x.full_text||x.text)&&!/^RT @/.test(x.full_text||x.text)).map(x=>({id:x.id_str,re:x.in_reply_to_status_id_str,at:Date.parse(x.created_at),t:unhtml(x.full_text||x.text).replace(/^(?:@\w+\s+)+/,'').replace(/https?:\/\/t\.co\/\w+/g,'').trim()})).sort((a,b)=>a.at-b.at);
  for(const x of all){ if(!x.t)continue; const p=by.get(x.re); if(p&&x.at-p.last<36e5){p.t+='\n'+x.t;p.last=x.at;by.set(x.id,p)}else{const o={t:x.t,at:x.at,last:x.at,u:'https://x.com/i/status/'+x.id};by.set(x.id,o);out.push(o)}}
  return out}
function bring(raw){ // → {chat} to be asked whose, or {pieces}
  raw=raw.replace(/^\uFEFF/,'');
  if(/^\s*window\.YTD\.\w+\.part\d+\s*=/.test(raw))return {pieces:tweets(raw)};
  if(/^\s*[\[{]/.test(raw)){try{const j=JSON.parse(raw); const a=j.hits||j.items||j;
    if(Array.isArray(a)&&a[0]){ if(a[0].tweet)return{pieces:tweets(raw)};
      const p=a.map(x=>({t:unhtml(x.comment_text||x.body||x.text||x.t||''),at:x.created_at_i?x.created_at_i*1e3:x.creation_date?x.creation_date*1e3:Date.parse(x.created_at||x.date||x.d||''),u:x.comment_text?'https://news.ycombinator.com/item?id='+x.objectID:x.link||x.url||x.u||''})).filter(x=>x.t); if(p.length)return{pieces:p}}}catch(e){}}
  const chat=whatsapp(raw); if(chat)return{chat};
  const t=raw.replace(/\r/g,'').split('\n').filter(l=>!/^\s*>/.test(l)).join('\n');
  const parts=t.split(/\n\s*(?:\n\s*)+|\n\s*[-*_]{3,}\s*\n/).map(x=>x.trim()).filter(x=>x.split(/\s+/).length>2);
  return {pieces:parts.map(x=>({t:x,at:NaN}))}}
// ---------- what they come back to ----------
function prepare(pieces){
  const df=new Map(), form=new Map();
  pieces.forEach((p,i)=>{ p.i=i; p.s=sentences(p.t).map(t=>({t,u:units(t)})); p.set=new Set; p.size=0;
    for(const s of p.s)for(const u of s.u){ if(u.w)p.size++; if(!p.set.has(u.k)){p.set.add(u.k); let a=df.get(u.k); if(!a)df.set(u.k,a=[]); a.push(i)}
      if(u.w||u.p){let f=form.get(u.k); if(!f)form.set(u.k,f=new Map); const x=s.t.slice(u.a,u.b).replace(MARKS,''); f.set(x,(f.get(x)||0)+1)}}});
  return {pieces,df,form}}
const name=(L,k)=>{const f=L.form.get(k); if(!f)return k; return [...f].sort((a,b)=>b[1]-a[1]||a[0].length-b[0].length)[0][0]};
function subjects(L){
  const n=L.pieces.length, long=L.pieces.length, least=n<12?2:3, c=[], mid=L.pieces.map(p=>p.size).sort((a,b)=>a-b)[n>>1]||0, big=Math.min(6,Math.max(2,Math.floor(mid/2)));
  for(const [k,a0] of L.df){ if(a0.length<least)continue; const pair=k.includes(' '), code=/\d.*[a-rt-z(]|[a-z].*\d/.test(k)&&!pair&&!/^\d+(?:st|nd|rd|th|s)$/.test(k); if(/^\$/.test(k)||/^[\d$.,%]+( |$)/.test(k)&&!code)continue;
    const a=a0.filter(i=>L.pieces[i].size>=big); if(a.length<least||a.length>Math.max(n<45?45:12,long*.3))continue; if(!pair&&k.length<3)continue; c.push([k,a,pair,code])}
  // a subject brings its own words with it; "years ago" does not
  const W=x=>x[1].length*(x[2]?4:x[3]?8:1); c.sort((x,y)=>W(y)-W(x)); const out=[];
  L.words||=L.pieces.map(p=>[...p.set].filter(w=>!w.includes(' ')&&L.df.get(w).length>1));
  for(const [k,a0,pair,code] of c.slice(0,n>300?400:600)){ const parts=k.split(' '), a=a0.length>60?a0.filter((_,i)=>i%Math.ceil(a0.length/60)===0):a0, co=new Map; for(const i of a)for(const w of L.words[i])co.set(w,(co.get(w)||0)+1);
    let pull=0; for(const [w,m] of co){ if(m<2||m<a.length*.3||parts.includes(w))continue; const lift=(m/a.length)/(L.df.get(w).length/n); if(lift>2)pull+=Math.min(3,Math.log2(lift))*m/a.length}
    out.push({k,a:a0,pull,v:n<45?a0.length*(pair?1.2:1)+Math.min(1,pull/9)+Math.min(k.length,8)/20:Math.log2(1+a0.length)*(.4+Math.min(16,pull))*(pair?1.5:code?1.9:/-/.test(k)?.5:.62)})}
  out.sort((x,y)=>y.v-x.v); const keep=[];
  for(const o of out){ const s=new Set(o.a); let drop=false; for(let i=0;i<keep.length&&!drop;i++){ const q=keep[i]; let m=0; for(const x of q.a)if(s.has(x))m++;
      const share=q.k.split(' ').some(w=>o.k.split(' ').includes(w)), small=m/Math.min(q.a.length,o.a.length), whole=m/Math.max(q.a.length,o.a.length);
      if(share&&small>.5){drop=true; if(o.k.includes(' ')&&o.a.length>q.a.length*1.4&&small>.8)keep[i]=o} else if(!share&&whole>.7)drop=true }
    if(!drop)keep.push(o); if(keep.length>=14)break}
  // the fuller name of the same thing: "wash sale", when "sale rules" was only ever said about it
  keep.forEach((q,i)=>{ if(!q.k.includes(' '))return; const s=new Set(q.a); const up=out.filter(o=>o.k.includes(' ')&&o.k!==q.k&&o.a.length>q.a.length&&o.a.length<q.a.length*3&&o.k.split(' ').some(w=>q.k.split(' ').includes(w))&&o.a.filter(x=>s.has(x)).length>=q.a.length*.9&&!keep.includes(o)).sort((a,b)=>b.a.length-a.a.length)[0]; if(up)keep[i]=up});
  return keep.map(o=>({k:o.k,name:name(L,o.k),n:o.a.length,v:o.v}))}
const has=(s,k)=>s.u.some(u=>u.k===k);
function key(L,typed){ const u=units(typed); const p=u.find(x=>x.p)||u.find(x=>x.n)||u.find(x=>x.w)||u[0]; return p&&p.k}
// ---------- one subject: the strips ----------
function lay(L,k){
  const parts=k.split(' '); const ids=(L.df.get(k)||[]); const S=ids.map(i=>L.pieces[i]);
  const co=new Map; for(const p of S)for(const w of p.set)if(!parts.includes(w)&&!w.includes(' '))co.set(w,(co.get(w)||0)+1);
  const n=L.pieces.length, near=new Set; for(const [w,m] of co)if(m>=Math.max(2,S.length*.25)&&(m/S.length)/(L.df.get(w).length/n)>(n>S.length*2?1.6:0))near.add(w);
  const strips=S.map(p=>{ const on=p.s.map(s=>has(s,k)||parts.every(w=>has(s,w))), tie=p.s.map((s,i)=>on[i]||[...near].filter(w=>has(s,w)).length>=2);
    const keep=p.s.map((s,i)=>on[i]||tie[i]||((on[i-1]||on[i+1])&&p.s.length<60));
    return {p,s:p.s.map((s,i)=>({...s,on:on[i],keep:keep[i]}))}}).sort((a,b)=>(a.p.at||a.p.i)-(b.p.at||b.p.i));
  // in how many answers each thing is said
  const cnt=new Map; strips.forEach((x,i)=>x.s.forEach((s,j)=>{if(!s.keep)return; for(const u of s.u){ if(parts.includes(u.k)||u.k===k)continue; let c=cnt.get(u.k); if(!c)cnt.set(u.k,c={k:u.k,by:new Set,at:[],n:u.n,p:u.p,w:u.w}); c.by.add(i); c.at.push([i,j,u.a,u.b])}}));
  const all=[...cnt.values()], N=strips.length, rar=c=>Math.log2(1+n/(L.df.get(c.k)?.length||1));
  const often=all.filter(c=>c.by.size>=Math.max(2,Math.ceil(N*.25))&&(c.w||c.p||c.n===1)&&(n>N*2?rar(c)>1.2:1));
  often.sort((a,b)=>b.by.size-a.by.size||(b.p?1:0)-(a.p?1:0)); const oft=[]; const same=new Set; for(const c of often){ if(c.p&&c.k.split(' ').some(w=>parts.includes(w)||w===k))continue; const words=new Set(c.at.map(([i,j])=>fold(strips[i].s[j].t).replace(/[^\p{L}\p{N}]/gu,''))); const sig=words.size===1&&[...words][0]; if(sig&&same.has(sig)||c.p&&oft.some(o=>o.p&&o.by.size===c.by.size&&o.k.split(' ').some(w=>c.k.split(' ').includes(w))))continue; if(sig)same.add(sig); if(oft.some(o=>o.by.size-c.by.size<=0&&(o.k.split(' ').includes(c.k)||c.k.split(' ').some(w=>o.k===w))))continue; oft.push(c); if(oft.length>=10)break}
  // said once: a sentence on the subject whose words no other answer has
  const cand=[]; strips.forEach((x,i)=>x.s.forEach((s,j)=>{ if(!s.keep)return; const ties=[...near].filter(w=>has(s,w)).length; if(!s.on&&ties<1)return; const w=s.u.filter(u=>u.w||u.n), nu=w.filter(u=>cnt.get(u.k)?.by.size===1&&!parts.includes(u.k)); if(!nu.length)return;
    const fresh=nu.length/w.length, top=nu.map(u=>({u,v:(u.n===1&&!/^\$|%$/.test(u.k)?5:u.n===1?1:u.n?.5:2)+(L.df.get(u.k).length===1?0:.6)})).sort((a,b)=>b.v-a.v)[0];
    cand.push({by:new Set([i]),once:1,v:top.v+(s.on?1.5:0)+Math.min(ties,4)*.5+Math.min(nu.length,4)*.4+fresh*2-(w.length>32?1.5:0)-(w.length<4?1.5:0),at:[[i,j,top.u.a,top.u.b]],k:top.u.k})}));
  cand.sort((a,b)=>b.v-a.v); const on=[]; for(const c of cand){ if(on.filter(o=>o.at[0][0]===c.at[0][0]).length>=3)continue; on.push(c)}
  return {k,strips,often:oft,once:on,cnt}}

// ---------- a pile: from a paste, a .txt or a .csv ----------
function cells(s,d){const R=[];let r=[],c='',q=false;for(let i=0;i<s.length;i++){const x=s[i];if(q){if(x==='"'){if(s[i+1]==='"'){c+='"';i++}else q=false}else c+=x}else if(x==='"'&&c==='')q=true;else if(x===d){r.push(c);c=''}else if(x==='\n'){r.push(c);R.push(r);r=[];c=''}else if(x!=='\r')c+=x}if(c||r.length){r.push(c);R.push(r)}return R.filter(r=>r.some(x=>x.trim()))}
const LINK=/https?:\/\/[^\s"'<>،]+/;
function items(raw){
  raw=raw.replace(/^\uFEFF/,'').replace(/\r/g,''); const lines=raw.split('\n').filter(l=>l.trim()); if(!lines.length)return[];
  // columns, if nearly every line breaks into the same number of them
  for(const d of ['\t',';',',']){ if(!raw.includes(d))continue; const R=cells(raw,d), n=R[0].length; if(n<2)continue; const same=R.filter(r=>r.length===n||(r.length<n&&r.length>1)).length; if(same<R.length*.9||(d!=='\t'&&R.length<2))continue; if(d===','&&!/"/.test(raw)&&R.some(r=>r.length!==n))continue;
    const link=[...Array(n).keys()].find(c=>R.filter(r=>LINK.test(r[c]||'')).length>R.length*.6), body=R.slice(1).length?R.slice(1):R;
    const score=c=>{const v=body.map(r=>(r[c]||'').trim()).filter(Boolean);if(!v.length)return-1;const u=new Set(v).size/v.length,len=v.reduce((a,x)=>a+Math.min(x.length,160),0)/v.length,num=v.filter(x=>/^[\d\s.,:\/\-٠-٩]+$/.test(x)).length/v.length;return c===link?-1:len*(.3+u)*(1-num)};
    const best=[...Array(n).keys()].sort((a,b)=>score(b)-score(a))[0]; const head=R[0][best]||'', first=R[0].every(x=>!LINK.test(x)&&x.trim().length<40)&&(link!=null||/^(title|headline|text|name|item|question|العنوان|النص|الاسم|السؤال|content|message|dish|طبق)$/i.test(head.trim()));
    return R.slice(first?1:0).map(r=>({t:(r[best]||'').trim(),u:link!=null?(r[link].match(LINK)||[''])[0]:''})).filter(x=>x.t)}
  return lines.map(l=>{const u=(l.match(LINK)||[''])[0];return{t:l.replace(LINK,'').replace(/^\s*(?:[-*•–]|[\d٠-٩]{1,4}[.)\-])\s+/,'').replace(/[\s|–-]+$/,'').trim()||u,u}}).filter(x=>x.t)}
// headlines that look like the same story: most of what is particular in the shorter one is in the other
function alike(I){
  const df=new Map,S=I.map(x=>{const s=new Set(units(x.t.replace(/\s[-–|]\s[^-–|]{2,40}$/,'')).filter(u=>u.w||u.n).map(u=>u.k));for(const k of s)df.set(k,(df.get(k)||0)+1);return s});
  const n=I.length,w=k=>Math.log((n+1)/(df.get(k)+.0))+.15,sim=(a,b)=>{let m=0,x=0,y=0,c=0;for(const k of a){x+=w(k);if(b.has(k)){m+=w(k);c++}}for(const k of b)y+=w(k);return c<2?0:2*m/(x+y)};
  const G=[];S.forEach((s,i)=>{let best=-1,bv=.5;G.forEach((g,gi)=>{const v=g.map(j=>sim(s,S[j])),mean=v.reduce((a,b)=>a+b,0)/v.length,mx=Math.max(...v);const z=mx>.86?mx:mean;if(z>bv){bv=z;best=gi}});best<0?G.push([i]):G[best].push(i)});return G}

export {cells,fold,stem,units,sentences,whatsapp,mine,bring,tweets,prepare,subjects,lay,key,name,items,alike,digits,has,SYS};