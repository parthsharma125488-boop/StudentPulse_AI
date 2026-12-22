// Two parallel forms. Each row tests one shared concept in two different contexts.
const bank = {
 SQL:[
  ["Join direction","Draw the rows you need to keep before choosing a join.","Build a list of customers with their order counts. Include customers who never ordered.",
   ["Which join keeps every customer, including those without orders?",["customers INNER JOIN orders","customers LEFT JOIN orders","customers CROSS JOIN orders"],1,"The customer table belongs on the left. Unmatched customers keep a row with NULL order fields."],
   ["List every course, even if nobody enrolled. Which join should you use?",["courses LEFT JOIN enrolments","courses INNER JOIN enrolments","enrolments LEFT JOIN courses"],0,"Preserve courses by putting them on the left. A course without enrolments still needs a row."]],
  ["Counting matches","Write a tiny table with an unmatched row and compare COUNT(*) with COUNT(column).","Report how many purchases each user made, including users with zero.",
   ["After a LEFT JOIN, a customer with no orders has one row with a NULL order_id. Which count returns zero?",["COUNT(*)","COUNT(customer_id)","COUNT(order_id)"],2,"COUNT(column) ignores NULL values, while COUNT(*) still counts the unmatched row."],
   ["A bus has no bookings. The joined row has bus_id 7 and booking_id NULL. What is COUNT(booking_id)?",["1","0","NULL"],1,"The one placeholder row contributes no non-null booking ID. The count is zero."]],
  ["Group filters","Separate rules for individual rows from rules about group totals.","Find departments with more than five completed projects.",
   ["Keep only departments whose average salary exceeds ₹50,000. Which clause filters the grouped rows?",["HAVING AVG(salary) > 50000","WHERE AVG(salary) > 50000","ORDER BY AVG(salary)"],0,"HAVING evaluates aggregate conditions after grouping. WHERE runs before groups exist."],
   ["A query groups orders by city. Keep cities with at least 12 orders. What should follow GROUP BY city?",["WHERE COUNT(*) >= 12","LIMIT 12","HAVING COUNT(*) >= 12"],2,"The threshold applies to a group count, so filter it with HAVING."]],
  ["Duplicate rows","Trace how a one-to-many join changes the number of rows before summing.","Calculate revenue per customer without counting an order twice when it has several tags.",
   ["One ₹600 order joins to three tag rows. What does SUM(order_amount) return across the joined rows?",["₹600","₹1,800","₹200"],1,"Each tag repeats the order amount. Aggregate at order level before joining to tags."],
   ["Two separate invoices are ₹500 each. Each appears twice after a join. How can you recover the true total?",["Keep one row per invoice ID, then sum","SUM(DISTINCT amount)","SUM(amount) over all four rows"],0,"The invoice ID identifies the event. Distinct amounts would incorrectly merge two legitimate invoices."]]
 ],
 Python:[
  ["Duplicate detection","Trace a stream with repeated IDs. Keep a set for lookup and a list for output order.","Write a small function that preserves the first occurrence of each student ID.",
   ["Which structure usually checks whether an ID has been seen in constant average time?",["List","Set","Tuple"],1,"Sets use hashing. Typical membership checks are constant time for hashable IDs."],
   ["Keep unique event names in arrival order. What should you do for each event?",["Sort all names","Append every event and reverse","Append only if absent from a seen set, then add to that set"],2,"The list preserves arrival order while the set handles efficient membership checks."]],
  ["Shared references","Draw two variables pointing at one list, then trace mutation and copying separately.","Make a copy of a reading list and check that editing the copy leaves the original unchanged.",
   ["a = [1], b = a, then b.append(2). What does a contain?",["[1, 2]","[1]","[2]"],0,"Assignment creates a second reference to the same list. An append changes that shared object."],
   ["names = ['A'], saved = names.copy(), then names.append('B'). What is saved?",["['A', 'B']","['A']","[]"],1,"copy() creates a distinct outer list, so an append to names does not change saved."]],
  ["Streaming data","Replace a full-file read with a loop. Check what happens on an empty file.","Process an input log one line at a time and track the number of errors.",
   ["You have limited RAM and a 20 GB text file. How should you read it?",["f.read()","f.readlines()","for line in f"],2,"Iteration reads progressively. Avoid keeping the whole file in memory."],
   ["Which function body can emit cleaned records one at a time while retaining local state?",["A loop with yield record","A loop that builds a list of every record","A return inside the first iteration"],0,"yield pauses a generator so that the next request continues where it stopped."]],
  ["Default values","Test a missing key, a key with zero and a key with None before choosing a default.","Count votes from an unknown set of teams and handle a team with no votes.",
   ["counts = {}. Which expression reads the missing key 'red' as zero without modifying the dictionary?",["counts['red']","counts.get('red', 0)","counts.pop('red')"],1,"get returns the supplied default when the key is missing, leaving the dictionary unchanged."],
   ["stock = {'A': 0}. What is stock.get('A', 10)?",["10","None","0"],2,"The default is used only for a missing key. Zero is already a stored value."]]
 ],
 'Machine learning':[
  ["Data leakage","Draw the train and test split first. Mark which records each preprocessing step can see.","Build a preprocessing pipeline that never uses validation statistics during training.",
   ["When should you fit a scaler for a train/test experiment?",["On the full dataset","On training rows only","On test rows only"],1,"Fit on training rows and use those same parameters to transform unseen rows."],
   ["You fill missing salaries with a median before cross-validation. Which approach prevents leakage?",["One median for the entire dataset","One median from the test split","Fit a median inside each training fold"],2,"Each fold needs its own preprocessing fit. Even summary statistics can leak information."]],
  ["Metric choice","Sketch a confusion matrix and explain the cost of one missed positive.","Choose a metric for a fraud screen and show what happens when the threshold changes.",
   ["You want to measure the share of actual fraud cases caught. Which metric expresses that?",["Recall","Precision","Specificity"],0,"Recall divides correctly detected positives by all actual positives."],
   ["A detector identifies 18 out of 30 real defects and raises 40 alerts. What is its recall?",["45%","60%","75%"],1,"18 divided by the 30 true defects is 60%. The alert count belongs in precision."]],
  ["Generalisation","Compare training and validation results, check the split and try a simpler model.","Compare shallow and deep decision trees on the same held-out data.",
   ["Training accuracy is 99% and validation accuracy is 64%. What should you investigate?",["Perfect calibration","Too little training signal only","Overfitting or a shift between splits"],2,"A large gap can mean memorisation or different distributions. Check the split before drawing conclusions."],
   ["A deep tree memorises training rows but performs poorly on new data. What is a useful next experiment?",["Compare a pruned tree on the same validation set","Report training accuracy alone","Put validation rows into training before scoring"],0,"Vary model complexity while holding validation conditions fixed. Preserve a final test set."]],
  ["Time-aware evaluation","Write the dates of training, validation and testing on a timeline.","Backtest next-month demand using only historical inputs.",
   ["What is a defensible split for forecasting next month’s demand?",["Random transaction rows","Train on earlier months and test on later months","Train on future months"],1,"A historical cutoff simulates the order in which information becomes available."],
   ["At the start of July, you forecast July sales. Which input is available at prediction time?",["July closing inventory","July returns","June sales total"],2,"A forecast can use past observed totals. Month-end July data is unavailable at the cutoff."]]
 ]
}
