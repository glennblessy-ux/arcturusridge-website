/* Healthcare: what happens to a denied claim, by reason code */
(function () {
  var AR = window.AR, box = AR.$('#dn'); if (!box) return;
  // say: meaning, why: usual cause, st: outcome label, fix: true when it can normally be corrected
  var D = {
    16: { say: 'Something on the claim is missing or wrong. A second code, the remark code, says what.', why: 'A member ID, provider number or date left blank or mistyped.', st: 'Correct and resubmit', fix: true, t: 'Usually the quickest to fix',
      s: ['Read the remark code to find the exact field.', 'Correct it in your billing system from the patient record.', 'Resubmit, then check the payer has accepted it.'], y: 'Only the missing detail, if it isn’t on file.' },
    197: { say: 'The service needed approval in advance, and the payer can’t see one.', why: 'Approval was given but the number was left off, or it was never requested.', st: 'Trace the approval', fix: true, t: 'First question: was it approved?',
      s: ['Look for the approval in your records and with the payer.', 'If it exists, resend the claim with the number.', 'If it doesn’t, ask the payer whether it accepts late requests, and appeal where the rules allow.'], y: 'Approval letters, or notes from the visit if we appeal.' },
    22: { say: 'Another insurer may need to pay before this one.', why: 'The patient has two plans, or changed plan and nobody updated the record.', st: 'Confirm, then rebill', fix: true, t: 'Find out who pays first',
      s: ['Check both plans with the payers.', 'Call the patient if the insurers’ records disagree.', 'Bill the first payer, then send its decision to the second.'], y: 'Nothing, in most cases. We update you when the order changes.' },
    50: { say: 'The payer doesn’t accept that the service was medically necessary.', why: 'The diagnosis on the claim doesn’t support the service under the payer’s policy.', st: 'Prepare an appeal', fix: false, t: 'This one needs the clinical record',
      s: ['Compare the claim with the payer’s published policy.', 'Ask your team for the notes that support the service.', 'Prepare the appeal for your clinician to approve, then track the decision.'], y: 'Visit notes, and your clinician’s approval.' },
    97: { say: 'Payment for this service is already included in another one.', why: 'Two services from the same day are treated as one, or a modifier is missing.', st: 'Check before appealing', fix: false, t: 'Sometimes the payer is right',
      s: ['Find the service it was bundled into.', 'Ask your coder whether the record supports billing it separately.', 'Send a corrected claim if it does. If not, propose the adjustment to you.'], y: 'Your coder’s decision.' },
    29: { say: 'The claim arrived after the payer’s filing deadline.', why: 'It was sent late, or an earlier submission was rejected and nobody noticed.', st: 'Prove it was on time', fix: false, t: 'Only evidence saves this one',
      s: ['Look for the acceptance report from the first submission.', 'If it shows the claim was on time, appeal with that proof.', 'If it doesn’t, report the loss and its cause, so it isn’t repeated.'], y: 'A decision on the write-off, if there is no proof.' }
  };
  var btns = AR.$$('.desk-pick button', box), put = function (id, v) { AR.$(id).textContent = v; };
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      var d = D[b.dataset.k], ol = AR.$('#dnS');
      btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      put('#dnK', b.dataset.k); put('#dnSay', d.say); put('#dnWhy', d.why); put('#dnSt', d.st); put('#dnT', d.t); put('#dnY', d.y);
      AR.$('#dnSt').className = 'desk-st ' + (d.fix ? 'clear' : 'hold');
      ol.textContent = ''; d.s.forEach(function (x) { var li = document.createElement('li'); li.textContent = x; ol.appendChild(li); });
    });
  });
})();
