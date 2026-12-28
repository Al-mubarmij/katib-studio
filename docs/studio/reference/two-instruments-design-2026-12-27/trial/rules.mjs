// The new rules in the design: names and numbers out, a copied page cleaned, a feed read, small numbers in words.
import * as E from './engine.mjs';
// ---- names, numbers, addresses out of the writer's own words
const TITLE=new Set('ام ابو اخ اخت د دكتور دكتوره استاذ استاذه مهندس شيخ حاج حاجه خال خاله عم عمه ابن بنت ال dr mr mrs ms prof the and aunt uncle'.split(' '));
const bare=w=>E.fold(w).replace(/[^\p{L}]/gu,'');
export function namesOf(chat,me){const N=new Map,mine=new Set(me.split(/\s+/).map(bare));for(const n of Object.keys(chat.who)){if(n===me||/^[+\d\s()-]+$/.test(n.replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,'')))continue;for(const w of n.split(/\s+/)){const b=bare(w);if(b.length<2||TITLE.has(b)||mine.has(b))continue;N.set(b,w)}}return N}
export const MASK='[…]';
const P=String.raw`\p{L}\p{M}\p{N}`;
export function scrub(t,names){const out=[];
 t=t.replace(/https?:\/\/\S+|www\.\S+/g,m=>{out.push(m);return MASK}).replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g,m=>{out.push(m);return MASK}).replace(/(^|\s)@[\w.]{2,}/g,(m,a)=>{out.push(m.trim());return a+MASK});
 t=t.replace(/[+(]?[\d٠-٩](?:[\s().-]?[\d٠-٩]){6,}/g,m=>{out.push(m);return MASK});
 // a name the writer is speaking to: "يا منى", "يا أم سارة", "Hi Jo,"
 t=t.replace(new RegExp(`([${P}]+)`,'gu'),(w)=>{let b=bare(w);if(names.has(b))return '\u0001'+w+'\u0002';for(const p of ['و','ل','ب','ف','ك'])if(b.startsWith(p)&&names.has(b.slice(1)))return '\u0001'+w+'\u0002';return w});
 t=t.replace(/[,،]?\s*(?:^|(?<=\s))يا\s+(?:(?:أم|ام|أبو|ابو|دكتور|دكتورة|أستاذ|أستاذة|خالة|عم)\s+)?\u0001([^\u0002]*)\u0002/gu,(m,w)=>{out.push(w);return ''});
 t=t.replace(/(?:(?:أم|ام|أبو|ابو)\s+)?\u0001([^\u0002]*)\u0002/gu,(m,w)=>{out.push(w);return MASK});
 return {t:t.replace(/[ \t]{2,}/g,' ').replace(/\s+([.,،!؟?])/g,'$1').trim(),out}}
export const forwarded=t=>/^\s*[*_"«(]*\s*(?:منقول|منقوول|كما وصلني|كما وردني|وصلني|fwd|forwarded|copied)(?![\p{L}\p{N}])/iu.test(t);
// ---- a copied page: what is a headline and what is the page around it
const WHEN=/^(?:(?:about |قبل |منذ )?[\d٠-٩]+\s*(?:minutes?|mins?|hours?|days?|weeks?|months?|m|h|d|دقيقة|دقائق|ساعة|ساعات|يوم|أيام|أسبوع|أسابيع|شهر|أشهر)(?:\s+ago)?|yesterday|today|just now|أمس|اليوم|الآن|(?:قبل|منذ)\s+(?:ساعة|ساعتين|يوم|يومين|أسبوع|أسبوعين|شهر|دقيقة|دقيقتين)|[\d٠-٩]{1,2}\s+\p{L}+(?:\s+[\d٠-٩]{4})?|\p{L}+\s+\d{1,2},?(?:\s+\d{4})?)\.?$/iu;
export function page(raw){const L=raw.replace(/\r/g,'').split('\n').map(s=>s.trim()).filter(Boolean);const n=new Map;L.forEach(l=>n.set(E.fold(l),(n.get(E.fold(l))||0)+1));
 const keep=[],left=[];for(const l of L){const w=l.split(/\s+/).length;const why=WHEN.test(l)?'when':/^(?:by|بقلم)\s/i.test(l)&&w<7?'by':w<4?'short':w<8&&n.get(E.fold(l))>2?'repeats':/·/.test(l)&&w<9?'menu':'';(why?left:keep).push(why?[why,l]:l)}return {keep,left}}
// looks like a page and not a list: many very short lines among longer ones
export const isPage=raw=>{const L=raw.split('\n').map(s=>s.trim()).filter(Boolean);const s=L.filter(l=>l.split(/\s+/).length<4).length;return L.length>=8&&s>L.length*.3&&s<L.length*.9};
export function rss(raw){if(!/<(?:rss|feed|rdf)/i.test(raw.slice(0,600)))return null;const g=(x,t)=>((x.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`,'i'))||[])[1]||'').replace(/<!\[CDATA\[|\]\]>/g,'').trim();return [...raw.matchAll(/<(item|entry)\b[\s\S]*?<\/\1>/gi)].map(([x])=>({t:g(x,'title').replace(new RegExp('\\s[-–]\\s'+g(x,'source').replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$'),''),s:g(x,'source'),u:g(x,'link')||(x.match(/<link[^>]*href="([^"]+)"/)||[])[1]||'',d:g(x,'pubDate')||g(x,'updated')}))}
// ---- small numbers written as words count as the number
const NUM={};'صفر|واحد واحده one|اتنين اثنين اثنان two|تلاته تلات ثلاثه ثلاث three|اربعه اربع four|خمسه خمس five|سته ست six|سبعه سبع seven|تمانيه تمن تمانه ثمانيه ثمان ثماني eight|تسعه تسع nine|عشره عشر ten'.split('|').forEach((g,i)=>g.split(' ').forEach(w=>NUM[w]=i));
export const numbers=t=>t.replace(/[\p{L}\p{M}]+/gu,w=>{const n=NUM[E.fold(w)];return n>1?String(n):w});
export {NUM};

// the first row of a table is headings when each cell is short, none is a number or an address, and some column under it is mostly numbers, or its words are far shorter
export function headed(R){if(R.length<3)return false;const h=R[0],b=R.slice(1);if(h.some(x=>!x.trim()||x.length>30||/[\d٠-٩]|https?:/.test(x)))return false;return h.some((x,c)=>{const v=b.map(r=>(r[c]||'').trim()).filter(Boolean);return v.length&&(v.filter(y=>/^[\d٠-٩.,\s$]+$|^https?:/.test(y)).length>v.length*.8||v.reduce((a,y)=>a+y.length,0)/v.length>x.length*3)})}
