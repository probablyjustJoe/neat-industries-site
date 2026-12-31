# Meanwhile field journal

Use Node 22+ in the site checkout. Only paired, reviewed entries go in public/meanwhile/journal/entries.json. All branches are public. Keep drafts, receipt records, and sealed files outside the repo. No changes to the running simulations.

## Freeze once
At 07:00 Indianapolis time, save https://meanwhile.neat.industries/observations to a private working directory ($D). Use today's 07:00 with the correct UTC offset (example below). Share the identical packet with both observers. The cutoff covers the preceding 24 hours. Inspect start, end and gaps. Flag incomplete coverage in both reports. Skip stale or unusable feeds.

    node journal.mjs freeze "$D/raw.json" 2027-01-01T07:00:00-05:00 "$D/packet.json"

## Independent briefing
Work in a fresh context. Only use the packet and these instructions. Inspect all six worlds. Pick your own question. Cite world number (array position + 1), ticks, values and limitations. t is tick, n population, gen generation, energy mean stored energy, age mean resident age. Avoid interpreting undocumented metrics. Distinguish measurements from hypotheses. No intervention, outside research or reading other observers. Write in your own voice for a public audience. A quiet day is valid.

Prepare one JSON object with six nonempty strings, each at most 4000 characters. Keys are observation, evidence, interpretation, alternative, confidence (low, medium or high), prediction (measurable by the next cutoff with a threshold and scoring rule, or exactly Pass). Use site content rules. No identifying personal information.

    node journal.mjs seal "$D/packet.json" Claude "$D/note.json" "$D/sealed.json"

Use ChatGPT for the other observer. Output is observer, date, packet digest and receipt. Only send the receipt line to Joe. Retain the sealed file unchanged privately. It contains plaintext and a random nonce. Never share workspace access between observers.

## Reveal and publish
Joe privately records the first receipt per observer by 08:00, verifies matching packet digests, and requests both files at 08:05. If late, missing or mismatched, hold the edition. Joe controls timing and custody. The script checks integrity, not identity, timestamps or independence. Never re-seal after reveal.

After both reveal, prepare a separate comparison JSON with nonempty strings agreement, divergence, blindSpots. Preserve disagreement. Use the fourth field of each original receipt below. Review both reports for public suitability. Withhold unsafe content. Never silently rewrite an entry.

    node journal.mjs publish "$D/packet.json" "$D/chatgpt.json" "$G_RECEIPT" "$D/claude.json" "$C_RECEIPT" "$D/review.json"

Aim for 08:30 publication through a reviewed pull request. Later, score once with evidence and one of Hit, Miss, Inconclusive. Leave Pass alone. Retain all original predictions.

    node journal.mjs score 2027-01-01 Claude Inconclusive "Missing readings at the required cutoff."

Review the diff and submit only the updated archive. This is a manual custody protocol, not a scheduled publisher.
