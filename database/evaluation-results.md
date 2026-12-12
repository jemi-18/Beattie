# Beattie design evaluation

Database: `beattie-demo.db`, 275 entries, 3 accounts.
Insights worked out as of Sunday, December 6, 2026 at 11:00 p.m. (America/Toronto).
The sample data is synthetic, made for our three personas. It is not from real people.

## A. What Insights finds for each persona

### The student

91 meals and 18 urges. Points 2365 (level 5, Flourishing), streak 27 days.
Urges: 5 passed, 6 eased, 4 ate, 3 not answered.

What helped (from `copingStats`):

| Option | Tried | Helped |
|---|---|---|
| Text someone | 5 | 4 |
| Ride the wave | 8 | 5 |
| Planned snack | 5 | 2 |

Notes the Insights page shows (from `insightNotes`):

> Urges tend to show up late at night, most often on Tuesdays.
> Stressed was the feeling most often underneath an urge.
> Text someone helped 4 of the 5 times you tried it.
> 11 urges passed or eased after you paused. That’s worth noticing.
> After 36 of 57 checked-in meals, you felt more settled than before.
> You often arrived at meals tired and left calm.

- PASS: urge heads-up time is late nights (found: late nights, from 22:00)
- PASS: most common feeling is Stressed (found: Stressed)
- PASS: "What's worked for you" suggests an option that really helped this person (found: Text someone, 4 of 5)

### The shift worker

53 meals and 8 urges. Points 1365 (level 4, Rooted), streak 2 days.
Urges: 2 passed, 2 eased, 2 ate, 2 not answered.

What helped (from `copingStats`):

| Option | Tried | Helped |
|---|---|---|
| Step outside | 7 | 4 |
| Planned snack | 1 | 0 |

Notes the Insights page shows (from `insightNotes`):

> Urges tend to show up in the morning, most often on Fridays.
> Tired was the feeling most often underneath an urge.
> Step outside helped 4 of the 7 times you tried it.
> 4 urges passed or eased after you paused. That’s worth noticing.
> After 20 of 37 checked-in meals, you felt more settled than before.

- PASS: urge heads-up time is mornings (found: mornings, from 7:00)
- PASS: most common feeling is Tired (found: Tired)
- PASS: "What's worked for you" suggests an option that really helped this person (found: Step outside, 4 of 7)

### The homebody

90 meals and 15 urges. Points 2360 (level 5, Flourishing), streak 15 days.
Urges: 2 passed, 7 eased, 5 ate, 1 not answered.

What helped (from `copingStats`):

| Option | Tried | Helped |
|---|---|---|
| Ride the wave | 3 | 2 |
| Text someone | 11 | 7 |
| Planned snack | 1 | 0 |

Notes the Insights page shows (from `insightNotes`):

> Urges tend to show up mid-afternoon.
> Bored was the feeling most often underneath an urge.
> Ride the wave helped 2 of the 3 times you tried it.
> 9 urges passed or eased after you paused. That’s worth noticing.
> After 26 of 65 checked-in meals, you felt more settled than before.
> You often arrived at meals calm and left content.

- PASS: urge heads-up time is afternoons (found: afternoons, from 15:00)
- PASS: most common feeling is Bored (found: Bored)
- PASS: "What's worked for you" suggests an option that really helped this person (found: Ride the wave, 2 of 3)

## B. Design rules

- PASS: no column stores calories, weight, portions or amounts (20 columns checked)
- PASS: foods hold only a name and tags (keys: id, name, tags)
- PASS: Insights notes have no diet words or scores (17 notes checked)
- PASS: an urge earns the same points whether it passed or the person ate (30 and 30)
- PASS: one rest day does not break a streak; a two-day gap restarts it gently (homebody streak: 15 days, expected 15)
- PASS: with only two urges, Insights does not claim a pattern yet
- PASS: every entry belongs to exactly one account (275 of 275)
- PASS: urge results are saved and read back (35 of 41 answered)

## C. What we learned

- The student: Beattie suggests Text someone (4 of 5) over Ride the wave (5 of 8), because it ranks by rate. A high rate from a few tries can outrank an option that helped more often.
- The homebody: Beattie suggests Ride the wave (2 of 3) over Text someone (7 of 11), because it ranks by rate. A high rate from a few tries can outrank an option that helped more often.
- Future work: weigh the suggestion by how many times an option was tried, not only its rate.

## Result: 17 passed, 0 failed
