# Enrichment Panel

Bottom sheet that appears when user taps a focus word.

## 6 Layers

| Layer | Component | Notes |
|---|---|---|
| 1 — Translation | Large text, accent color | Always shown |
| 2 — Source context | Italic, gray | The snippet the word appeared in |
| 3 — Register + Tone | `RegisterBadge` + `ToneBadge` pills | Colored by value |
| 4 — Collocations | 3 tappable chips | Tap → search that phrase in library |
| 5 — Cultural note | Italic block, border-left accent | Hidden when `null` |
| 6 — AI examples | Two rows: casual + formal | Label each clearly |

## Loading States

```
status = 'pending'  → Show skeleton loaders for layers 3–6
                       Poll GET /word/:id/enrichment every 3s
                       Timeout after 30s → show 'failed' state

status = 'done'     → Show all 6 layers

status = 'failed'   → Show layers 1–2 only
                       Show small message: "Full context unavailable"
                       Show "Report" link
```

## Badge Colors

| Register | Color |
|---|---|
| formal | Blue |
| literary | Purple (accent) |
| informal | Gray |
| slang | Orange |
| technical | Teal |
| colloquial | Yellow |

| Tone | Color |
|---|---|
| neutral | Gray |
| positive | Green |
| negative | Red |
| poetic | Purple |
| melancholic | Blue-gray |
| humorous | Yellow |
| serious | Dark gray |
