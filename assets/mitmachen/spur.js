(() => {
  "use strict";
  if (document.location.protocol === "file:" && !document.querySelector(".inline-demo")) {
    document.querySelectorAll('a[href^="./"]').forEach(link => link.setAttribute("href","index.html"+link.hash));
  }
  const byId=id=>document.getElementById(id);
  const search=createSpurSearch(spurIndex);
  const form=byId("search-form"), input=byId("memory"), status=byId("status");
  const clues=byId("clues"), results=byId("matches"), follow=byId("follow");
  const fragments=[], answers=[], skipped=[];
  const prompts={
    decade:"Aus welchem Jahrzehnt war die Folge?",
    group:"Zu welcher Reihe gehörte sie?",
    theme:"Welches Thema passt am ehesten?",
    character:"Erinnerst du dich an eine dieser Figuren?",
    author:"Wer hat die Geschichte geschrieben?",
    secondary:"Welches Detail kommt dir bekannt vor?",
    speaker:"Welche Stimme hast du im Ohr?",
    numberRange:"Weißt du ungefähr die Folgennummer?"
  };
  function element(tag,text,cls) {
    const node=document.createElement(tag);
    if(text) node.textContent=text;
    if(cls) node.className=cls;
    return node;
  }
  function button(label,fn,cls) {
    const b=element("button",label,cls);
    b.type="button";
    b.addEventListener("click",fn);
    return b;
  }
  function clearQuestions(){
    answers.length=skipped.length=0;
  }
  function showClue(value,list,index) {
    const b=button(value+" ×",()=>{
      list.splice(index,1);
      if(list===fragments)clearQuestions();
      else skipped.length=0;
      render();
      input.focus();
    },"clue");
    b.setAttribute("aria-label","Hinweis entfernen – "+value);
    clues.append(b);
  }
  function evidenceFor(hit) {
    const typed=fragments.join(" ").match(/[\p{L}\p{M}0-9]+/gu)||[];
    return hit.evidence.map(t=>typed.find(w=>w.toLowerCase().replaceAll("ß","ss").normalize("NFD")
      .replace(/[\u0300-\u036f]/g,"")===t)).filter(Boolean);
  }
  function showHit(hit,i) {
    const item=hit.item;
    const li=element("li");
    const facts=[item.label,item.year,item.minutes && item.minutes+" Min."].filter(Boolean);
    li.append(element("p",facts.join(" · "),"meta"),element("h3",item.title));
    const evidence=evidenceFor(hit);
    if(evidence.length) li.append(element("p","Im Titel oder Klappentext gefunden – "+evidence.join(", "),"why"));
    results.append(li);
  }
  function updateAnswer(action) {
    action();
    render();
    const target=follow.hidden ? byId("suggestions") : byId("question");
    target.focus({preventScroll:true});
    target.scrollIntoView({block:"nearest"});
  }
  function render() {
    const active=fragments.length>0;
    clues.replaceChildren();
    results.replaceChildren();
    byId("choices").replaceChildren();
    status.textContent="";
    follow.hidden=true;
    byId("examples").hidden=active;
    byId("clear").hidden=byId("suggestions").hidden=clues.hidden=!active;
    byId("submit").textContent=active?"Hinweis ergänzen":"Folge finden";
    byId("prompt").textContent=active?"Was weißt du noch?":"Woran erinnerst du dich?";
    input.placeholder=active?"Ort, Figur, Jahrzehnt …":"Auf dem Schrottplatz schreit etwas …";
    form.hidden=fragments.length>=8;
    if(!active)return;
    fragments.forEach((v,i)=>showClue(v,fragments,i));
    answers.forEach((a,i)=>showClue(a.value,answers,i));
    const {hits,question}=search(fragments,answers,skipped);
    const top=hits.slice(0,3);
    byId("suggestions").hidden=!hits.length;
    if(!hits.length){
      status.textContent="Keine passende Spur. Entferne einen Hinweis oder versuche es mit anderen Worten.";
      return;
    }
    byId("matches-title").textContent=top.length===1?"Eine mögliche Folge":"Diese Folgen könnten passen";
    top.forEach(showHit);
    status.textContent=(top.length===1?"Ein Vorschlag":"Erster Vorschlag von "+top.length)+" – "+top[0].item.label+" · "+top[0].item.title;
    if(!question)return;
    follow.hidden=false;
    const {field,options}=question;
    byId("question").textContent=prompts[field];
    for(const value of options) {
      byId("choices").append(button(value,()=>updateAnswer(()=>answers.push({field,value}))));
    }
    byId("choices").append(button("Weiß ich nicht",()=>updateAnswer(()=>skipped.push(field)),"skip-question"));
  }
  function add(text){
    const value=text.trim().replace(/\s+/g," ");
    if(!/[\p{L}0-9]/u.test(value)){
      status.textContent="Gib einen Hinweis oder eine Folgennummer ein.";
      input.focus();
      return;
    }
    if(fragments.some(s=>s.toLowerCase()===value.toLowerCase())){
      status.textContent="Diese Spur hast du schon eingegeben.";
      input.select();
      return;
    }
    if(fragments.length>=8)return;
    fragments.push(value);
    input.value="";
    skipped.length=0;
    render();
    input.blur();
    // Die eingebettete Karte schließt ihre Kopfzeile mit ein.
    const card=byId("karte-spurensuche")||byId("search-card");
    card.scrollIntoView({block:"start"});
  }
  form.addEventListener("submit",event=>{event.preventDefault();add(input.value);});
  byId("examples").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>add(b.textContent)));
  byId("clear").addEventListener("click",()=>{
    fragments.length=0;
    clearQuestions();
    input.value="";
    render();
    input.focus();
  });
  render();
  byId("unavailable").hidden=true;
  byId("search-ui").hidden=false;
})();
