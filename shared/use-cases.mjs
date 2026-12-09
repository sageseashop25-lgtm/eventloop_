export const useCaseNotice = 'Illustrative scenarios, not seeded inventory or completed field trials. Opening a workflow does not create a booking, run AI, or record a movement. Use a real photo and physical count; cross-device exchange requires the shared backend. QR decoding and clearance rules are not AI. 5G is operator-reported, not certified by the browser.';

export const rentalUseCases = Object.freeze([
  Object.freeze({
    id: 'seminar-shortage', stage: 'BEFORE THE EVENT', title: 'Recover a seating shortage',
    situation: 'A corporate seminar needs 120 chairs; only 100 are crew-confirmed on-site. Inspect a potential spare batch before transferring the remaining 20.',
    capture: 'Photograph the potential spare chairs and scan their registered batch QR label.',
    ai: 'Run YOLO26 on the real photo. Visible chair detections and class confidence guide inspection; the model does not certify the hidden stack quantity.',
    human: 'Count physically and save Confirm notes. The administrator checks donor reservations, driver capacity and arrival constraints using deterministic clearance rules before approving a transfer.',
    mobile: 'A field phone on an operator-reported 5G connection sends the confirmed count and inspection evidence to the shared backend without venue Wi-Fi. The administrator receives the saved update through server push.',
    outcome: 'Only counted pickup and delivery establish arrival. Recheck the booking before declaring the seating shortage resolved.',
    proof: 'Show actual inference, a crew-confirmed count, clearance checks and a second session receiving the committed update. Do not claim that opening this scenario resolves a real shortage.',
    nextLabel: 'Inspect safe moves', nextPath: '/moves'
  }),
  Object.freeze({
    id: 'delivery-mismatch', stage: 'DURING DELIVERY', title: 'Catch the wrong equipment',
    situation: 'The venue expects chairs, but a crew member unloads tables. Inspect identity and equipment type before confirming delivery.',
    capture: 'Photograph the unloaded equipment, scan its batch QR label and compare it with the expected delivery.',
    ai: 'YOLO26 detects a supported dining-table class instead of chairs. This visual evidence prompts manual inspection; exact product identity comes from the registered QR and crew verification.',
    human: 'Save Fail notes explaining the mismatch. Do not confirm the wrong batch as the expected delivery. The administrator coordinates the correct equipment using the actual manifest.',
    mobile: 'The phone sends the equipment observations and Fail notes to the shared backend from the venue. The administrator can respond while unloading is still in progress, without waiting for a manual refresh.',
    outcome: 'The expected delivery remains unconfirmed until the correct batch and physical quantity are checked. A correction has an auditable evidence and movement trail.',
    proof: 'Show real table detections, the QR/expected-batch check, Fail notes and the saved evidence appearing in a second session. No automatic product-mismatch classification is claimed.',
    nextLabel: 'Open crew dispatch', nextPath: '/crew'
  }),
  Object.freeze({
    id: 'return-discrepancy', stage: 'AFTER THE EVENT', title: 'Reconcile a return discrepancy',
    situation: 'A returned batch has a manifest of 40 chairs, but the crew physically counts 36. Reconcile it before offering the stock to another booking.',
    capture: 'Scan the registered return label and photograph the equipment at the loading bay.',
    ai: 'YOLO26 marks visible chairs as inspection evidence. Hidden or overlapping objects may be missed; detections do not establish that four chairs are lost.',
    human: 'Choose Fail, enter the physical count of 36 and note: Four chairs not located; check the vehicle and loading bay. Hand the reviewed evidence to Record movement; do not silently reduce the owned manifest.',
    mobile: 'A phone sends the discrepancy while the crew is still at the loading bay. Through the shared backend, the administrator sees the saved review and can request a follow-up inspection before another allocation.',
    outcome: 'The batch remains under review until reconciled. Unverified stock is not treated as available, and the review is preserved rather than converted into an automatic loss.',
    proof: 'Show the actual count mismatch, saved Fail notes, evidence-to-movement handoff and the second session receiving the review without refreshing.',
    nextLabel: 'Open record movement', nextPath: '/scan'
  })
]);
