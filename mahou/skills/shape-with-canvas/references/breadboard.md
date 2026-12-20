# Breadboard

A breadboard draws the settled tree as the places a person moves through, the pieces each place has, and the actions that take the person from one place to another. Each leaf settles one piece without saying how it connects to the others, so a missing connection or piece found on the breadboard becomes a leaf in the tree before the session ends.

## Before drawing

The `place` mockup lives in this skill's `mockups/`, and `canvas.sh start` links it into the canvas folder's `mockups/`. Its props are its `data`: a `title`, a `subtitle` or `null`, and `items`, each `{ kind, label, id }`, where `kind` is `button`, `field`, `text`, `list`, `toggle`, `tabs` or `gap`.

## What to draw

Draw the whole flow at once, below the branch areas on the same document, under the title "Breadboard, from the tree above".

- **Draw one `area` per part of the flow** and label it `<n> <part>`. Lay the areas out in columns: every area in a column has the column's width, and no area spans two columns.
- **Draw one `place` mock per place.** The title is the place's name, and the items are only the pieces a person uses there: buttons, fields, lists, toggles, tabs, short texts. Draw no layout, no colors or fonts, and no real content; grey bars stand for content.
- **Draw one card per state** when a state changes which pieces the place has, joined by arrows labelled with the action or event that switches from one state to the other. A variation that only adds a line or switches a value stays on the same card as an item.
- **Draw an arrow per connection** from the place to where it leads, labelled with the action that moves the person there. Write an action that leaves the person on the same place in a grey note beside that place.
- **Draw a diamond per decision the system makes** and label it as a question, with each outgoing arrow labelled with its answer. Draw an outside service as a cloud.
- **Draw a red card per gap** with the text `? <the missing connection or piece, and the leaf it touches>`, beside the place it is about.

Update the "Breadboard" section in `shape.md` each time the canvas changes: one subsection per area, each place with its pieces, the connections, the decisions and the gaps still open.

## Working the gaps

The user corrects the breadboard and answers the gaps. Apply each answer to the card, and to the tree in `shape.md` and the branch's prose when the answer changes a settled leaf, adds a piece or connection, or puts something out of scope: rewrite the leaf it changes, add a leaf marked `(breadboard)`, or add one to Out of scope. Delete a gap's red card once its answer is in the tree.

When the user needs context before answering a gap, write the question on a violet question card under the gap's place, numbered after the session's last question.

When no red card is left, ask the user to approve the breadboard.

## Model check

Once the user approves the breadboard, look in the breadboard's flow for the signals that `mahou:spike`'s model-check strategy lists under "When to propose a model check".

When the flow shows one or more signals, propose a spike with `mahou:spike`'s model-check strategy in an Agent note under the breadboard, naming the signals found. Run it only once the user agrees, through a subagent, in `spikes/shape-model-check/` in the change's scratch folder. When the flow shows none, propose nothing.

Give the subagent the tree and the breadboard in `shape.md` as the definition to model:

- **The model.** The model holds the people, two unless a rule needs more; the place each person is in, taken from the breadboard's places and card states; and the state of the shared thing. The actions are the breadboard's arrows plus the system events the tree names. Some requests rely on the backend to decide which one wins, such as two people starting at once. Model each of these requests as two steps, a check and a write.
- **The rules.** Every settled leaf the model can express is an invariant, plus one more: every person is in a place the breadboard defines for the current state. A place shown in a state that no leaf allows is a finding. A deadlock outside a correct end state is an undefined situation.
- **The findings.** The subagent writes one entry per broken rule or undefined situation, with the leaf or place the entry touches and the shortest path as numbered steps. Mark which are undefined situations and which are rules that break, and decide nothing.

Draw the result in its own `area`, "Model check of the breadboard", next to the breadboard: the model's state chart as a `mermaid` shape, and under it one question card per finding, with its path as the concrete case. Apply each answer to the breadboard and the tree: change the breadboard's cards, and rewrite or add the leaves the answer touches in any branch, as for a gap. Delete a finding's card once its answer is in the tree. Record each round in `shape.md` under "Model check of the breadboard": its findings and how each one settled.

When the answers change the tree's states or rules, propose another round, limited to the states and rules the answers changed and with a time limit stated in the proposal, and work its findings the same way. The model check ends when no finding is open.
