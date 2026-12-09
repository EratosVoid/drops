# Prove it

Stop letting your coding harness decide when it's done. A script decides.

Your coding harness (Claude Code, Codex, Cursor, whichever you use) writes good code. But left alone, it also
grades its own work, and it'll tell you "done" before it is. This drop takes that call away from it:

1. **Tests first.** Before any code, tell it what the feature should do and have it write the tests.
2. **One script decides.** Your type checks, linter, test suite and the new tests all run from `prove-it.sh`.
   Done means that script exits 0. Nothing else counts.
3. **Hidden tests.** Keep a second set of tests where the harness can't read them. It can't cheat on a
   test it's never seen, so if those pass, the feature really works.
4. **It can't stop early.** In Claude Code, a Stop hook runs `prove-it.sh` every time it tries to finish.
   If anything fails, it gets the output back and keeps working.

## What's inside

| File | What it does |
| --- | --- |
| `prove-it.sh` | The one script that decides done. Edit the `CHECKS` list for your project. |
| `PROMPTS.md` | The three prompts: tests first, hidden tests, build until proved. |
| `AGENTS.md` | Rules to paste into your `AGENTS.md` or `CLAUDE.md`. |
| `.claude/settings.json` | Claude Code: blocks reading the hidden tests and editing the acceptance tests, and adds the Stop hook. |
| `.claude/hooks/stop-until-proved.sh` | The Stop hook. Gives up after 5 tries so a broken check can't loop forever. |

## Set it up (5 minutes)

```bash
npx degit EratosVoid/drops/2026/02-prove-it prove-it
cp prove-it/prove-it.sh your-project/
cp -R prove-it/.claude your-project/        # merge by hand if you already have .claude/settings.json
cat prove-it/AGENTS.md >> your-project/AGENTS.md
```

Then open `prove-it.sh`, change the `CHECKS` list to the commands your project already uses, and run it
once on a clean branch. **It has to pass before you start.** If it's red on day one, every run will fail
for reasons that aren't the harness's fault.

Not using Claude Code? Everything except the Stop hook works anywhere. Tell your harness "you're done
only when `./prove-it.sh` passes" and run the script yourself at the end.

## Why it works

- The person who writes the code shouldn't be the one who decides it's finished. That's true for people
  and it's even more true for a model that wants to please you.
- Tests written from what you asked for, before the code, describe the feature, not the implementation.
- Hidden tests catch the one failure visible tests can't: code shaped to pass the tests instead of doing
  the job.
- The hidden check only says that it failed, never which test, so the fix has to come from the spec.

I build features at work like this now. On the last one, the builder never saw twelve of the tests, and
it passed all twelve.

Made by [Aneesh M Bhat](https://aneeshmbhat.com). MIT licensed.
