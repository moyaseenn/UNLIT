# What comes next: the algorithm

Written December 21, 2026. The simulation is `docs/research/scheduler-sim.py` (plain Python 3, about 75 seconds). Its players are invented, so its numbers compare schedulers with each other and say nothing certain about two real people.

## What UNLIT should do

- **S1 · Remember skills, not houses.** One memory per skill per player (the `Skill` ids in `src/content/skills/types.ts`), never one per building. A house has 2 to 6 skills and they fade separately. · Medium
- **S2 · Use FSRS-7 as the memory of one skill, with its 34 published numbers, and don't train it.** With no training at all it predicts recall about as well as a trained FSRS-4.5 (log loss 0.3620 against 0.3625, 9,999 people) [1][2]. SM-2, HLR and DASH predict worse. · Strong for flashcards, medium for code
- **S3 · Start a freshly learned skill at stability 0.4 days, not at the flashcard "Good" of 3.9.** FSRS-7's Good expects 94% after a day and 81% after 30. ALEKS measured about 72% and 58% for maths [6]. In our simulation this start didn't win more finals, it cut failed jobs from 44% to 36%. · Medium
- **S4 · Give every skill inside a program its share.** The program ran without help: the skill the job was about gets 1.0 of a review, each older skill that was really needed gets 0.8 × its weight. This was the biggest single gain: without it the newcomer's finals drop from 0.70 to 0.44. ALEKS (4 million students, observational) saw material used in later learning kept at least as well as material that was tested [7]. · Medium
- **S5 · When a program breaks, share the blame by evidence.** Blame ∝ (1 − chance they had it) × 6 if the moth sits on that skill's line. Above 0.4 the skill lapses, the rest get part credit. Never fail everything in the program: a tutor that did so gave 441 of 1,370 problems that may have been unnecessary [10]. In our simulation it helped only a little (0.70 against 0.67). · Medium
- **S6 · Pick the job that adds most per minute to what still works in 30 days.** Value = what the job adds to R³⁰ to the 4th power, summed over its skills, divided by expected minutes. New lessons compete in the same list at a fixed price of 0.12. · Medium (simulated; a similar "gain" rule matched FSRS in a study of 27 people [11])
- **S7 · Leave a skill alone while its chance is above 90%**, and never bring it back the evening it was met. Practising at 86 to 94% recall kept most per minute, about 40% more than fixed spacing (291 people, word pairs) [9]. · Medium
- **S8 · Hide returns in new things first.** Among the lessons that are open, take the one whose program uses the most fading skills. Every new job and build carries a list of the skills it needs, with weights. · Medium
- **S9 · Expect about 3 new skills and 7 small old-skill jobs in 60 minutes for a beginner, 4 and 7 for the student.** At least one new thing every evening. More new things look like progress and lose finals: a price of 0.5 meant 158 skills met instead of 125, but 0.47 finals instead of 0.70. **Start gently**: line 0.93 and price 0.08 give the same finals for a beginner (0.70) with 29% broken jobs instead of 37%. · Simulated only
- **S10 · Twins side by side.** When a player uses one skill where its twin belonged, that isn't forgetting. Raise the pair's mix-up by 0.2 and make the next return one job that needs both, 1 to 3 evenings later. Taking this out cost 0.70 → 0.55 finals. Interleaving in 54 maths classes: 61% against 38% a month later [8], and it helps most when things look alike (g = 0.42 over 59 studies, 0.34 for maths) [12]. · Strong for maths, medium for code
- **S11 · Never say which skill a return is about.** The sentence on the door must not name it. In [8] choosing the method was the whole difference. · Strong
- **S12 · A new surface every time.** Keep the last 5 surfaces per skill (story, data, shape of the answer) and never repeat one. Three different questions beat the same question three times on new problems, in 4 of 4 experiments [13]. The memory numbers only count if the surface was new. · Medium
- **S13 · Help counts as evidence, not as a sin.** No help 1.0 · another night set by hand 1.0 · old scrap 0.6 and graded Hard · shuffled pieces 0.3 · sister problem's answer is a lapse for the target. The player never sees any of this. · Weak (the numbers are ours)
- **S14 · Slow is a hint, not a grade.** Only when active time is over twice that player's usual for that size: Hard instead of Good. Never show a clock. Math Academy also gives slow right answers less weight [5]. · Weak
- **S15 · Right for the wrong reason: one more night.** After a pass, run hidden nights built for each known slip of that skill, plus the check that the skill is in the program at all. Passed by a detour: no credit for the target, credit for what was used, and a night on which the detour breaks. · Weak (our design)
- **S16 · No placement test and no long search.** At the start of each island, up to 5 real doors, each halving what is open. A pass makes its needs (2 steps down) believed, not proven. The first time a believed skill breaks, it becomes a lesson. In the simulation this search saved nothing against simply letting people go straight to the beacon, so build the straight-to-the-beacon door first. ALEKS places 501 topics in 16 questions, but with a model trained on far more people than we have [14]. · Medium
- **S17 · Missing footing comes first, school maths included.** `base.*` skills are skills like all others. A lesson opens when each need is above 65%. If one is not, that need becomes the next door, inside the same story. · Medium
- **S18 · Stop spinning.** Three misses on one skill, or two evenings: go down to the need that looks weakest. No three clean uses in a row within 10 tries: stop asking that way, change the teaching, come back 3 evenings later. In ASSISTments only 9% of those still stuck after 10 tries ever got there [15]. · Medium
- **S19 · A skill is never finished after a fixed number of returns.** People needed a median of 7 uses to reach 80%, 13 if they started low [3]. Finals open 21 days after a street's last lesson, when every skill in it is above 85% for 30 days ahead. · Medium
- **S20 · Missed days create no pile.** Nothing is "overdue", the list is made fresh each evening from S6. After more than 14 days away, the first evening is old streets only. No count, no debt, nothing goes dark. · Medium
- **S21 · Store every attempt raw** (skills, weights, help, minutes, night that broke, surface) and rebuild the memory from the log. Then a better formula can be swapped in later. Don't adapt FSRS-7 to a player before about 200 jobs: in our simulation a personal correction didn't help. · Medium
- **S22 · Tell the client the size of it.** 60 evenings (44 hours) gave the simulated beginner about 100 skills that hold, not 800. All six islands are hundreds of hours, so finish one island properly before opening the next. · Simulated only

