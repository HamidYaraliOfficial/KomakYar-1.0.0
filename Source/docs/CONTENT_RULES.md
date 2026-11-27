# Content rules (enforced by validators where possible)

1. Every guide: `review.status = "unreviewed"`, sources listed, no claim of medical or official approval.
2. No medication doses (mg/ml etc.) — `validate-data.mjs` has a dose-regex ban.
3. No military routes/locations; no UXO/mine defusal instructions; no identifying chemicals by smell; no self-directed iodine advice.
4. Adult / child / infant guidance stays in separate guides or labelled sections.
5. Numbers: 110/115/125 active; 194/121/122 only inside their own domain, tagged "limited"; 112 inactive until officially validated and never in guide text.
6. Call buttons open the dialer only (ACTION_DIAL).
7. Verified facts used: CPR 100–120/min, ≥ 5 cm adult, ≈ 4 cm infant (AHA 2025); choking adult/child 5 back blows + 5 abdominal thrusts, infant 5 back blows + 5 chest thrusts; burns cool 5–20 min; water ≈ 4 L/person/day (Ready.gov); radiation: get inside, stay inside, stay tuned.
8. Writers' brief: `content/_BRIEF.md`. Sources: `content/sources.mjs` (flag v = read / listed / org).
