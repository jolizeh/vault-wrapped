

# Vault Wrapped 🎁

<img width="1536" height="996" alt="recap-01-summary" src="https://github.com/user-attachments/assets/d375d92a-282a-4afd-ac1e-3c6d4a65611c" />



**Your year in notes, wrapped.** Vault Wrapped turns your Obsidian into a colourful year-in-review. Share it as a PDF or screenshot.

Works **100 % offline**. No AI, no account, no tracking, no other plugins required.

Most year-in-review tools for Obsidian are dashboards. Vault wrapped creates a scrollable recap with clickable links instead. If you want to share your year, you can opt in to a share card in story or square format with a palette you choose (does not contain note titles). And because iCloud and sync tools can scramble file dates, Vault Wrapped hides numbers it can't trust instead of showing you something misleading.

**Dark mode available**

<img width="1536" height="996" alt="Bildschirmfoto 2026-12-12 um 01 42 13" src="https://github.com/user-attachments/assets/6304006e-72cf-4564-88f0-4e9b4093d2f4" />


---

## Table of contents

- [Why Vault Wrapped](#why-vault-wrapped)
- [What you get](#what-you-get)
- [Takeaways: what to do next](#takeaways-what-to-do-next)
- [Share card (optional)](#share-card-optional)
- Developer mode (optional)
- [How to use](#how-to-use)
- [Daily notes or not? Both work](#daily-notes-or-not-both-work)
- [Keep your graph clean](#keep-your-graph-clean)
- [Settings](#settings)
- [How things are counted](#how-things-are-counted)
- [Privacy](#privacy)
- [FAQ](#faq)
- [Installation](#installation)
- [Support](#support)

---

## What you get

A new note, `Wrapped/Wrapped 2026.md`, made of pastel colored cards:

| Card | What it shows |
|---|---|
| 🎉 **Your year** | New notes, words written, active days |
| 🔢 **Big numbers** | Notes · words · links · tags |
| ✍️ **What you wrote** | Average note length, your longest note, first and last note of the year, older notes you revisited |
| 🕸️ **Your knowledge graph** | Links created, your most-linked note, your biggest hub, orphan notes |
| 🏷️ **Your topics** | Top tags, brand-new tags, busiest folders |
| 📅 **Your rhythm** | Strongest month (with bar chart), favourite weekday, favourite time of day, longest streak, most productive day |
| 🗂️ **Your year in notes** | Four index cards: the first page, the big day (with one of its notes), on a roll (longest streak and the note it started with), the quiet stretch (longest break) |
| 📓 **Your daily notes** | Count, share and longest journaling streak (only if you use daily notes) |
| 🃏 **Your note-taker card** | A collectible card with four stats (Connection, Depth, Range, Rhythm). Your type is the bar that stands out: Networker, Deep Diver, Curator, Journaler or All-Rounder |
| 💡 **Takeaways** | Unfinished thoughts, forgotten treasures, topics without a home, abandoned tags, your writing slot |
| 📈 **Compared to last year** | Notes, words, links and tags vs. the year before, as paired bars |

<img width="1536" height="586" alt="recap-02-what-you-wrote" src="https://github.com/user-attachments/assets/fec9be55-7111-435c-8303-4fcde32df91e" />

<img width="1536" height="634" alt="recap-03-knowledge-graph" src="https://github.com/user-attachments/assets/ecc63a1b-1234-4e11-af54-ba74ac07c5f1" />


Every note name in the text is a clickable link, so you can jump straight from your recap to the note it talks about.

## Why Vault Wrapped

- **It stays yours.** The recap is a plain Markdown note in your vault, still readable if you uninstall the plugin. No dashboard. No unusable png.
- **Back to your notes.** Your first page, biggest day or longest streak all link to actual notes, so the recap leads you back into your own writing.
- **Only the folders you pick.** Build your recap from selected folders instead of the whole vault. You can exclude attachments or templates.
- **No misleading numbers.** If sync or iCloud scrambles file dates, Vault Wrapped hides the numbers it can't trust instead of showing you something wrong.

<img width="1536" height="870" alt="recap-04-topics" src="https://github.com/user-attachments/assets/81a2149d-ac5e-4c10-aad9-724391695c8d" />

<img width="1536" height="724" alt="recap-06-year-in-notes" src="https://github.com/user-attachments/assets/3ac28c58-0d10-4742-81ea-88437dcd4132" />


## Takeaways: what to do next

A report is only as good as the conclusions you draw from it. So every recap includes a **Takeaways** card. Each item only appears when its rule applies:

| Takeaway | What it tells you | How it's worked out |
|---|---|---|
| **Unfinished thoughts** | Short notes waiting to grow | Notes from this year with fewer than 50 words, the most-linked first (if others point to it, it matters) |
| **Forgotten treasures** | Long notes worth a reread | More than 500 words, not edited for 6+ months, linked at most once. Hidden when file dates look unreliable |
| **Topics without a home** | Tags that deserve an overview note | 5+ notes share a tag, but no note is named like the tag or links to at least half of them |
| **Abandoned tags** | Tags to keep, merge or let go | Tags used only once, plus look-alike spellings (`#book` / `#books`, one letter off) |
| **Your writing slot** | When you write most | Most common weekday plus the busiest 3-hour window. Needs real times |

<img width="1536" height="1460" alt="recap-09-takeaways" src="https://github.com/user-attachments/assets/b97a628b-926a-4fac-bcb2-d9324c8cf5c0" />


**Did you make it?** Your takeaways are saved. Next year's recap starts the takeaways with a check of last year's goals: reached or not yet.

## How to use

1. Click the 🎁 **gift** icon in the left ribbon, or run **“Create year in review”** from the command palette.
2. Pick the **year**.
3. Optional: tick the **folders** you want to include. Nothing ticked = whole vault.
4. Click **Create recap**. Your recap opens in reading view.

Run it again any time; the note for that year (and folder selection) is updated.

## Daily notes or not? Both work

Vault Wrapped figures out **which date a note belongs to**:

| You… | Date used |
|---|---|
| keep **daily notes** (`2026-03-14.md`, `14.03.2026.md`, `20260314.md`) | the date in the file name |
| put a date in the **frontmatter** (`created:`, `date:`) | that date |
| have a date somewhere in the **file name** (`Meeting 2026-03-14`) | that date |
| none of the above | the file's **creation date** |

Daily notes are detected automatically (10 or more notes named like a date). Then you get an extra journaling card, and daily notes are not counted as “orphans”. You can also switch this on or off yourself.

> **Tip:** Syncing or moving a vault can reset file creation dates. If many notes share the same creation day, the recap shows a gentle warning and how to fix it.

<img width="1536" height="1262" alt="recap-05-rhythm" src="https://github.com/user-attachments/assets/4f44fc2e-fde5-4de8-9004-e2d0121f9886" />


## Settings

| Setting | What it does | Default |
|---|---|---|
| Language | Language of the recap (English / Deutsch) | English |
| Date source | Automatic, frontmatter field, date in file name, file creation date, file modification date | Automatic |
| Frontmatter fields | Which fields hold a date (first filled one wins) | `created, date, erstellt` |
| Daily notes | Detect automatically / I use daily notes / I don't | Automatic |
| Daily notes folder | Optional, helps detection | – |
| Default folders | Folders pre-selected when creating a recap | whole vault |
| Always exclude | Folders never counted (templates, archive…) | – |
| Output folder | Where recaps are saved | `Wrapped` |
| Compare with previous year | Adds the year-over-year card | on |
| Open after creating | Opens the recap right away | on |
| Show recap in graph view | Normal links (on) or graph-neutral links (off) | off |
| Share card | Create a share image, with format and palette | off |
| Color scheme | Iterate between light and dark mode | System settings |

## Share card (optional)

Tick **“Create a share card image”** when creating a recap and pick a format and colour palette:

| Format | Best for |
|---|---|
| 9:16 | Stories (Instagram, WhatsApp) |
| 4:5 | Feed posts |
| 1:1 | Square posts, chats |

####

<img width="360" height="640" alt="scorecard-midnight-9x16" src="https://github.com/user-attachments/assets/200604db-ef23-4614-8dd9-4113f06601c7" />

#####

<img width="400" height="500" alt="scorecard-sage-4x5-note-lengths" src="https://github.com/user-attachments/assets/8ca1c8d4-e669-4fec-b390-4374771bf994" />

####

<img width="400" height="400" alt="scorecard-pastel-1x1" src="https://github.com/user-attachments/assets/072e852a-8669-46bc-930d-d56fda69d606" />

Palettes: Soft Pastel, Midnight, Peach, Sage. The PNG is saved in your `Wrapped` folder and shown in the recap. It shows your numbers, your top 3 tags (9:16) and a **heat map of your year**, one square per day. If your file dates look unreliable (e.g. after syncing), it shows your note lengths instead. No note names.

## Keep your graph clean

Your recap mentions many of your notes. If it used normal links, the graph view would connect it to all of them and it would sit in the middle of your graph as one big hub.

So by default (**“Show recap in graph view”** off) you can still click every note name in the recap, but the graph draws **no connections** to it. The recap is just one lonely dot. To hide that dot too, open the graph view and type `-path:Wrapped` into the filter search box.

Turn the setting on if you *want* the recap connected in your graph.

## How things are counted

- **Notes:** Markdown files whose date falls in the selected year, inside the selected folders.
- **Words:** text without frontmatter, code blocks and `%%comments%%`.
- **Links:** resolved links to other notes.
- **New tags:** tags used this year that never appeared in earlier notes.
- **Orphans:** notes with no links in or out (daily notes excluded).
- **Time of day:** only shown when real times are known (not for dates taken from file names).
- The recap folder itself is never counted.

## Privacy

Everything happens locally on your device. Vault Wrapped makes **no network requests** and collects **no data**. Before you share a PDF, check that you're happy with the note names it shows.

## FAQ

**Do I need Dataview or any other plugin?** No.

**Does it use AI?** No. The text is written from templates and rules, so the same year always gives the same recap.

**Can I make a recap for just one project?** Yes, tick only that folder when creating the recap.

**Can I edit the recap?** Yes, it's a normal note. Re-running the recap for the same year overwrites it, so rename the note if you want to keep your edits.

**My numbers look off.** Check the date source in the settings and look at the “How this was counted” box at the bottom of your recap.

## Installation

**From Community Plugins:** Settings → Community plugins → Browse → search “Vault Wrapped” → Install → Enable.

**Manually:** copy `main.js`, `manifest.json` and `styles.css` into `<your vault>/.obsidian/plugins/year-wrapped/`, then enable the plugin in Settings → Community plugins.

## Support

Vault Wrapped is free and open source. If you liked your Obsidian wrapped, you can [buy me a coffee on Ko-fi ☕](https://ko-fi.com/joliz).
I will also write about Obsidian on [Substack](https://substack.com/@jolizeh).

---

I would love to see your wrap up! Share it in Discussions or open an issue for bugs and ideas. 💕