## Where the evidence argues against the current design

1. **"Coming back": three returns per building after 2, 5 and 12 days.** Replace it completely. Per skill, not per building; no last return; dates from the memory, not a list. In the simulation today's plan left the beginner with 61 skills that hold and 0.09 finals after three weeks away, ours 99 and 0.70, in the same minutes.
2. **"Coming back": at most three a session, longest wait first.** Three is far too few (ours used about 7 small jobs in an hour), and the longest wait is the wrong order, since a well-known skill can wait months. Fading per minute decides. To keep it from feeling like review, most of it belongs inside new jobs and on the way to the next dark house.
3. **"The weathervane goes copper, silver, gold" by number of returns.** Let it follow what the memory says about the house's weakest skill, and only ever upwards. It must never tarnish.
4. **"Beating the moth lights every floor in the district" and "Lighting the beacon lights the floors".** The light may come on, but the skills inside may only become *believed*, never held. In the client's own words: "Skipping ahead or beating a boss doesn't count."
5. **"A building": the beacon is lit alone, the same evening.** Good for a first success, worth little as proof. ALEKS found that demanding more right answers at once left a difference of 0.02 or less after several weeks [16][17]. Keep floors short and spend the minutes on returns.
6. **"The opener decides the help".** Fine as teaching, but a missed opener is a guess about output, not a program. Log it, don't let it lower a skill.
7. **"Help is a ladder".** The rungs need different weights in the memory (S13), and "the beacon is lit alone" must also hold for a return before it counts fully.
8. **"The road (order of lessons)".** A fixed line can't bridge gaps or hide returns. Make it a map of needs with a preferred order: the game picks among the next few open doors, the player may always choose another.
9. **"The game suggests, it never forbids".** Keep it. But if someone sails ahead, the needs they lack must turn up as the first doors there.

## Findings

### What the simulation says

Two kinds of invented player: a **newcomer** (60% of school maths, no code) and a **student** (most of Saltwick, half of Deepwick, some maths, all somewhat faded). 800 skills with needs, uses and twins. 60 days, evenings of about 60 minutes on 7 of 10 days, then 21 days without playing. 100 players each, on seeds that were not used for tuning. *Firm* means it works at least 8 times in 10. *Finals* is the sum of the chances of passing 19 finals, each needing 22 skills of one street with at most 2 broken.

