(function(){
  "use strict";
  var KB = window.KNOWLEDGE || [];
  var messagesEl = document.getElementById("messages");
  var form = document.getElementById("chatForm");
  var input = document.getElementById("chatInput");
  var STORE_KEY = "mandi-sir-chat-v1";
  var PATH_KEY = "mandi-paths-v2";

  /* ════════ knowledge library ════════ */
  var CATEGORY = {
    "what-is-mandi":"teaching","scaling":"business","earn-while-learn":"learning",
    "dignity-of-labour":"story","tailor-to-professor":"story","real-customers":"business",
    "register-company":"business","failure":"learning","necklace-assignments":"teaching",
    "exams-value-creation":"learning","gandhi-nai-talimag":"story","student-testimonials":"learning"
  };
  var CAT_LABEL = {learning:"Learning", business:"Business", story:"His story", teaching:"Teaching"};
  var libGrid = document.getElementById("libGrid");
  var libEmpty = document.getElementById("libEmpty");
  var libSearch = document.getElementById("libSearch");
  var activeFilter = "all";

  function stripHtml(html){
    var d = document.createElement("div"); d.innerHTML = html; return d.textContent || "";
  }
  function renderLibrary(){
    var q = (libSearch.value || "").toLowerCase().trim();
    libGrid.innerHTML = "";
    var shown = 0;
    KB.forEach(function(e){
      var cat = CATEGORY[e.id] || "learning";
      if(activeFilter !== "all" && cat !== activeFilter) return;
      var hay = (e.topic + " " + e.keywords + " " + stripHtml(e.summary)).toLowerCase();
      if(q && hay.indexOf(q) === -1 && !q.split(/\s+/).some(function(w){ return hay.indexOf(w) > -1; })) return;
      shown++;
      var card = document.createElement("article"); card.className = "lib-card";
      var snippet = stripHtml(e.summary);
      if(snippet.length > 165) snippet = snippet.slice(0,165) + "…";
      card.innerHTML =
        '<span class="tag">'+CAT_LABEL[cat]+'</span>'+
        '<h3></h3><p></p>'+
        '<span class="src-count">✓ '+e.bullets.length+' linked sources</span>'+
        '<button class="btn btn-dark btn-sm ask-btn" type="button" data-q="">Ask &amp; read sources →</button>';
      card.querySelector("h3").textContent = e.topic;
      card.querySelector("p").textContent = snippet;
      card.querySelector(".ask-btn").setAttribute("data-q", e.topic);
      libGrid.appendChild(card);
    });
    libEmpty.hidden = shown !== 0;
  }
  if(libSearch){
    libSearch.addEventListener("input", renderLibrary);
    document.querySelectorAll(".fchip").forEach(function(ch){
      ch.addEventListener("click", function(){
        document.querySelectorAll(".fchip").forEach(function(c){ c.classList.remove("active"); });
        ch.classList.add("active"); activeFilter = ch.getAttribute("data-filter"); renderLibrary();
      });
    });
    renderLibrary();
  }

  /* ════════ learning paths: tabs + progress ════════ */
  var tabs = document.querySelectorAll(".tab");
  tabs.forEach(function(tab){
    tab.addEventListener("click", function(){
      tabs.forEach(function(t){ t.classList.remove("active"); t.setAttribute("aria-selected","false"); });
      tab.classList.add("active"); tab.setAttribute("aria-selected","true");
      document.querySelectorAll(".path-panel").forEach(function(p){ p.hidden = true; p.classList.remove("active"); });
      var panel = document.getElementById("panel-" + tab.getAttribute("data-tab"));
      if(panel){ panel.hidden = false; panel.classList.add("active"); }
    });
  });

  function loadPaths(){ try { return JSON.parse(localStorage.getItem(PATH_KEY)) || {}; } catch(e){ return {}; } }
  function savePaths(p){ try { localStorage.setItem(PATH_KEY, JSON.stringify(p)); } catch(e){} }
  function refreshPath(name){
    var ol = document.querySelector('.steps[data-path="'+name+'"]'); if(!ol) return;
    var boxes = ol.querySelectorAll('input[type="checkbox"]');
    var done = 0;
    boxes.forEach(function(b){ if(b.checked) done++; b.closest("li").classList.toggle("done", b.checked); });
    var pct = boxes.length ? Math.round(done/boxes.length*100) : 0;
    var bar = document.getElementById("bar-"+name);
    var pctEl = document.getElementById("pct-"+name);
    if(bar) bar.querySelector("span").style.width = pct + "%";
    if(pctEl) pctEl.textContent = pct + "% done" + (pct===100 ? " 🎉 Mandi completed!" : "");
  }
  document.querySelectorAll(".steps").forEach(function(ol){
    var name = ol.getAttribute("data-path");
    var saved = loadPaths()[name] || [];
    ol.querySelectorAll('input[type="checkbox"]').forEach(function(box, i){
      if(saved[i]) box.checked = true;
      box.addEventListener("change", function(){
        var state = loadPaths();
        state[name] = Array.prototype.map.call(ol.querySelectorAll('input[type="checkbox"]'), function(b){ return b.checked; });
        savePaths(state); refreshPath(name);
      });
    });
    refreshPath(name);
  });

  /* ════════ chat search ════════ */
  function tokens(s){ return String(s||"").toLowerCase().replace(/[^a-z0-9 ]/g," ").split(/\s+/).filter(Boolean); }
  function score(entry, qTokens){
    var set = {};
    tokens(entry.keywords + " " + entry.topic).forEach(function(t){ set[t] = (set[t]||0)+1; });
    var n = 0;
    qTokens.forEach(function(t){ if(set[t]) n += set[t]; });
    return n;
  }
  function answerFor(q){
    var qt = tokens(q);
    var best = null, bestScore = 0;
    KB.forEach(function(e){ var s = score(e, qt); if(s > bestScore){ bestScore = s; best = e; } });
    return bestScore > 0 ? best : null;
  }
  function fallbackHTML(){
    return '<p>I searched the Mandi Sir knowledge base and did not find a source-grounded answer for that yet — so I won’t invent one.</p>'+
      '<p>Try asking about <b>What is Mandi?</b>, <b>earn while you learn</b>, <b>dignity of labour</b>, his <b>tailor → professor</b> story, <b>real customers</b>, or <b>scaling a business</b>.</p>';
  }
  function escapeHtml(s){ return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }
  function scrollDown(){ messagesEl.scrollTop = messagesEl.scrollHeight; }

  function addUser(text){
    var d = document.createElement("div"); d.className = "msg user"; d.textContent = text;
    messagesEl.appendChild(d); scrollDown();
  }
  function addAssistant(q, entry){
    var wrap = document.createElement("div"); wrap.className = "msg assistant";
    var btn = document.createElement("button"); btn.className = "searched"; btn.type = "button";
    btn.setAttribute("aria-expanded","true");
    btn.innerHTML = '<span>📚 Checked his classes &amp; talks</span><span class="done">✓ Done</span>';
    var body = document.createElement("div"); body.className = "answer-body";
    body.innerHTML = '<p class="thinking">Searching podcasts, talks &amp; student reports…</p>';
    wrap.appendChild(btn); wrap.appendChild(body); messagesEl.appendChild(wrap); scrollDown();

    btn.addEventListener("click", function(){
      var hidden = body.style.display === "none";
      body.style.display = hidden ? "" : "none";
      btn.setAttribute("aria-expanded", hidden ? "true" : "false");
    });

    setTimeout(function(){
      if(!entry){
        body.innerHTML = fallbackHTML();
      } else {
        var bullets = entry.bullets.map(function(b){
          return '<li>'+b.text+' <a class="src" href="'+b.url+'" target="_blank" rel="noopener">('+escapeHtml(b.source)+')</a></li>';
        }).join("");
        body.innerHTML =
          '<p>'+entry.summary+'</p>'+
          '<h3>From the transcripts</h3><ul>'+bullets+'</ul>'+
          '<h3>Interpretation</h3><p>'+entry.interpretationHint+'</p>'+
          '<p style="color:var(--muted);font-size:.88rem">Made by students, inspired by his classes — not Mandi Sir himself. Full originals are linked above.</p>';
        var copyBtn = document.createElement("button");
        copyBtn.className = "copy-btn"; copyBtn.type = "button"; copyBtn.textContent = "⧉ Copy these notes";
        copyBtn.addEventListener("click", function(){
          var text = entry.topic + "\n\n" + stripHtml(entry.summary) + "\n\nSources:\n" +
            entry.bullets.map(function(b){ return "• " + b.text + " (" + b.source + ") " + b.url; }).join("\n") +
            "\n\nInterpretation: " + stripHtml(entry.interpretationHint);
          if(navigator.clipboard && navigator.clipboard.writeText){
            navigator.clipboard.writeText(text).then(function(){ copyBtn.textContent = "✓ Copied!"; setTimeout(function(){ copyBtn.textContent = "⧉ Copy these notes"; }, 1800); });
          }
        });
        body.appendChild(copyBtn);
      }
      scrollDown(); saveChat();
    }, 650);
  }
  function ask(q){
    q = String(q||"").trim(); if(!q) return;
    addUser(q); addAssistant(q, answerFor(q));
  }

  /* one delegated handler for every [data-q] button on the page:
     audience cards, path "Ask →", library cards, chat chips */
  document.addEventListener("click", function(ev){
    var el = ev.target.closest ? ev.target.closest("[data-q]") : null;
    if(!el) return;
    var q = el.getAttribute("data-q"); if(!q) return;
    ask(q);
    if(!el.classList.contains("chip-q")){
      document.getElementById("chat").scrollIntoView({behavior:"smooth"});
    }
  });

  form.addEventListener("submit", function(ev){
    ev.preventDefault(); var q = input.value; input.value = ""; ask(q);
  });
  document.getElementById("newChat").addEventListener("click", function(){
    try { localStorage.removeItem(STORE_KEY); } catch(e){}
    messagesEl.innerHTML = '<div class="msg assistant intro-msg"><p>Fresh mandi, fresh start 🙏 Ask about Mandi Sir\'s ideas — e.g. <button class="chip-q" data-q="scaling a business">scaling a business</button> <button class="chip-q" data-q="What is Mandi?">What is Mandi?</button></p></div>';
    input.focus();
  });

  /* ════════ persistence ════════ */
  function saveChat(){
    try {
      var items = [];
      messagesEl.querySelectorAll(".msg").forEach(function(m){
        if(m.classList.contains("user")) items.push({role:"user", text:m.textContent});
        else if(!m.classList.contains("intro-msg")) items.push({role:"assistant", html:m.innerHTML});
      });
      localStorage.setItem(STORE_KEY, JSON.stringify(items.slice(-30)));
    } catch(e){}
  }
  function restoreChat(){
    try {
      var raw = localStorage.getItem(STORE_KEY); if(!raw) return;
      var items = JSON.parse(raw); if(!items.length) return;
      var intro = messagesEl.querySelector(".intro-msg"); if(intro) intro.remove();
      items.forEach(function(it){
        var d = document.createElement("div");
        if(it.role === "user"){ d.className = "msg user"; d.textContent = it.text; }
        else { d.className = "msg assistant"; d.innerHTML = it.html; }
        messagesEl.appendChild(d);
      });
      messagesEl.querySelectorAll(".searched").forEach(function(btn){
        btn.addEventListener("click", function(){
          var b = btn.nextElementSibling; if(!b) return;
          var hidden = b.style.display === "none";
          b.style.display = hidden ? "" : "none";
          btn.setAttribute("aria-expanded", hidden ? "true" : "false");
        });
      });
      scrollDown();
    } catch(e){}
  }
  restoreChat();

  /* ════════ Telugu toggle ════════ */
  var te = false;
  function setLang(toTe){
    te = toTe;
    document.querySelectorAll("[data-en]").forEach(function(el){
      el.textContent = toTe ? el.getAttribute("data-te") : el.getAttribute("data-en");
    });
    document.documentElement.lang = toTe ? "te" : "en";
    var lbl = document.getElementById("langLabel");
    if(lbl) lbl.textContent = toTe ? "English" : "తెలుగు";
  }
  ["langToggle","langToggle2"].forEach(function(id){
    var el = document.getElementById(id);
    if(el) el.addEventListener("click", function(){ setLang(!te); });
  });
})();
