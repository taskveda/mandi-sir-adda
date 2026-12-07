/* ════════════════════════════════════════════════════════════════
   MANDI SIR BRAIN — right-side AI bot
   Mimics Dr. Prasad Teegalapally's DOCUMENTED teaching method
   (measure like a tailor → fit to the learner → test in a real
   market → debrief), using the same source-grounded knowledge
   base as the main assistant. It never claims to be Mandi Sir,
   and never presents invented lines as his quotes.
   ════════════════════════════════════════════════════════════════ */
(function(){
  "use strict";
  var KB = window.KNOWLEDGE || [];
  var fab = document.getElementById("brainFab");
  var panel = document.getElementById("brainPanel");
  var closeBtn = document.getElementById("brainClose");
  var msgs = document.getElementById("brainMessages");
  var form = document.getElementById("brainForm");
  var input = document.getElementById("brainInput");
  var STORE = "mandi-brain-chat-v1";
  if(!fab || !panel) return;

  var stepEls = {};
  panel.querySelectorAll("[data-step]").forEach(function(s){ stepEls[s.getAttribute("data-step")] = s; });
  function setStep(name){
    Object.keys(stepEls).forEach(function(k){ stepEls[k].classList.toggle("on", k === name); });
  }
  function clearSteps(){ setStep(""); }

  /* ── open / close ── */
  var lastFocus = null;
  function openBrain(){
    lastFocus = document.activeElement;
    panel.classList.add("open"); fab.classList.add("open");
    panel.setAttribute("aria-hidden","false"); fab.setAttribute("aria-expanded","true");
    document.body.classList.add("brain-open");
    setTimeout(function(){ input.focus(); }, 250);
  }
  function closeBrain(){
    panel.classList.remove("open"); fab.classList.remove("open");
    panel.setAttribute("aria-hidden","true"); fab.setAttribute("aria-expanded","false");
    document.body.classList.remove("brain-open");
    if(lastFocus && lastFocus.focus) lastFocus.focus();
  }
  fab.addEventListener("click", function(){
    panel.classList.contains("open") ? closeBrain() : openBrain();
  });
  closeBtn.addEventListener("click", closeBrain);
  document.addEventListener("keydown", function(e){
    if(e.key === "Escape" && panel.classList.contains("open")) closeBrain();
  });

  /* ── search (same KB, independent small scorer) ── */
  function tokens(s){ return String(s||"").toLowerCase().replace(/[^a-z0-9 ]/g," ").split(/\s+/).filter(Boolean); }
  function answerFor(q){
    var qt = tokens(q), best = null, bestScore = 0;
    KB.forEach(function(e){
      var set = {};
      tokens(e.keywords + " " + e.topic).forEach(function(t){ set[t] = (set[t]||0)+1; });
      var n = 0; qt.forEach(function(t){ if(set[t]) n += set[t]; });
      if(n > bestScore){ bestScore = n; best = e; }
    });
    return bestScore > 0 ? best : null;
  }
  function escapeHtml(s){ return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }
  function scrollDown(){ msgs.scrollTop = msgs.scrollHeight; }

  /* ── Mandi Sir "brain" response style ──
     1. Measure: acknowledge & tailor the fit to who they are
     2. Fit: the grounded lesson (paraphrase, sourced)
     3. Market test: what his sources actually say
     4. Homework: ONE small doable action today (labelled guidance)
     5. Debrief question: ends by asking, like his classroom        */
  var OPENERS = [
    "Come, let’s measure properly first — like a tailor, I won’t cut the cloth before I understand the person. Here is the fit for you:",
    "Good. Now listen carefully — in the mandi, learning begins only when theory meets a real customer. Fitted to your question, the lesson is this:",
    "See, this is exactly why the market is the best classroom. Let me fit Mandi Sir’s idea to your situation:",
    "Arre, very good question. A tailor fits the garment to the body — so let me fit this lesson to you, not give you ready-made advice:"
  ];
  var CLOSERS = {
    business: "So tell me honestly — what is the one assumption you will test with a real customer this week?",
    learning: "Now your turn: what is the smallest thing you can actually do today, before evening?",
    story: "That is why his story matters — the lesson was earned, not read. Which part of it speaks to your life today?",
    teaching: "And if you taught this tomorrow, what would your students sell, to whom, in the real market?"
  };
  var CAT_OF = {
    "scaling":"business","real-customers":"business","register-company":"business",
    "dignity-of-labour":"story","tailor-to-professor":"story","gandhi-nai-talimag":"story",
    "what-is-mandi":"teaching","necklace-assignments":"teaching"
  };
  var openerIdx = 0;

  function brainHTML(q, entry){
    if(!entry){
      return '<p><b>Measure first.</b> I searched Mandi Sir’s documented ideas and I don’t have a sourced answer for that exact question — and a good tailor doesn’t guess the measurement.</p>'+
        '<p>Help me fit it better: <b>who is your customer, what do you want to offer, and what is stopping you?</b> Or try one of these — <i>earn with ₹100 a day, what is Mandi, scaling a business, I fear failure</i>.</p>'+
        '<div class="homework"><b>📏 Your homework, right now:</b> write one sentence — “I will offer ___ to ___ this week, and learn ___ from their answer.” That sentence is your measurement.</div>'+
        '<p class="closing">Tell me that sentence, and I’ll fit the next step to you.</p>';
    }
    var cat = CAT_OF[entry.id] || "learning";
    var opener = OPENERS[openerIdx++ % OPENERS.length];
    var bullets = entry.bullets.slice(0,2).map(function(b){
      return '<li>'+b.text+' <a class="src" href="'+b.url+'" target="_blank" rel="noopener">('+escapeHtml(b.source)+')</a></li>';
    }).join("");
    return '<p>'+escapeHtml(opener)+'</p>'+
      '<p>'+entry.summary+'</p>'+
      '<h4>🧺 What his classroom actually teaches</h4><ul>'+bullets+'</ul>'+
      '<div class="homework"><b>✂️ Your mandi homework today:</b> '+entry.interpretationHint+'</div>'+
      '<p class="closing">'+(CLOSERS[cat] || CLOSERS.learning)+'</p>'+
      '<p class="brain-src">In Mandi Sir’s teaching style, from public talks &amp; papers — paraphrased with sources above. Made by students, inspired by his method — not Mandi Sir himself.</p>';
  }

  var THINKING = ["📏 Measuring your question…","✂️ Fitting it to you, tailor-style…","🧺 Checking the mandi — real customers, real prices…","📝 Preparing your debrief homework…"];
  function askBrain(q){
    q = String(q||"").trim(); if(!q) return;
    var u = document.createElement("div"); u.className = "brain-msg user"; u.textContent = q;
    msgs.appendChild(u); scrollDown();

    var bot = document.createElement("div"); bot.className = "brain-msg bot";
    var think = document.createElement("p"); think.className = "brain-thinking"; msgs.appendChild(bot); bot.appendChild(think);
    scrollDown();

    var steps = ["measure","fit","sell","debrief"], i = 0;
    setStep(steps[0]); think.textContent = THINKING[0];
    var iv = setInterval(function(){
      i++;
      if(i < steps.length){ setStep(steps[i]); think.textContent = THINKING[i]; }
    }, 450);

    var entry = answerFor(q);
    setTimeout(function(){
      clearInterval(iv); setStep("debrief");
      bot.innerHTML = brainHTML(q, entry);
      scrollDown(); saveBrain();
      setTimeout(clearSteps, 1600);
    }, 1900);
  }

  /* delegated prompt buttons (also catch ones restored later) */
  msgs.addEventListener("click", function(ev){
    var b = ev.target.closest ? ev.target.closest("[data-bq]") : null;
    if(b) askBrain(b.getAttribute("data-bq"));
  });
  form.addEventListener("submit", function(ev){
    ev.preventDefault(); var q = input.value; input.value = ""; askBrain(q);
  });

  /* ── persistence (this browser only) ── */
  function saveBrain(){
    try {
      var items = [];
      msgs.querySelectorAll(".brain-msg").forEach(function(m){
        if(m.classList.contains("user")) items.push({role:"user", text:m.textContent});
        else if(!m.classList.contains("brain-intro")) items.push({role:"bot", html:m.innerHTML});
      });
      localStorage.setItem(STORE, JSON.stringify(items.slice(-24)));
    } catch(e){}
  }
  function restoreBrain(){
    try {
      var raw = localStorage.getItem(STORE); if(!raw) return;
      var items = JSON.parse(raw); if(!items.length) return;
      var intro = msgs.querySelector(".brain-intro"); if(intro) intro.remove();
      items.forEach(function(it){
        var d = document.createElement("div");
        if(it.role === "user"){ d.className = "brain-msg user"; d.textContent = it.text; }
        else { d.className = "brain-msg bot"; d.innerHTML = it.html; }
        msgs.appendChild(d);
      });
      scrollDown();
    } catch(e){}
  }
  restoreBrain();
})();