| After 60 days plus 3 weeks away | newcomer firm | newcomer finals | student firm | student finals | minutes played (n / s) | share on old things (n / s) | failed jobs (n / s) |
|---|---|---|---|---|---|---|---|
| nothing returns | 53 | 0.03 | 253 | 1.14 | 2716 / 2686 | 0 / 0% | – |
| design today, 2-5-12, 3 a night | 61 | 0.09 | 258 | 1.35 | 2720 / 2681 | 26 / 21% | 38 / 19% |
| fixed 1-3-7-14-28 | 73 | 0.26 | 257 | 1.13 | 2653 / 2622 | 81 / 85% | 20 / 11% |
| plain FSRS-7, keep 90% | 77 | 0.36 | 279 | 2.43 | 2663 / 2643 | 79 / 69% | 26 / 25% |
| plain FSRS-7, keep 85% | 85 | 0.49 | 283 | 2.43 | 2688 / 2664 | 67 / 58% | 37 / 34% |
| **ours** | **99** | **0.70** | **291** | **2.96** | 2670 / 2650 | 69 / 67% | 36 / 31% |

Against the best plain FSRS-7 ours is ahead by 0.21 finals (standard error 0.02) for the newcomer and 0.53 (0.03) for the student. Minutes are equal by design, so the time question has to be asked the other way: ours with 50 minutes an evening reached 0.49 and 2.75 finals (40 other players), what FSRS-7 at 85% reached with 60 (0.49 and 2.43). That is about a sixth less time.

What each part is worth, taken out one at a time (newcomer / student finals, full version 0.70 / 2.96):

| without | finals |
|---|---|
| credit for the skills inside a program | 0.44 / 2.59 |
| twins side by side | 0.55 / 2.61 |
| sharing the blame | 0.67 / 2.92 |
| the search for the way in | 0.70 / 2.98, no gain |
| the slower start (0.4 days) | 0.65 / 2.88, and 44 / 37% failed jobs instead of 36 / 31% |
| *with* a personal correction | 0.68 / 2.94, no gain |

**Where ours loses or only draws**

- **Knowing a little of a lot.** If you add up small chances, "nothing returns" wins: 136 against 108 for the newcomer. Someone who wants to have seen everything should not use this. The client wants the opposite.
- **If using a skill inside a bigger program taught nothing**, fixed days leave the newcomer with more firm skills (57 against 53) and finals are 0.02 for both. Everything rests on S4 being roughly true.
- **If a third of our skill map were wrong**, ours only draws with FSRS-7 at 85% for the newcomer (0.43 against 0.44 finals). The map needs the same care as the code.
- **If nobody ever mixed things up**, ours ties with FSRS-7 on finals for the newcomer (0.59 against 0.56), and for the student against the 90% version (3.06 against 3.01).
- **One evening in three**: 0.05 against 0.04 finals for the newcomer. No scheduler rescues that.
- **Failure.** About a third of its jobs broke somewhere, more than fixed days (20%). A bigger start or a higher price makes it worse. That matters for fun: studies from the 1970s saw pupils take part less in computer lessons once fewer than 80% of answers were right [38, second hand]. The dial works on 60 fresh players each: line 0.93 and price 0.08 gave 29 / 26% failures with finals 0.70 / 2.90 (against 37 / 31% and 0.70 / 3.04), price 0.04 gave 28 / 25% with 0.69 / 2.84. Use the gentle setting (0.93, 0.08) for the beginner from the start.
- What it doesn't settle: hints, surfaces, detours, the need-below rule after misses, and fun are not in the simulation. S12 to S15 and S18 rest on papers or on judgement.

What I changed on the way, because the first versions were not good: adding up plain recall made it teach all new things and review nothing (0.07 finals), so the value is recall to the 4th power. It brought skills back the same evening until I forbade it (0.67 → 0.70). Bigger jobs with 3 or 4 targets at once gained for the newcomer and lost for the student, so I took them out of the scheduler. They are still needed as builds, for other reasons.

