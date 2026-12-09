# The three prompts

Use them in order, in separate sessions if you can, so the builder never wrote its own tests.

## 1. Tests first (before any code)

```
Here is what this feature should do:

<paste what you want, in plain words, plus any edge cases you care about>

Turn that into a numbered list of acceptance criteria, one behaviour each.
Then write one test per criterion in tests/acceptance/. Don't write any feature code.
Every test should fail right now, for the right reason. Run them and show me that.
```

## 2. Hidden tests (you keep these)

```
Using the same acceptance criteria, write a second, different set of tests
that check the same behaviour from another angle: other inputs, edge cases, a
second way to observe the result. Save them to ~/hidden-tests/<project>/.
These are for me. The builder will never see them.
```

Then make sure your harness can't read that folder (`.claude/settings.json` in this drop does it for Claude Code).

## 3. Build until it's proved

```
Build the feature so every test in tests/acceptance/ passes.
You are done only when ./prove-it.sh exits 0. Read AGENTS.md first.
Don't touch the acceptance tests.
```
