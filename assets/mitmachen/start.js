(() => {
  "use strict";
  // Die Navigation bleibt bei echten Sprungmarken, auch in der Dateivorschau.
  const menu=document.querySelector(".bar-m .menu");
  menu?.addEventListener("click",event=>{
    if(event.target.closest("a"))menu.open=false;
  });
  document.addEventListener("keydown",event=>{
    if(event.key==="Escape" && menu?.open){
      menu.open=false;
      menu.querySelector("summary").focus();
    }
  });

  const scripts={
    spurensuche:["katalog","suche","spur"],
    zufallsakte:["ziehen"]
  };
  function load(name){
    return new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.src="assets/mitmachen/"+name+".js";
      script.onload=resolve;
      script.onerror=reject;
      document.head.append(script);
    });
  }

  for(const link of document.querySelectorAll("a[data-demo]")){
    const key=link.dataset.demo;
    const panel=document.getElementById("karte-"+key);
    const body=panel.querySelector(".demo-body");
    const loading=panel.querySelector(".demo-loading");
    const trigger=document.createElement("button");
    trigger.className=link.className;
    trigger.type="button";
    trigger.setAttribute("aria-controls",panel.id);
    trigger.setAttribute("aria-expanded","false");
    trigger.textContent=link.textContent;
    link.replaceWith(trigger);

    let pending;
    async function prepare(){
      try {
        for(const name of scripts[key])await load(name);
        if(panel.querySelector(key==="spurensuche"?"#search-ui":"#controls").hidden)throw new Error();
        loading.hidden=true;
        body.hidden=false;
      } catch {
        loading.textContent="Die Karte konnte nicht geladen werden. ";
        link.className="";
        link.textContent="Eigene Seite öffnen";
        loading.append(link);
      }
    }
    function close(){
      panel.hidden=true;
      trigger.setAttribute("aria-expanded","false");
      trigger.focus({preventScroll:true});
      trigger.scrollIntoView({block:"nearest"});
    }
    trigger.addEventListener("click",async()=>{
      if(!panel.hidden){close();return;}
      panel.hidden=false;
      trigger.setAttribute("aria-expanded","true");
      panel.focus({preventScroll:true});
      pending??=prepare();
      await pending;
      if(panel.hidden||document.activeElement!==panel)return;
      if(key==="spurensuche"&&!body.hidden&&!panel.querySelector("#search-form").hidden){
        panel.querySelector("#memory").focus({preventScroll:true});
      }
      panel.scrollIntoView({block:panel.offsetHeight>window.innerHeight-110?"start":"nearest"});
    });
    panel.querySelector(".demo-close").addEventListener("click",close);
    panel.addEventListener("keydown",event=>{
      if(event.key==="Escape"&&!event.defaultPrevented){event.preventDefault();close();}
    });
  }
})();