**Days between visits it really chose** (newcomer): median 1, 2, 2, 3, 3, 4, with the middle half of the fifth between 1 and 7 days. Many are short because a third of jobs break. If every visit goes well, the 90% line gives gaps of 1, 2, 7, 23 and 71 days. For a test 35, 70 or 350 days away the best gaps measured were 11, 21 and 21 days [4], so the last visit before a final should be 10 days old or more.

### The complete algorithm

Constants marked (F) are published FSRS-7 values, (T) were chosen on 40 tuning players, (P) come from the paper named, (D) are design choices nobody has tested.

```
PER SKILL PER PLAYER
  Sl, Ss, D        stability long and short in days, difficulty 1..10
  last             clock of the last visit (moves only part of the way for part credit)
  state            unmet | believed | shown
  mix[twin]        0..1, starts 0.35 (T: 0.6 did no better)
  surfaces         the last 5 used                                            (D)

w = [0.1104, 2.2395, 3.9221, 11.7841, 6.1686, 0.6457, 3.6807, 1.9795, 0.0, 1.3826, 0.7024, 0.5999,
     0.8146, 0.6398, 1.0, 1.3207, 0.6707, 3.8668, 0.4416, 0.0934, 1.8631, 0.6162, 1.0869, 0.1567,
     0.0801, 0.2421, 0.9464, 0.1433, 0.7145, 0.0, 0.5667, 0.3734, 0.5333, 0.3048]            (F)

recall(s, t):                                                                 (F)
  ds = w23 * Ss^(w33-0.3);  Rs = (1 + (w25^(-1/ds) - 1) * t/Ss)^(-ds)
  dl = w24;                 Rl = (1 + (w26^(-1/dl) - 1) * t/Sl * e^((w32-0.3)(D-5)))^(-dl)
  Ws = w27 * Ss^(-w29);     Wl = w28 * Sl^w30 * e^((w31-0.5)(D-5))
  return (Ws*Rs + Wl*Rl) / (Ws + Wl)

review(s, t, g):   g = 1 lapse, 2 hard, 3 good, 4 easy                        (F)
  R = recall(s, t)
  for (S, a, r) in (Sl, 7, R), (Ss, 15, Rs):
    if g == 1: S' = min(S, w[a+3] * ((S+1)^w[a+4] - 1) * e^((1-r) * w[a+5]))
    else:      S' = S * (1 + e^(w[a]-1.5) * (11-D) * S^(-w[a+1]) * (e^((1-r)*w[a+2]) - 1)
                         * (w[a+6] if g == 2) * (w[a+7] if g == 4))
  if g == 1: Ss' = min(Ss', 0.8 * Sl')
  D' = clamp(0.01 * (w4 - e^(3*w5) + 1) + 0.99 * (D - w6*(g-3)*(10-D)/9 * (R+0.1 if g == 1 else 1)), 1, 10)

part(k, c, g):     c of one review, 0..1                                      (ours, after FIRe)
  t = now - last;  new = review(s, t, g)
  each of Sl, Ss, D:  x = x^(1-c) * new^c
  last = now - (1-c) * t

START
  taught here:                    Sl 0.4, Ss 0.32, D 5            (fits ALEKS 72 / 62 / 58% at 1 / 7 / 30 days)
  did the beacon without teaching: FSRS "easy" (Sl 11.8)                      (F)
  believed (up to 2 steps under something that worked): FSRS "good", last = 7 days ago        (T)

EVENING(player)                   nothing is planned ahead, nothing is owed
  fresh = {}                      skills met tonight don't return tonight
  if days away > 14: only returns until the first beacon is lit               (D)
  repeat while they play:
    pick the best value of
      RETURN k      for every met k, not fresh, not a target tonight, R(k) <= 0.90 (0.93 gentle)
      BOTH   k, j   for every pair of twins, both met, not fresh, mix[k] + mix[j] > 0.3
      NEW    k      the next open lessons (up to 12) of the current street, needs first
    at least one NEW every evening; never two returns with the same surface in a row          (D)
    the town offers the best two doors, the player may take any other         (D)

VALUE
  U(s, d)  = recall(s, d)^4                                                   (T: 2 and 6 were no better)
  H        = 30 days                                                          (T: 21, 45, 60 alike)
  gain(k)  = R*U(review(k, good), H) + (1-R)*U(review(k, lapse), H) - U(k, H + now - last)
  RETURN k = ( gain(k) + 0.8 * sum w_q*gain(q) over the skills q it uses ) / minutes
  BOTH k,j = ( gain(k) + gain(j) + 0.45*(mix[k]*R(j) + mix[j]*R(k)) ) / minutes               (T)
  NEW k    = ( 0.12 (0.08 gentle) * 0.5^(needs under 0.65) + 0.8 * sum w_q*gain(q) ) / minutes              (T)
  minutes  = the author's estimate at first, then the player's own median for that size.
             The simulation used: return (2 + 0.5n)(1 + 0.6(1 - lowest R)) + 2.5 * expected misses; new 8

AFTER A PROGRAM RUNS
  used = skills really in it (from the syntax tree) that the job needed, with weights w (target 1)
  help = 1.0 none or a night set by hand | 0.6 scrap | 0.3 pieces | sister answer: target lapses  (D)
  if every night passes:
    if the target skill isn't in the program, or a slip night breaks it:
       credit what was used, nothing for the target, show the night on which the detour fails     (D)
    else for q in used: part(q, help * (1 if target else 0.8*w_q), hard if (slow or scrap) and target else good)
         q becomes shown; mix[q] *= 0.95
    a typo fixed alone within a minute is a pass
  if it stays broken without help:
    odds(q)  = (1 - R(q) + 0.02) * (6 if the moth sits on q's line)          (T: 3 and 12 alike)
    blame(q) = min(1, odds(q) / sum(odds) * number of broken lines)
    twin was used instead:   mix[q] += 0.2;  part(q, 0.5, good)
    blame > 0.4, believed:   q becomes unmet and is the next lesson
    blame > 0.4, shown:      part(q, blame, lapse)
    otherwise:               part(q, 0.7 * (1-blame) * (1 if target else 0.8), good)
  BOTH ran: mix[k], mix[j] *= 0.6;  broke: *= 0.9
  slow = active minutes > 2 * their median for this size                      (D; pauses over 60 s don't count)

STUCK
  3 misses of k, or misses on 2 evenings:  the need with the lowest R comes next              (D)
  10 uses without 3 clean ones in a row:   rest 3 evenings, then another way in               (P [15], rest is D)

WAY IN, at the start of each island
  the door to the beacon is always open. Offer up to 5 doors, halving what is open            (T: no gain, keep it short)

FINAL of a street
  opens when recall(k, 30) > 0.85 for every skill in it, 21 days or more after its last lesson, and
  none of them was a target in the last 10 days                               (P [4] for the gap, 0.85 is D)
  it is a job like all others: credit and blame flow into the same memory
```

