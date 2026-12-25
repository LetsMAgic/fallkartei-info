/* Lokale Portierung von MemorySearch und SpurEngine.memoryQuestion (iOS 97).
   Nur öffentliche Katalogmerkmale. Keine Übertragung von Suchtext. */
function createSpurSearch(data) {
  "use strict";
  const {groups,weights} = data;
  const stop = new Set(data.stop), common = new Set(data.common), names = new Set(data.names);
  const fields = ["decade","group","theme","character","author","secondary","speaker","numberRange"];
  const generic = new Set("justus peter bob erzahler junge madchen mann frau sprecher stimme kind kinder polizist polizistin".split(" "));
  const norm = s => s.toLowerCase().replaceAll("ß","ss").normalize("NFD")
    .replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
  const tokens = s => [...new Set(norm(s)
    .replace(/\bgedachtnis (?:verloren|verliert|verlieren)\b|\b(?:verliert|verlor) (?:sein |ihr |das )?gedachtnis\b|\bweiss nicht mehr wer (?:er|sie) ist\b/g,"gedachtnisverlust")
    .replace(/\bletzte[nr]? willen\b|\bletzter wille\b/g,"testament")
    .replace(/\bhinter gittern\b/g,"gefangnis").replace(/\bals geisel genommen\b|\bgekidnappt\b/g,"entfuhrt")
    .replace(/\bbobs\b/g,"bob").replace(/\bpeters\b/g,"peter")
    .split(" ").filter(t=>t.length>=3 && !stop.has(t)))].slice(0,24);
  const vocabulary = new Set();
  const rows = data.rows.map(item=>{
    const f=item.fields.map(s=>s.split(" ").filter(Boolean));
    for (const words of f) for(const w of words) vocabulary.add(w);
    return {...item,fields:f,scenes:item.scenes.map(s=>s.split(" ")),titleTerms:tokens(item.title)};
  });
  const related = t => groups.find(g=>g.includes(t));
  function close(a,b) {
    if (Math.min(a.length,b.length)<5 || Math.abs(a.length-b.length)>1) return false;
    if (a.length>b.length) [a,b]=[b,a];
    let i=0;
    while (i<a.length && a[i]===b[i]) ++i;
    if (i===a.length) return true;
    if (a.length<b.length) return a.slice(i)===b.slice(i+1);
    return a.slice(i+1)===b.slice(i+1) ||
      (a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2));
  }
  function inflection(a,b) {
    return Math.min(a.length,b.length)>=5 && Math.abs(a.length-b.length)<=2 && (a.startsWith(b)||b.startsWith(a));
  }
  // Score one vocabulary item once per query term, not once per occurrence.
  function matches(term,query) {
    const exact=related(term);
    const near=exact ? null : groups.find(g=>g.some(v=>close(v,term)));
    const scores=new Map([[term,1]]);
    for (const other of query) {
      if(term!==other && term.length>=4 && other.length>=4 && !common.has(other)){
        scores.set(term+other,.88); scores.set(other+term,.88);
      }
    }
    for (const word of exact||[]) if(!scores.has(word)) scores.set(word,.82);
    for (const word of near||[]) if(!scores.has(word)) scores.set(word,.7);
    if(term.length>=5) for(const w of vocabulary) {
      if(scores.has(w)) continue;
      if(inflection(term,w)) scores.set(w,.7);
      else if(close(term,w)) scores.set(w,.52);
    }
    return scores;
  }
  const facets={thema:"theme",nebenthema:"secondary",figur:"character",charakter:"character",
    autor:"author",von:"author",sprecher:"speaker",skript:"script",sammlung:"group",epoche:"era",
    jahrzehnt:"decade",nummernbereich:"numberRange"};
  const collections={hauptreihe:"Hauptreihe",specials:"Specials",neuvertonungen:"Neuvertonungen",archiv:"Archiv"};
  function filterFor(s) {
    let m;
    if(Object.hasOwn(collections,s)) return ["group",x=>x.facets.group?.includes(collections[s])];
    if((m=s.match(/^(?:folge |nummer |nr )?(\d{1,3})(?: bis (\d{1,3}))?$/)))
      return ["numberRange",x=>x.main && x.id>=+m[1] && x.id<=+(m[2]||m[1])];
    if((m=s.match(/^(?:aus den |in den |jahrzehnt )?((?:19|20)?\d0)ern?(?: jahren)?$/))){
      const n=+m[1],y=n>=100?n:n+(n<=30?2000:1900);
      return ["decade",x=>x.year>=y && x.year<y+10];
    }
    if((m=s.match(/^(?:(vor|nach|jahr|erscheinungsjahr|aus dem jahr|erschienen) )?((?:19|20)\d\d)(?: erschienen)?$/)))
      return ["decade",x=>x.year && (m[1]==="vor"?x.year<+m[2]:m[1]==="nach"?x.year>+m[2]:x.year===+m[2])];
    if((m=s.match(/^(?:laufzeit )?(unter|uber|kurzer als|langer als|maximal|mindestens|hochstens|bis zu|genau)? *(\d+) (?:minuten|min|stunde|stunden|std)$/))){
      const d=+m[2]*(/std|stunde/.test(s)?60:1);
      return ["duration",x=>x.minutes>0 && ({unter:x.minutes<d,"kurzer als":x.minutes<d,uber:x.minutes>d,
        "langer als":x.minutes>d,maximal:x.minutes<=d,hochstens:x.minutes<=d,"bis zu":x.minutes<=d,
        mindestens:x.minutes>=d}[m[1]] ?? x.minutes===d)];
    }
    if(s.startsWith("titel ")) return ["title",x=>norm(x.title)===s.slice(6)];
    const [key,...tail]=s.split(" ");
    let field=Object.hasOwn(facets,key)?facets[key]:null;
    const value=tail.join(" ").replace(/^von /,"");
    if(!value) return null;
    const check=(v,f)=>norm(v)===value || (value.length>=4 &&
      (f==="character"?norm(v).split(" ").includes(value):["author","speaker","script"].includes(f)&&norm(v).endsWith(" "+value)));
    if(key==="mit" || key==="von"){
      const possible=(key==="mit"?["character","speaker"]:["author"]).filter(f=>rows.some(x=>x.facets[f]?.some(v=>check(v,f))));
      if(possible.length!==1) return null;
      field=possible[0];
    }
    return field ? [field,x=>x.facets[field]?.some(v=>check(v,field))] : null;
  }

  function question(hits,excluded) {
    const n=hits.length;
    if(n<2) return null;
    let best=null, gain=0;
    for(const field of fields) {
      if(excluded.has(field)) continue;
      const counts=new Map();
      for(const {item} of hits) for(const v of item.facets[field]||[]){
        if(field==="character" && generic.has(norm(v))) continue;
        counts.set(v,(counts.get(v)||0)+1);
      }
      const values=[...counts].filter(([,c])=>c<n).map(([v,c])=>({v,split:Math.min(c,n-c)}))
        .sort((a,b)=>b.split-a.split || (a.v<b.v?-1:a.v>b.v?1:0));
      if(values.length && values[0].split>gain){
        gain=values[0].split;
        best={field,options:values.slice(0,4).map(x=>x.v)};
      }
    }
    return best;
  }

  function rank(parts,answers,excluded) {
    const accepted=answers.map(a=>x=>x.facets[a.field]?.includes(a.value));
    const negative=[],softChecks=[],plot=[],certain=new Set();
    function include([field,fn],soft=false) {
      excluded.add(field);
      if(field==="decade") excluded.add("era");
      (soft?softChecks:accepted).push(fn);
    }
    function exclude(s){
      const filter=filterFor(s);
      if(filter){excluded.add(filter[0]);accepted.push(x=>!filter[1](x));return;}
      const terms=tokens(s);
      if(!terms.length) return;
      accepted.push(x=>!x.facets.character?.some(v=>norm(v)===s || (s.length>=4 && norm(v).split(" ").includes(s))));
      negative.push(x=>[...x.scenes,x.fields[3]].some(words=>terms.every(t=>words.includes(t))));
    }
    function clause(s,soft){
      if(!s) return;
      const direct=filterFor(s);
      if(direct) {include(direct,soft);return;}
      const pieces=s.split(" und ");
      if(pieces.length>1 && pieces.some(filterFor)){pieces.forEach(p=>clause(p,soft));return;}
      if(/^(?:noch )?nicht gehort$|^schon gehort$|^mit (?:plus|super|minus|neutral) bewertet$/.test(s)){
        accepted.push(()=>false);return;
      }
      const bounds=s.replace(/^nicht (?:langer|mehr) als /,"hochstens ").replace(/^nicht (?:kurzer|weniger) als /,"mindestens ");
      if(bounds!==s && filterFor(bounds)){include(filterFor(bounds),soft);return;}
      if(s.startsWith("weder ")){s.slice(6).split(" noch ").forEach(exclude);return;}
      const contrast=s.match(/^nicht (.+) sondern (.+)$/);
      if(contrast){exclude(contrast[1]);clause(contrast[2],soft);return;}
      const absent=s.match(/^(.+) (?:(?:kommt|kam) nicht vor|(?:war|ist) nicht (?:dabei|in der folge))$/);
      if(absent){exclude(absent[1]);return;}
      // Ein Satz wie „auf der Ranch kein Kontakt zur Außenwelt“ ist eine Erinnerung.
      s=s.replace(/^(?:da war|da gab es|es gab|es war) (?=kein|nicht|ohne)/,"");
      const neg=s.match(/^(?:(.*?) )?ohne (.+)$/);
      if(neg){
        const [tail,positive]=neg[2].split(" aber ");
        tail.split(/ (?:und|oder) /).forEach(exclude);
        if(positive)clause(positive,soft);
        s=neg[1]||"";
      }
      if(/^(?:kein(?:e|en|em|er|es)?|nicht) /.test(s)&&!s.startsWith("nicht mehr ")){
        s.slice(s.indexOf(" ")+1).split(/ (?:und|oder) /).forEach(exclude);return;
      }
      s=s.replace(/\bfolge (\d{1,3})\b/g,(_,n)=>{include(["numberRange",x=>x.main&&x.id===+n],soft);return " ";});
      const terms=tokens(s);
      if(!terms.length)return;
      if(!soft) terms.forEach(t=>certain.add(t));
      plot.push({terms,joined:s.includes(" und ")});
    }
    for(const part of parts) {
      const cleaned=part.replace(/^(?:(?:ich )?(?:glaube|denke|vermute|meine)(?: dass)?|vielleicht|vermutlich|wahrscheinlich|eventuell|konnte sein(?: dass)?|musste) /,"");
      clause(cleaned,part!==cleaned);
    }
    const query=[...new Set(plot.flatMap(x=>x.terms))].slice(0,24);
    if(!query.length && !accepted.length && !softChecks.length)return [];
    const candidates=rows.filter(x=>accepted.every(f=>f(x)));
    const weight=x=>(negative.some(fn=>fn(x)) ? .40 : 1)*(softChecks.some(fn=>fn(x))?1.25:1);
    if(!query.length)return candidates.map(item=>({item,score:weight(item),evidence:[]}));
    const strengths=new Map(),importance=new Map(),supported=[];
    const stats=new Map(rows.map(x=>[x,{strong:new Set(),scores:new Map()}]));
    for(const t of query){
      const lookup=matches(t,query);
      strengths.set(t,lookup);
      let freq=0;
      for(const x of rows){
        let max=0,solid=false;
        x.fields.forEach((words,i)=>{
          for(const word of words){
            const strength=lookup.get(word);
            if(!strength)continue;
            if(strength>=.7) solid=true;
            max=Math.max(max,strength*weights[i]);
          }
        });
        if(solid){freq++;if(!common.has(t))stats.get(x).strong.add(t);}
        if(max)stats.get(x).scores.set(t,max);
      }
      importance.set(t,(certain.has(t)?1:.65)*(common.has(t) ? .2 : 1+Math.log((rows.length+1)/(freq+1))));
      if(certain.has(t)&&!common.has(t)&&freq)supported.push(t);
    }
    const sum=ts=>ts.reduce((a,t)=>a+(importance.get(t)||0),0);
    const families=ts=>new Set(ts.map(t=>related(t)?.[0]||t)).size;
    const familyCount=families(supported), out=[];
    for(const item of candidates){
      const {strong,scores}=stats.get(item);
      let score=0;
      for(const [t,b] of scores)score+=b*importance.get(t);
      if(!strong.size && !(query.length===1 && !common.has(query[0]) && score>=4))continue;
      const rewarded=new Set(),context=new Set();
      const scenes=item.scenes.map(words=>{
        const found=new Set();
        for(const t of strong) if(words.some(w=>strengths.get(t).get(w)>=.7))found.add(t);
        return {words,found};
      });
      for(const {terms} of plot){
        const distinct=terms.filter(t=>strong.has(t));
        if(scenes.some(s=>distinct.filter(t=>s.found.has(t)).length>=2)) distinct.forEach(t=>rewarded.add(t));
        const actors=terms.filter(t=>names.has(t));
        if(actors.length) for(const t of distinct) if(scenes.some(s=>s.found.has(t)&&actors.some(a=>s.words.includes(a))))context.add(t);
      }
      if(plot.length>1) {
        const most=scenes.reduce((a,b)=>a.size>=b.found.size?a:b.found,new Set());
        if(most.size>=2) most.forEach(t=>rewarded.add(t));
      }
      score+=3*sum([...rewarded])+7*sum([...context]);
      const title=item.titleTerms;
      if(title.length && plot.some(({terms})=>terms.length===title.length&&terms.every((t,i)=>t===title[i]||close(t,title[i])||inflection(t,title[i])))) score+=20*sum(title);
      if(familyCount>1 && (plot.length>1||plot.some(p=>p.joined)))score*=.1+.9*families(supported.filter(t=>strong.has(t)))/familyCount;
      const evidence=query.filter(t=>certain.has(t)&&!common.has(t)&&item.fields.slice(0,2).some(f=>f.includes(t))).slice(0,3);
      out.push({item,score:score*weight(item),evidence});
    }
    const best=out.reduce((m,h)=>Math.max(m,h.score),0);
    return out.filter(h=>h.score>=Math.max(7,best*.38));
  }

  return function search(fragments, answers=[], skipped=[]) {
    const excluded=new Set([...skipped,...answers.map(a=>a.field)]);
    let branches=[[]];
    for(const raw of fragments.slice(0,8)){
      const part=norm(raw.slice(0,240).replace(/(\d)\s*[-–—]\s*(?=\d)/g,"$1 bis "));
      const choices=/^(?:kein(?:e|en|em|er|es)?|nicht) |\bohne /.test(part)?[part]:part.replace(/^entweder /,"").split(" oder ").filter(Boolean).slice(0,6);
      if(choices.length)branches=branches.flatMap(b=>choices.map(c=>[...b,c])).slice(0,12);
    }
    const sorted=branches.flatMap(parts=>rank(parts,answers,excluded)).sort((a,b)=>b.score-a.score || a.item.id-b.item.id);
    const seen=new Set(),hits=[];
    for(const h of sorted){
      if(!seen.has(h.item.story)){seen.add(h.item.story);hits.push(h);}
      if(hits.length===40)break;
    }
    return {hits,question:question(hits,excluded)};
  };
}
if(typeof module!=="undefined") module.exports=createSpurSearch;
