# Birthday gift

A birthday surprise you can make in about 10 minutes and send as a link.

The link opens on the top of a wrapped gift: ribbons, a big bow and a tag with their name. One tap
unwraps it, slowly: the bow lifts away and the ribbons slide off, the flaps swing open, and a photo of
them rises out of a glowing box with confetti. Then, one slide at a time: their
name, your favourite photos together shown full screen like stories,
wishes from friends and family, and a cake with candles they blow out at the end.

## The easy way (no coding)

1. Download [`birthday-gift.zip`](https://github.com/EratosVoid/drops/releases/download/01-birthday/birthday-gift.zip) and unzip it.
2. Open `gift.json` in any text editor and change the name, note, captions and wishes.
3. Put your photos in the `photos` folder (`1.jpg`, `2.jpg`, ...).
4. Drag the whole folder onto [app.netlify.com/drop](https://app.netlify.com/drop). You get a link.
5. Send it.

`HOW-TO.txt` inside the zip walks through each step, including your own song and
locking the box until the day.

## For developers

```bash
npx degit EratosVoid/drops/2026/01-birthday birthday
cd birthday
npm install
npm run dev
```

- Content lives in `public/gift.json` and photos in `public/photos/`.
- The page reads `gift.json` when it loads, so the built site can be edited without rebuilding.
  That is what makes the no-code path work.
- `npm run package` builds the site and zips it, with `HOW-TO.txt`, into `birthday-gift.zip`.
- Deploys anywhere static: Netlify, Vercel, Cloudflare Pages, GitHub Pages (set `BASE` for a project page).

## gift.json

| Field | What it does |
| --- | --- |
| `to` | Their name. Shown on the gift tag and as the big headline. |
| `from` | Who it is from. Shown under the note and in the footer. |
| `birthday` | Their date, `YYYY-MM-DD`. Shows a countdown before the day. |
| `age` | Optional. Shows a "Turning 25" badge. |
| `lockUntilBirthday` | `true` keeps the gift wrapped until the day. |
| `note` | Your message under their name. |
| `memories` | Full-screen photo moments: `photo`, `caption`, `when`. |
| `wishes` | Notes from people: `name`, `message`, optional `photo`. |
| `coverPhoto` | The photo that rises out of the box. Defaults to the first memory. |
| `closing` | The line that appears after the candles are blown out. |

## Details

- No buttons and no libraries. Every tap anywhere does the next thing (open, next slide, next photo,
  blow a candle), and a small pill at the bottom says what the next tap does. The unwrapping is
  CSS 3D, and the confetti is a tiny canvas script.
- The link preview never shows the name, so it stays a surprise until they open it.
- Respects "reduce motion" settings, and works with a keyboard.

Sample photos are AI generated.
MIT licensed. Free to use for anyone you love.