Two traps when building it. The clock must be real time, never evenings played. And `last` moves back when credit is partial, so store it as a number, separate from the log.

### The known algorithms compared

| | What it believes | Numbers | What it lacks for us |
|---|---|---|---|
| **SM-2** (1987) | Interval 1 day, 6 days, then × EF. EF starts at 2.5, never under 1.3. EF' = EF + 0.1 − (5−q)(0.08 + (5−q)·0.02), q 0 to 5. q under 3 starts over [18] | none are learned | No chance of recall, so nothing to weigh. FSRS-6 (recency version) predicts better for 99.6% of people, with the caveat that SM-2 never tried to predict [19] |
| **HLR** (2016) | p = 2^(−Δ/h), h = 2^(Θ·x), x = √right, √wrong and word tags. Fitted with λ 0.1, α 0.01, rate 0.001, h between 15 minutes and 9 months [20] | 3 in the benchmark, start 2.5819, −0.8674, 2.7245 [21] | Counts only, no spacing. Log loss 0.4694, worse than always guessing the average (0.3945) [1] |
| **DASH** (2014) | logistic(ability − difficulty + Σ over time windows of θ·log(1+right) + θ'·log(1+tries)) [22] | 9 in the benchmark, log loss 0.3682 | Needs a class to learn from. But it has the best proof in a real school: 16.5% better than the usual blocks and 10.0% better than one-size-fits-all spacing, about 30 minutes a week [22] |
| **ACT-R** | m = ln Σ t^(−d), d = c·e^m + a, p = 1/(1+e^((τ−m)/s)) | a 0.1768, c 0.2170, s 0.2549, τ −0.7042, h 0.025 [23]; log loss 0.4033 | Weak predictor, good theory. We use it for the simulated players so that FSRS-7 is not graded by itself |
| **FSRS-7** (2026) | two stabilities plus difficulty, formulas above | 34; log loss 0.3401 trained, 0.3620 untrained; 0.3399 untrained when same-day reviews count [1] | One card at a time. No parts, no needs, no twins. "FSRS-7 is the final version" says one of its authors [19] |
| **KAR3L** (2024) | a neural network that reads the card and similar cards. Shows the card that gains most by tomorrow [11] | – | Needs a trained language model. AUC 0.864 against 0.752 for FSRS, but with 27 people the learning was the same (0.86 and 0.88 after) and only answers were faster. We take the gain rule |
| **LECTOR** (2025) | interval × factors for look-alikes, mastery, repetition, person [24] | none given | Only 100 simulated learners, constants missing, 90.2% against 89.6% for FSRS. Nothing to copy but the idea that look-alikes matter |
| **BKT** (1995) | known or not. After a right answer L = L(1−S)/(L(1−S)+(1−L)G), after a wrong one L = L·S/(L·S+(1−L)(1−G)), then L + (1−L)T [25] | S at most 0.1, G at most 0.3 [26]. One study starts L 0.5, others 0.1 [27] | No forgetting, one skill per step, one miss counts too much [26] |
| **PFA** (2009) | logit = Σ over the skills of β + γ·right + ρ·wrong [26] | per skill | Handles many skills at once and beat BKT a little on 4 datasets (A' 0.711 against 0.692 in algebra). No forgetting |
| **Math Academy, FIRe** | rep = max(0, rep + speed·decay^failed·raw); memory = max(0, memory + raw)·0.5^(days/interval). Passes flow down to parts, failures up to wholes. When a student is slow on a topic, hidden credit doesn't count and real reviews are forced [28] | raw, interval and decay "proprietary" | The right idea and our S4 and S8. No published test I could find. A careful user reports that it leaned on procedures, that reviews told him which method to use, and that he forgot more than expected [29] |

A surprise worth knowing: the plain moving average of a person's own results (no trained parameters) predicts better than untrained FSRS-7 when same-day reviews are left out (0.3369 against 0.3620) [1]. A person's own log beats a clever curve. That is why S21 keeps everything raw. In our simulation, though, one personal correction number bought nothing, since the order of the jobs hardly changed.

### Notes on single points

- **How many uses a skill needs.** 27 datasets, 1.3 million answers: people start at about 65%, gain about 0.1 log odds (2.5 points) per use, and reach 80% after a median of 7.24 uses, 13.13 for those who start low and 3.66 for those who start high. People differ far more in where they start (SD 0.65 log odds) than in how fast they gain (SD 0.015) [3]. So a newcomer isn't a slower learner, they need more uses, and hidden uses are how they get them without noticing.
- **Which skill broke.** For open programs the best published way in is close to ours: the chance of a right program is best predicted by the average of the skills in it (better than their product), AUC 0.816 on 10,834 Java attempts [30]. Even with GPT-4o marking which skill failed, that marking is unvalidated. We are better off, since our jobs know their skills and our tests know the line. With the game naming the broken skill only 4 times in 10, ours still kept its lead (0.57 against 0.42).
- **Retrieval against using it later.** In [7] both curves start alike; the tested one settles near 0.60, the one that was built upon near 0.64. Visits more than a week after learning gave a nearly flat curve over two months, visits in the first week faded back to the baseline. Observational, so stronger students may explain part of it.
- **Expanding or even gaps hardly matter.** The abstract of a meta-analysis of 29 studies gives g = 0.74 for spaced over massed retrieval and 0.034 for expanding over even gaps [31, seen only in a search result]. For maths spacing is worth g = 0.28, and 0.24 inside real courses [32]. So the exact dates are not where the gain is. What is picked, and what is inside it, is.
- **Too much new.** A model and 331 people on Mechanical Turk show the same cliff: beyond a rate of new items, learning doesn't level off, it collapses [33]. S6's fixed price is our guard rail.
- **85% right.** The "85% rule" is maths for two-choice learners with bell-shaped noise, not a finding about pupils [34]. A better reason for S7 is [9], and there the best level depends on what a failure costs. Our failures are slow (2.5 minutes or more), which argues for easier, not harder.
- **Spacing in programming.** A CS 1 rebuilt around spacing, mixing and retrieval gave 9% better finals and 15% more passes in CS 2 [35], a before-and-after comparison, not a random one. Direct experiments on returns with whole programs weren't found.
- **Lowest-hanging fruit at 0.33.** In simulations DASH's authors found reviewing at 33% recall best for a fixed amount of review [22, preprint]. It ignores minutes lost to failure. [9] counts minutes and lands at 86 to 94%. We follow [9].

### What a real test should look like

Log every job from the first evening. After 200 jobs per player compare predicted and real outcomes in five bands (under 50, 50–70, 70–80, 80–90, over 90%). If a band is off by more than 10 points, change the start value first (S3), then the credit share 0.8. Two players can't prove a scheduler. They can show that ours is badly wrong, and that is what this check is for.

## Sources

1. SRS Benchmark, open-spaced-repetition · https://github.com/open-spaced-repetition/srs-benchmark · 2026 · T4 · opened
2. The Algorithm (FSRS-7, FSRS-6 …), awesome-fsrs wiki · https://github.com/open-spaced-repetition/awesome-fsrs/wiki/The-Algorithm · 2026 · T1 · opened (raw text; the 34 values also checked in https://raw.githubusercontent.com/open-spaced-repetition/fsrs-rs/main/src/inference.rs)
3. Koedinger et al., An astonishing regularity in student learning rate, PNAS · https://pmc.ncbi.nlm.nih.gov/articles/PMC10068755/ · 2023 · T2 · opened
4. Cepeda et al., Spacing effects in learning: a temporal ridgeline of optimal retention · https://escholarship.org/content/qt0kp5q19x/qt0kp5q19x.pdf · 2008 · T2 · opened
5. Math Academy, How our AI works · https://mathacademy.com/how-our-ai-works · 2026 · T5 · opened
6. Matayoshi et al., Forgetting curves and testing effect in an adaptive learning and assessment system (EDM) · https://jmatayoshi.github.io/publications/EDM2018_forgetting.pdf · 2018 · T2 · opened (72/62/58% are computed from its fitted curve 0.55 + 0.45·0.56·(1+t)^−0.59)
7. Matayoshi, Uzun, Cosyn, Studying retrieval practice in an intelligent tutoring system (L@S) · https://jmatayoshi.github.io/publications/L@S2020_retrieval_practice_preprint.pdf · 2020 · T2 · opened
8. Rohrer et al., A randomized controlled trial of interleaved mathematics practice · https://files.eric.ed.gov/fulltext/ED595322.pdf · 2019 · T2 · opened
9. Eglington, Pavlik, Optimizing practice scheduling requires quantitative tracking of individual item performance · https://pmc.ncbi.nlm.nih.gov/articles/PMC7567101/ · 2020 · T2 · opened
10. Koedinger et al., Avoiding problem selection thrashing with conjunctive knowledge tracing (EDM) · https://digitalcommons.memphis.edu/facpubs/7461 · 2011 · T2 · opened (abstract page only)
11. Shu et al., KAR³L: Knowledge-aware retrieval and representations (EMNLP 2024) · https://arxiv.org/html/2402.12291v3 · 2024 · T2 · opened
12. Brunmair, Richter, Similarity matters: a meta-analysis of interleaved learning · https://www.psychologie.uni-wuerzburg.de/fileadmin/06020400/2019/Brunmair_Richter_in_press__2019_META-ANALYSIS_OF_INTERLEAVED_LEARNING.pdf · 2019 · T2 · opened
13. Butler et al., Retrieving and applying knowledge to different examples promotes transfer · https://scholars.duke.edu/publication/1292911 · 2017 · T2 · opened (abstract page only)
14. Matayoshi et al., An evaluation of a placement assessment for an adaptive learning system (EDM) · https://educationaldatamining.org/EDM2024/proceedings/2024.EDM-industry.61/index.html · 2024 · T2 · opened
15. Gong, Student modeling in intelligent tutoring systems (thesis, wheel-spinning chapter) · https://digital.wpi.edu/downloads/9306sz45f?locale=en · 2014 · T2 · opened
16. Matayoshi et al., Does practice make perfect? Mastery thresholds and forgetting (EDM) · https://educationaldatamining.org/EDM2022/proceedings/2022.EDM-short-papers.27/index.html · 2022 · T2 · opened
17. Using a randomized experiment to compare mastery learning thresholds (JEDM) · https://jedm.educationaldatamining.org/index.php/JEDM/article/download/900/254 · T2 · opened
18. Wozniak, SuperMemo 2: Algorithm · https://super-memory.org/english/ol/sm2.htm · 1990 · T1 · opened
19. Expertium, Benchmark of spaced repetition algorithms · https://expertium.github.io/Benchmark.html · 2026 · T5 · opened
20. Settles, Meeder, A trainable spaced repetition model for language learning (ACL) · https://aclanthology.org/P16-1174.pdf · 2016 · T2 · opened
21. HLR in the SRS Benchmark · https://raw.githubusercontent.com/open-spaced-repetition/srs-benchmark/main/models/hlr.py · 2026 · T1 · opened
22. Lindsey et al., Improving students' long-term knowledge retention through personalized review · https://home.cs.colorado.edu/~mozer/Research/Selected%20Publications/reprints/LindseyShroyerPashlerMozer2014.pdf · 2014 · T2 · opened (author's manuscript)
23. ACT-R in the SRS Benchmark · https://raw.githubusercontent.com/open-spaced-repetition/srs-benchmark/main/models/act_r.py · 2026 · T1 · opened
24. Zhao, LECTOR · https://arxiv.org/html/2508.03275v1 · 2025 · preprint, T5 · opened
25. Bayesian knowledge tracing · https://en.wikipedia.org/wiki/Bayesian_knowledge_tracing · 2026 · T5 · opened (the 1995 paper by Corbett and Anderson, https://doi.org/10.1007/bf01099821, was not opened)
26. Pavlik, Cen, Koedinger, Performance factors analysis · https://files.eric.ed.gov/fulltext/ED506305.pdf · 2009 · T2 · opened (also the source for BKT's bounds)
27. Hawkins, Heffernan, Baker, Learning BKT parameters with a knowledge heuristic · https://learninganalytics.upenn.edu/ryanbaker/paper_143.pdf · 2014 · T2 · opened
28. Skycak, Individualized spaced repetition in hierarchical knowledge structures · https://www.justinmath.com/individualized-spaced-repetition-in-hierarchical-knowledge-structures/ · 2023 · T5 · opened
29. Matuschak, notes on Math Academy · https://notes.andymatuschak.org/Math_Academy · T5 · opened
30. Duan et al., Automated knowledge component generation for interpretable knowledge tracing in coding problems · https://arxiv.org/html/2502.18632v3 · 2025 · T2 · opened
31. Latimier, Peyre, Ramus, A meta-analytic review of the benefit of spacing out retrieval practice · https://doi.org/10.1007/s10648-020-09572-8 · 2021 · T2 · not opened
32. Murray, Horner, Göbel, spacing and testing in mathematics, a meta-analysis · https://eprints.whiterose.ac.uk/id/eprint/229807 · 2025 · T2 · opened (abstract page only)
33. Reddy et al., Unbounded human learning: optimal scheduling for spaced repetition · https://arxiv.org/html/1602.07032 · 2016 · T2 · opened
34. Wilson et al., The eighty five percent rule for optimal learning · https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579 · 2019 · T2 · opened
35. Lionelle et al., Increase performance in CS 2 via a spiral redesign of CS 1 (SIGCSE) · https://par.nsf.gov/servlets/purl/10352318 · 2022 · T2 · opened
36. Matayoshi et al., retention model in ALEKS (AIED): newest skills average 0.64 right later, the topic itself matters most · https://jmatayoshi.github.io/publications/AIED2019_retention_model_preprint.pdf · 2019 · T2 · opened
37. Anki manual, deck options: 90% is the default, workload climbs fast above it · https://docs.ankiweb.net/deck-options.html · 2026 · T1 · opened
38. Xia et al., Optimizing mastery learning by fast-forwarding over-practice steps · https://arxiv.org/pdf/2506.17577 · 2025 · T2 · opened (abstract, introduction, discussion)
