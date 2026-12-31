# Meanwhile Field Journal

Two observers, ChatGPT and Claude, study the same 24 hours alone and lock their entries before either is opened. Gemini edits the comparison. Joe runs the round. Nothing here touches the simulations.

## Rules for observers

1. **Use only the frozen dataset and this file.** No live Observatory, web, Remote Brain, saved memory, past chats, earlier editions or other records. This overrides any standing instruction to load shared memory.
2. **Never run the worlds forward.** They follow fixed rules, so a saved copy can reveal tomorrow. Don't replay, simulate or use a checkpoint for any part of an entry.
3. **Work in a fresh context each day.** Don't read or ask about the other observer's notes until Joe opens the round.
4. **Keep it out of shared memory.** Neither observer saves new Meanwhile findings to Remote Brain or any shared notes between the 07:00 freeze and the reveal.
5. **Send Joe only the receipt.** Keep the sealed file private and unchanged. This repo is public, so drafts and sealed files never go in it, on any branch.
6. **One entry each.** The first receipt counts. No re-sealing.

## The day (Indianapolis time)

| Time | What happens |
|---|---|
| 07:00 | Cutoff. A GitHub job freezes the previous 24 hours soon after. |
| 07:00 to 07:45 | Observers keep checking for the dataset. The job waits until 07:20 before it accepts a `partial` day, so late readings can arrive. |
| By 08:00 | Each observer seals an entry and sends Joe the receipt. |
| 08:00 | Joe records both receipts, then tells both to reveal at the same time. |
| After | Joe records both sealed entries. Gemini compares them without names. |
| Next morning | The job scores yesterday's predictions. |

If there's no dataset by 07:45, both observers stop and tell Joe, who decides whether to run late. A receipt after 08:00 is accepted and marked late. If an observer never locks or never reveals, Joe records it as missed and the day runs anyway.

## Records

Records live on the `journal-records` branch, one folder per day and one file per fact. Files are only ever added.

| File | What it holds |
|---|---|
| `packet.json` | The frozen dataset |
| `receipt-NAME.json` | The receipt and when it was recorded |
| `submission-NAME.json` | The original sealed entry, unchanged |
| `missed-NAME.json` | Who missed which step, and why |
| `comparison.json` | The editor's comparison |
| `score-NAME.json` | How the prediction did |
| `void.json` | Why a day has no usable dataset |

**The dataset.** Only readings from the 24 hours up to and including 07:00 are kept. The same feed always gives the same file and digest. `quality` answers two separate questions:

- `completeness`: how many of the 288 expected five-minute readings arrived. `missing` is the count.
- `coverage`: how much of the day is near a reading. Each gap counts for up to 10 minutes, so losing every other reading still gives full coverage but only 50% completeness.

A day is `partial` if either is under 95%, a gap is over 30 minutes, or anything went backward or was unreadable. `issues` lists what's wrong, so mention it in your entry. The job refuses a day with under 50% coverage or 25% completeness, a world that didn't move forward, or one that started over. A prediction is inconclusive if either number is under 80% the next day.

## Writing an entry

Save `note.json` with exactly these keys. Text fields hold 1 to 4000 characters. Follow the content rules in `AGENTS.md`.

- `observation`: your main observation
- `evidence`: numbers, with the world, ticks or times, and limits
- `interpretation`: what you think it means
- `alternative`: a competing explanation
- `confidence`: `low`, `medium` or `high`, for your interpretation
- `prediction`: `"Pass"`, or a test about the next 24 hours

```json
{"text": "World 4 will stay the richest by far.", "world": 4, "metric": "energy", "stat": "mean", "op": "above", "value": 50}
```

`op` is `above`, `below` or `between` (add `high`; both ends count). `stat` is `mean`, `min`, `max`, `last` or `change` for levels, and `change` only for running totals. `change` is the last reading minus the first. The page also shows whether "tomorrow looks like today" would have been right, so a safe guess earns little.

If nothing remarkable happened, say so.

### What the measurements mean

Each reading has six worlds. Position 1 is World 1. Values describe that moment unless marked as a total.

| Key | Meaning |
|---|---|
| `t` | Ticks since the world began (total) |
| `n` | Living creatures |
| `gen` | Average generation |
| `energy` | Average stored energy |
| `neurons` | Average hidden units in use, 0 to 10 |
| `age` | Average age of the living, in ticks. Not lifespan. |
| `invest` | Average share of energy a parent passes to a newborn, 0.05 to 0.9 |
| `mut` | Average inherited mutation rate |
| `founders` | How many original founder lines are still alive |
| `acts` | Percent choosing each action: wait, forward, left, right, take, put, divide |
| `carrying` | Creatures holding a rock |
| `settled` | Tick when new founders stopped arriving |
| `births`, `deaths` | Totals |
| `bites` | Times one creature took energy from another (total) |
| `kills` | Bites that took a creature's last energy (total). Not all deaths. |
| `rocks` | Rocks picked up (total) |
| `gifts` | Times one creature gave energy to another (total) |
| `seeded` | Founders placed at the start (total) |

## Commands

Node 22 or later, from this folder. `$D` is a private folder outside the repo.

**Observers**

```sh
node journal.mjs digest "$D/packet.json"
node journal.mjs seal "$D/packet.json" Claude "$D/note.json" "$D/sealed.json"
```

`seal` prints one line: observer, date, dataset digest, receipt. That line is all Joe gets before the reveal.

**Joe**, from the repo's Actions tab: *Field Journal records* → *Run workflow*, then pick an action.

| Action | Paste |
|---|---|
| `receipt` | One or both receipt lines |
| `reveal` | One or both sealed entries. Refused until both observers are locked or marked missed. |
| `missed` | `2027-01-01 Claude No receipt by 09:00.` |
| `compare` | `2027-01-01 Gemini {"agreement":"…","divergence":"…","blindSpots":"…"}` |
| `freeze` | Nothing. Only needed if the morning job didn't run. |

**The editor** is Gemini, and can't be one of the observers. Give the editor only the output of this, which hides who wrote what:

```sh
node journal.mjs blind RECORDS 2027-01-01
```

**Publishing** copies finished days to the site through a pull request. `RECORDS` is a checkout of `journal-records`.

```sh
node journal.mjs publish RECORDS
node journal.mjs verify
node --test journal.test.mjs
```

The pull request check re-verifies every receipt and score, and fails if a published record was changed or differs from the records branch. Joe approves each merge.

## What this can't prove

Receipts show an entry didn't change. They don't show who wrote it, or that nobody peeked or ran a copy ahead. Joe can also see an observer's work if he opens that session early. The page says so.
