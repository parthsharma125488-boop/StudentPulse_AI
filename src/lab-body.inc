<section class="workbench">
<div class="wrap">
<div class="lab-header row">
<div><h1>Interview lab</h1><p>Explain your decision, review it and tackle a new case.</p></div>
<div class="toggles" role="group" aria-label="Prompt language"><button data-lang="0" aria-pressed="true">English</button><button data-lang="1" aria-pressed="false">Hinglish</button></div>
</div>
<div class="lab-settings">
<label>Skill track<select id="topic"></select></label>
<label>Interview case<select id="scenario"></select></label>
<div class="toggles" role="group" aria-label="Round"><button data-round="0" aria-pressed="true">Round 1</button><button data-round="1" aria-pressed="false">Round 2</button></div>
</div>
<div class="bench">
<div class="case-side">
<div class="question-card">
<div class="row"><span class="case-label" id="context"></span><span class="caption" id="roundName"></span></div>
<h2 id="askCase"></h2>
<div id="facts"></div>
</div>
<div class="under-card">
<details><summary>Get a hint</summary><p id="cue"></p></details>
<details><summary>How does feedback work?</summary><p>A local model compares short sections of your response with examples for four topics. It can miss synonyms and misread negation or incorrect reasoning. Compare with the worked answer and edit the checklist yourself. Use English technical terms even in Hinglish.</p></details>
<a id="manual" class="link" target="_blank" rel="noopener noreferrer"></a>
</div></div>
<div class="response-side">
<div class="draft-box">
<div class="row"><label for="response" id="responseLabel">Your answer</label>
<button class="stopwatch" id="clock"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8.4"/><path d="M12 13V8M9 2h6M18 7l2-2"/></svg><span id="time">Start timer</span></button></div>
<textarea id="response" maxlength="1800" spellcheck="false" autocomplete="off" placeholder="I would start by…"></textarea>
<div class="row"><span class="caption" id="length">0 / 1,800</span><button class="text-btn" id="erase">Clear answer</button></div>
<div class="buttons"><button class="btn" id="check">Review my answer</button><button class="btn light" id="printLab" hidden>Print review</button></div>
<p id="error" role="alert"></p>
<p class="caption" id="privacyNote">Your words stay in this tab. Leave out names and private details.</p>
</div>
<div id="feedback" tabindex="-1" hidden></div>
<div id="recall" hidden></div>
</div></div>
<div class="row lab-foot"><p id="sessions">No reviews yet in this tab</p><button id="resetLab" class="text-btn">Clear session</button></div>
<div class="row department"><div><h3>Running a mock interview?</h3><p>Use the same four criteria to review every answer in your workshop.</p></div><a href="/faculty" class="btn light">Faculty toolkit</a></div>
</div></section>
