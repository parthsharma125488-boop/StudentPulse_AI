// Each case has two independent prompts and four aspects for a human reviewer.
// Example phrases are hand-written training data, never learner transcripts.
const cases = [
{
 id:'totals',track:'SQL',title:'The inflated bill',concept:'Duplicate rows',
 question:['Two ₹500 invoices each have two tags. The report shows ₹2,000. How would you fix it and prove your fix works?',
 'Two ₹500 invoices par do-do tags hain. Report ₹2,000 dikha rahi hai. Galti kaise fix aur verify karoge?'],
 evidence:['Joined rows','Invoice|Tag|Amount','IN-42|New|₹500','IN-42|Online|₹500','IN-57|Repeat|₹500','IN-57|Online|₹500'],
 follow:['A museum sells two ₹300 tickets. One has three visitor notes and the other has none. A report joins tickets to notes using INNER JOIN. What total does it show? Design a safer report.',
 'Do ₹300 tickets hain. Ek par teen notes hain, doosre par koi nahi. INNER JOIN ke baad total kya hoga? Sahi report kaise banaoge?'],
 next:['Ticket activity','Ticket|Notes|Price','TK-8|3|₹300','TK-9|0|₹300'],
 rubric:[
 ['Explain the extra rows','Trace one ID through the join. How many times does its price appear?','one to many join|each tag repeats the invoice amount|multiple rows per invoice|join duplicates price|har tag se amount repeat hota hai|duplicate rows|notes repeat ticket'],
 ['Choose a stable key','Pick the identifier of a sale. Explain how to keep one row for each sale before summing.','one row per invoice id|group by invoice_id|sum from invoices directly|deduplicate by id|har invoice id ek baar|aggregate notes before joining|sum tickets directly|one row per ticket'],
 ['Handle an exception','What breaks if prices match or a sale has no child rows?','distinct amount merges equal prices|same price different ids|sum distinct amount|inner join drops missing tickets|no notes left join|same amount alag invoice|without notes'],
 ['Verify the total','Compare against the sales table and state the expected rupee total.','compare with ledger|total matches ledger|verify original total|compare with source invoices|expected total 1000|total should be 600|check sales table|1000 hona chahiye|600 hona chahiye']
 ],
 answer:['Each tag repeats its invoice amount. Two invoices produce four rows. Sum once per invoice ID from the original invoices, then join only a one-row tag summary if needed. DISTINCT on amount would merge two valid ₹500 sales. I expect ₹1,000 and would compare it with the invoice ledger.',
 'The inner join repeats the first ticket three times and drops the ticket without notes. The report shows ₹900. Sum tickets directly for ₹600. If notes are needed, group them by ticket first and left join that summary. Check both ticket IDs survive and the total matches the ledger.'],
 cross:'If one invoice loses every tag, should it disappear from revenue?', link:'https://www.postgresql.org/docs/current/tutorial-join.html',doc:'PostgreSQL joins'
},
{
 id:'empty',track:'SQL',title:'The empty classroom',concept:'Counting matches',
 question:['The dashboard must list all courses. A course with no registrations shows one student after a LEFT JOIN. What went wrong?',
 'LEFT JOIN ke baad khaali course mein ek student dikh raha hai. Saare courses bhi rakhne hain. Query kaise theek karoge?'],
 evidence:['After the join','Course|Registration ID','SQL|R-3','SQL|R-9','Python|NULL'],
 follow:['Show every bus and its count of confirmed bookings. A filter in WHERE makes buses with no confirmations disappear. What would you change?',
 'Har bus ke confirmed bookings chahiye. WHERE filter se khaali buses gayab hain. Kaise fix karoge?'],
 next:['Bookings','Bus|Booking|Status','A|B-4|Confirmed','A|B-5|Pending','B|B-6|Pending','C|NULL|NULL'],
 rubric:[
 ['Preserve all parents','Which table belongs on the left?','left join courses|courses on left|left outer join|left join bookings|buses on left|course ko left'],
 ['Explain NULL','Describe what happens when the right side has no matching row.','null placeholder row|unmatched row|no match null|where removes rows|count star includes null|count(*) counts every row|match nahi'],
 ['Count real matches','Count a non-null identifier on the right. Where should any status filter go?','count registration_id|count booking_id|count right key|count non null id|condition in on clause|count registrations id|id ko count'],
 ['Test the boundary','Compare a fully empty group to one that has a real match.','zero students|python zero|zero bookings|empty course returns 0|check zero|zero aayega|expect 0']
 ],
 answer:['Courses stay on the left. The unmatched row has a NULL registration ID, but COUNT(*) counts every row. Group by course ID and count the non-null registration ID instead. Check that SQL shows two registrations and Python shows zero.',
 'Keep buses on the left. WHERE removes unmatched and pending-only rows. Move the confirmed condition into the ON clause of the LEFT JOIN, group by bus ID and count booking_id. Verify A has one booking and B and C both have zero.'],
 cross:'Can you explain how a pending-only bus differs from a bus with no bookings?',link:'https://www.postgresql.org/docs/current/functions-aggregate.html',doc:'PostgreSQL aggregates'
},
{
 id:'copy',track:'Python',title:'The changing backup',concept:'Shared references',
 question:['A backup changes when the shopping list changes. Walk me through the output and propose a fix.',
 'Shopping list ke saath backup bhi badal gaya. Output samjhao aur fix batao.'],
 evidence:['Python 3','items = ["tea"]','backup = items','items.append("rice")','print(backup)'],
 follow:['A timetable backup still changes after using copy(). Why? How would you test your repair?',
 'copy() lagane ke baad bhi timetable backup badal raha hai. Kyun? Apna fix test kaise karoge?'],
 next:['Python 3','slots = [["SQL"], ["ML"]]','old = slots.copy()','slots[0].append("DB")','print(old[0])'],
 rubric:[
 ['Identify the shared object','Explain which names or containers point to the same object.','same list object|same reference|names point to one list|assignment shares list|shared inner lists|same nested list|dono ek hi list|shallow copy'],
 ['Trace the mutation','State what append changes and what the print statement shows.','append changes in place|backup contains tea rice|both tea and rice|old shows sql db|mutates inner list|append se badal'],
 ['Choose a copy strategy','How deep must the copy go for this input?','copy flat list|list copy method|items.copy()|use slicing|shallow copy enough|deepcopy|copy each inner list|alag copy|copy each row'],
 ['Check independence','Give the expected unchanged value after another append.','assert backup equals tea|verify original unchanged|test after append|old stays sql|check independence|backup sirf tea|test equality']
 ],
 answer:['Assignment gives two names to the same list object. append changes it in place, so backup shows both tea and rice. For this flat list of strings use backup = items.copy() before appending. Assert that backup still equals ["tea"] after the edit.',
 'The outer list is a shallow copy. Its inner lists are still shared. The first old slot shows SQL and DB. Copy each row or use copy.deepcopy before mutation. Test that old[0] stays ["SQL"] after appending DB.'],
 cross:'What would change if you assigned a brand-new list instead of calling append?',link:'https://docs.python.org/3/library/copy.html',doc:'Python copy semantics'
},
{
 id:'stream',track:'Python',title:'A file too big for RAM',concept:'Streaming data',
 question:['Count lines beginning with ERROR in a 20 GB text log on a 2 GB laptop. Explain your memory use and one test.',
 '2 GB RAM aur 20 GB ki log file hai. ERROR se shuru hone wali lines kaise ginoge? Memory aur ek test samjhao.'],
 evidence:['Log excerpt','INFO started','ERROR missing key','INFO retrying','ERROR timeout'],
 follow:['A daily export must emit non-empty rows in order. A colleague builds a list of all rows. What would you replace it with?',
 'Daily export ki non-empty rows order mein bhejni hain. Saari rows ki list banaye bina kaise karoge?'],
 next:['Python 3','def clean(file):','    return [row.strip()','        for row in file','        if row.strip()]'],
 rubric:[
 ['Read progressively','Explain why a whole-file read is risky.','iterate over file|line by line|for line in file|read one line|ek ek line|whole file memory|stream rows'],
 ['Keep only needed state','Describe the filter and how to increment or emit.','startswith error|increment counter|count matching lines|yield stripped row|generator expression|yield row|counter badhao'],
 ['Bound memory','State which single item can still be large and what the consumer must do.','longest line|constant memory|one row at a time|memory per line|consumer streams|long line|ek row memory'],
 ['Test an edge case','What happens with empty input or only blank lines?','empty file zero|blank lines|empty input|zero on empty|empty log|khaali file|no rows']
 ],
 answer:['Iterate over the file line by line. Increment a counter if line.startswith("ERROR"). This sample gives two. Extra memory scales with the longest line plus the counter. An empty file gives zero. If lines can be huge, I would use bounded chunks and track line starts.',
 'Use a generator that iterates over the file, strips each row and yields it only if non-empty. It preserves order. Memory depends on the longest row as long as the consumer streams too. Test an all-blank file for no rows and a mixed file for ordering.'],
 cross:'If a caller wraps your generator in list(), what happens to peak memory?',link:'https://docs.python.org/3/tutorial/inputoutput.html',doc:'Python file iteration'
},
{
 id:'recall',track:'Machine learning',title:'The 99% accuracy trap',concept:'Metric choice',
 question:['A fraud screen calls all 1,000 payments legitimate and reports 99% accuracy. Would you ship it? Defend your decision.',
 'Model 1,000 payments ko genuine bolta hai aur accuracy 99% hai. Launch karoge? Apna decision samjhao.'],
 evidence:['Validation sample','Actual|Flagged|Missed fraud','10 frauds|0|10','990 genuine|0|—'],
 follow:['Two defect detectors see the same 20 real defects. Which would you pick when a missed defect is expensive? What else would you ask?',
 '20 actual defects hain. Miss karna mehenga hai. Kaunsa detector chunoge aur kya poochoge?'],
 next:['Validation sample','Model|Caught|All alerts','A|18|60','B|12|15'],
 rubric:[
 ['Name the business cost','Compare the harm of a miss and a false alarm.','misses dominate|missed fraud|cost of missing|false negatives expensive|missed defect|class imbalance|rare positives|fraud miss'],
 ['Calculate recall','How many real positives did the model find?','zero recall|recall is 0|0 out of 10|90 percent recall|18 out of 20|recall 90|recall zero|recall 0'],
 ['Check the trade-off','How many alerts can the review team process?','false positives|precision|review capacity|alert volume|false alarms|extra alerts|kitne alerts'],
 ['Validate a decision','How would you pick a threshold and test on fresh data?','validation threshold|tune threshold|held out test|test on new data|compare thresholds|threshold change|unseen data']
 ],
 answer:['I would hold the release. Class imbalance hides ten missed frauds. Recall is 0 out of 10. Precision has no defined denominator because there are no alerts. Compare thresholds using the cost of misses and review capacity on validation data, then verify on a fresh test set.',
 'A catches 18 out of 20 for 90% recall. B catches 12 out of 20 for 60%. A is preferable if misses dominate and the team can handle 60 alerts. Its precision is 30% versus 80% for B. I would confirm costs, tune the threshold on validation data and check a held-out test.'],
 cross:'How would your answer change with a hard cap of 15 manual reviews?',link:'https://scikit-learn.org/stable/modules/generated/sklearn.metrics.recall_score.html',doc:'Recall definition'
},
{
 id:'leak',track:'Machine learning',title:'The suspicious score',concept:'Data leakage',
 question:['A model fills gaps with the median of all rows before making its test split. Can you trust the score? Rebuild the experiment.',
 'Test split se pehle poore data ka median use hua. Score par trust karoge? Experiment kaise banaoge?'],
 evidence:['Pipeline','median = X.median()','X = X.fillna(median)','train, test = split(X)','model.fit(train, y_train)'],
 follow:['A forecasting team shuffles January to June sales before validation. It needs to predict July. Propose a realistic evaluation.',
 'January se June tak ki sales shuffle karke validation hua. July predict karna hai. Sahi evaluation batao.'],
 next:['Proposed split','Training|Evaluation','Jan, Mar, May|Feb, Apr, Jun'],
 rubric:[
 ['Locate the leak','Which information would be unavailable when making the prediction?','data leakage|future data|test information|test rows influence median|future sales|test data leak|future ki information'],
 ['Build the split first','Which observations train the model and which remain unseen?','split first|split before|chronological split|past train future test|time series split|pehle split|train on earlier months'],
 ['Fit inside each fold','Which rows can set preprocessing parameters?','training median|fit on training only|train rows only|each fold pipeline|fit preprocessing inside|sirf train|training fold'],
 ['Test on untouched data','Compare with a simple baseline on a final holdout.','untouched test|hold out june|final holdout|held out data|compare baseline|test set once|last month']
 ],
 answer:['Test rows influence the median. This is data leakage even without labels, so the score may be optimistic. Split first. Fit the imputer on training rows only, transform the test set with that training median and fit a pipeline inside each training fold. Score the untouched test set once.',
 'Shuffling lets future sales inform past predictions. Use a chronological split with a growing training window and one month ahead for validation. Fit preprocessing inside each training fold. Hold out June for a final comparison with a last-month baseline. Then train through June for July.'],
 cross:'What if the latest month of labels arrives two weeks late?',link:'https://scikit-learn.org/stable/common_pitfalls.html',doc:'Preventing leakage'
}
]
