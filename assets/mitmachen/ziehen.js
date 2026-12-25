(() => {
  "use strict";
  // In der Finder-Vorschau führt ein Ordnerlink sonst zur Dateiliste.
  if (document.location?.protocol === "file:" && !document.querySelector(".inline-demo")) {
    document.querySelectorAll('a[href^="./"]').forEach(link => {
      link.setAttribute("href", "index.html" + link.hash);
    });
  }
  const list = JSON.parse(document.getElementById("folgen").textContent);
  const limit = document.getElementById("limit");
  const button = document.getElementById("draw");
  const tape = document.querySelector(".tape");
  const label = document.getElementById("number");
  const heading = document.getElementById("result");
  const duration = document.getElementById("duration");
  let remaining = [];
  let previous;

  function draw() {
    // Mische einen neuen Stapel erst, wenn alle passenden Folgen gezogen wurden.
    if (!remaining.length) {
      remaining = list.filter(row => !Number(limit.value) || row[2] <= Number(limit.value));
      for (let i = remaining.length - 1; i > 0; --i) {
        const j = Math.floor(Math.random() * (i + 1));
        [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
      }
      const last = remaining.length - 1;
      if (last > 0 && remaining[last][0] === previous) {
        const swap = Math.floor(Math.random() * last);
        [remaining[swap], remaining[last]] = [remaining[last], remaining[swap]];
      }
    }
    const [number, title, minutes] = remaining.pop();
    previous = number;
    label.textContent = "Folge " + number;
    heading.textContent = title;
    duration.textContent = minutes + " Minuten";
    button.textContent = "Andere Folge ziehen";
    document.querySelector(".tape-id").textContent = String(number).padStart(3, "0");
    if (tape.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      tape.animate([{transform:"translateY(-9px) rotate(3deg)"},{transform:"rotate(-5deg)"}], {duration:330,easing:"ease-out"});
    }
  }

  limit.addEventListener("change", () => { remaining = []; draw(); });
  button.addEventListener("click", draw);
  document.getElementById("controls").hidden = false;
  draw();
})();
