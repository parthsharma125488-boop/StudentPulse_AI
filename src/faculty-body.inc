<section class="workbench faculty">
<div class="wrap">
<div class="lab-header"><p class="eyebrow">Faculty toolkit</p>
<h1>What needs another class?</h1>
<p>Compare two explanations per learner. Pick the next workshop from the gaps that remain.</p>
</div>
<div class="lab-settings">
<label>Interview case<select id="reviewCase"></select></label>
<div class="toggles" role="group" aria-label="Report dataset"><button id="illustration" aria-pressed="true">Illustrative data</button><button id="actual" aria-pressed="false">My class</button></div>
</div>
<div class="bench">
<section id="teacherReport" class="draft-box"></section>
<div>
<div class="draft-box" id="entryPanel">
<h3>Review a pair</h3><p class="note">Use one random code per adult participant. Tick each idea the learner explained accurately. Keep names and your code key out of this tool.</p>
<form id="reviewForm">
<label>Participant code<input id="person" maxlength="3" inputmode="numeric" pattern="[0-9]{3}" placeholder="Use a code from 001 to 100" required></label>
<div class="row"><strong>Review criteria</strong><label class="tick"><input type="checkbox" id="hasSecond" checked>Include round 2</label></div>
<div id="axes"></div>
<div class="row"><button class="btn" id="recordPair">Add participant</button><button type="button" id="clearPair" class="text-btn">Reset</button></div><p id="pairError" role="status"></p>
</form>
<details id="roster"><summary>Manage records</summary><div id="recordList"></div></details>
<div class="buttons"><button class="text-btn" id="exportClass">Download CSV</button><button class="text-btn" id="importClass">Import CSV</button><button class="text-btn" id="clearClass">Clear class</button></div><input type="file" id="pickClass" accept=".csv,text/csv" hidden>
<p class="caption">This tab holds one class per case. Download your file before closing or reloading. Re-import a file to continue. Keep coded files private.</p>
</div>
<div id="facilitator" class="draft-box">
<h3>Run it in 15 minutes</h3>
<ol class="steps"><li><b>3 min</b>Give the first case without hints. Ask for one decision and its justification.</li>
<li><b>5 min</b>Review the four criteria. Have a peer challenge the answer with an exception.</li>
<li><b>4 min</b>Try the fresh case independently. Consider a delayed retry in the next class.</li>
<li><b>3 min</b>Mark both attempts and pick one common gap to revisit.</li></ol>
<div class="buttons"><a id="openCase" href="/interview" target="_blank" rel="noopener" class="btn">Open interview case</a><button id="useClass" class="text-btn">Use my own data</button></div>
</div>
</div></div>
<details id="teaching"><summary>View both prompts and the review guide</summary><div id="guide"></div></details>
<div id="estimate" class="department">
<div><h3>Plan a four-week campus pilot</h3><p>One track per cohort. Includes facilitator materials, a skills check, practice cases and a group review.</p></div>
<div class="costs"><label>Adult students<input type="number" id="headcount" min="1" max="400" step="1" value="100"></label><output id="cost" aria-live="polite"></output>
<a id="requestPlan" href="/pilot" class="btn">Discuss the pilot</a></div>
<p class="note">Proposed fees before applicable taxes. Confirm scope and terms in writing before payment. No placement guarantee.</p></div>
</div></section>
