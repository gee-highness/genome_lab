# Family mode: parent view and learner progress (plan)

Goal: a parent can see **whether** their child is working, **how much**, and **what marks** they are getting, in a way that helps the child too. Every lab takes part. No accounts, no server, nothing uploaded (see PRIVACY.md).

## Principles
1. **Same facts for both.** The learner sees exactly what the parent sees. No hidden tracking. A banner in the learner view lists what is recorded.
2. **Honest numbers.** "Time" is active time only (the app open, visible, and used in the last 60 s). "Marks" are practice scores from this app, not school grades. The report says so.
3. **Encouragement first.** Wording describes effort and next steps ("worked 4 of 7 days"), never "caught" or "failed". Low weeks get a gentle prompt, not an alarm.
4. **Private by default.** Data stays on the device. A parent on another device gets a **family report file** that the learner or parent exports and sends (WhatsApp, email, USB), the same way results files already work for teachers.
5. **Light protection, honestly named.** An optional parent PIN (stored as a salted SHA-256 hash) stops casual changes to goals. It is a deterrent on a shared device, not security; the app says so.
6. **Works for every age band** (5 to 18+) and every lab; offline; 360 px wide; axe clean; keyboard and screen-reader friendly; printable.

## What is recorded (on the device, in local storage)
| Item | Detail |
|---|---|
| Active time | seconds per day, per lab or tab, last 120 days |
| Lab use | times opened, active seconds, interactions (clicks and inputs), last used |
| Lab marks | every lab has a 2-question **Check what you learned** (best score, attempts, date) |
| Existing marks | lesson scores, NSC exam practice marks, challenge game best scores |
| Goal | weekly minutes target (default 60), set by parent or learner |

Not recorded: what was typed, sequences, files, names (a nickname is optional), location, anything online.

## Screens
**Learner: "My progress"**: this-week ring (minutes against goal), 7 day dots, streak, badges (First lab, 3-day streak, Explorer = 10 labs, Sharp = checkpoint 80%+), **Next steps** (labs not tried, labs to revisit), marks summary, "Share with my parent" (export report file), and a plain list of what is recorded.

**Parent: "Parent view"** (PIN optional; opens the on-device learner or imported report files; several children supported)
1. Status banner: On track / A quiet week / Not started yet, one friendly sentence, and one suggested action.
2. This week: active days, minutes against goal, change from last week, 14-day bar chart.
3. Labs: every lab with status (Not started, Started, Practised, Mastered), minutes, last used, checkpoint mark.
4. Marks: lessons, exam practice, lab checkpoints, challenges; overall percent; strengths and "could use help".
5. Ways to help: one conversation starter for the lab(s) most used this week.
6. Goal setting and weekly report: print/PDF and CSV.

## Status rules
- **Mastered**: checkpoint 2/2 and 5+ active minutes. **Practised**: 5+ minutes or a checkpoint attempt. **Started**: opened. **Not started**.
- Week status: **On track** if minutes >= 80% of goal or 4+ active days; **A quiet week** if some activity but under; **Not started** if none.

## Build steps
1. `activity.js`: tracker (idle-aware), per-day and per-lab totals.
2. `checkpoints.js`: 2 questions for every lab, shown under the lab, results stored.
3. `family-core.js`: pure report maths (tested by `scripts/test_family.mjs`, including "every lab has checkpoints").
4. `family.js`: Family tab (learner and parent views, PIN, goal, import/export, print, CSV).
5. Wire into `index.html`, CI, TODO, CHANGELOG, PRIVACY, DATA notes; axe and offline checks.

## Later (needs owner input)
School-linked classes and LMS sync (GSS LMS) with consent, parent e-mail digests (needs a server and a POPIA/GDPR review), and translations of the new strings.
