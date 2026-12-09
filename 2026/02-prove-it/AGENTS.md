## Definition of done

- You are done only when `./prove-it.sh` exits 0 and prints PROVED. Saying it works is not done.
- Never edit, skip or delete anything in `tests/acceptance/`. Those tests are the spec. If one looks wrong, stop and ask.
- Never add `.skip`, `.only`, or catch blocks that hide a failure to get a check to pass.
- If a check fails on code you didn't touch, say so and show the output. Don't paper over it.
- Before you say you're finished, paste the last 10 lines of `./prove-it.sh` output.
