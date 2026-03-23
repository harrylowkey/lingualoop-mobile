# Screen Specifications

## FeedScreen `/feed`

| Element | Behaviour |
|---|---|
| Content type badge | Top-left: 🎵 Lyrics / 📜 Poem / 📖 Quote etc. |
| Snippet text | Full sentence; `focus_word` highlighted in accent color |
| Focus word tap | Opens EnrichmentPanel (bottom sheet) |
| Swipe right | Save to SRS → `POST /words` with `inputMethod: 'feed'` |
| Swipe left | Skip — word reappears after 3 cards |
| Bookmark icon | Save without reviewing enrichment |
| Audio button | Play TTS pronunciation (Phase 2) |
| Pull to refresh | Refetch feed |
| Empty state | "You've seen all your words for today 🎉" + due count teaser |

## WordDetailScreen `/feed/:id` and `/library/:id`

| Element | Behaviour |
|---|---|
| Enrichment panel | Full 6-layer panel — see `docs/enrichment-panel.md` |
| Share button | Generate image card → native share sheet |
| Report error | Small link at bottom → `POST /word/:id/report` |
| Back button | Returns to previous screen |

## ReviewQueueScreen `/review`

| Element | Behaviour |
|---|---|
| Due count badge | Count from `GET /review/stats` |
| Streak flame | Animated flame + number |
| Progress ring | Mastered % (mastered / total saved) |
| Start Session button | Navigate to `/review/session` |
| Empty state | "All caught up! 🎉" + confetti animation |
| Backlog warning | If due > 50: "You have a backlog — consider a longer session" |

## ReviewCardScreen `/review/session`

| Element | Behaviour |
|---|---|
| Front | Word (large) + content snippet (small, gray) |
| Back | Translation (large) + register badge + tone badge + 1 AI example |
| Tap to flip | 3D card flip animation — see `docs/review-card.md` |
| Easy button | Green — extends interval, increments ease_factor |
| Hard button | Red — resets to 1 day |
| Swipe up | Skip this card (no SM-2 update) |
| Progress bar | Cards reviewed / total due this session |
| Session end | "Session complete 🧠" screen + streak update + next session due time |

## SavedWordsScreen `/library`

| Element | Behaviour |
|---|---|
| Search bar | Client-side filter on word text |
| Filter chips | All / Due today / Mastered |
| Sort | Newest / Oldest / A–Z |
| FlashList | Use FlashList not FlatList for performance |
| Swipe left on card | Delete with confirmation action sheet |
| Tap card | Navigate to `/library/:id` |

## AddWordScreen `/library/add`

| Element | Behaviour |
|---|---|
| Word input | Text field |
| Auto-translate | Calls `POST /translate` debounced 500ms. Direction: native → target. |
| Translation field | Pre-filled, editable |
| Source sentence | Optional textarea |
| Save button | `POST /words` with `inputMethod: 'manual'` |

## ProfileScreen `/profile`

| Element | Behaviour |
|---|---|
| Streak count + flame | Animated flame |
| Words learned bar chart | This week (7 bars) |
| Stats tiles | Total saved · Mastered · Due today |
| Share streak button | Native share sheet |

## SettingsScreen `/profile/settings`

| Element | Behaviour |
|---|---|
| Native language picker | Triggers re-fetch of feed after change |
| Target language picker | Same |
| Content type grid | Multi-select — 10 icons, min 1 required |
| Daily goal slider | 3 · 5 · 10 snaps |
| Notification toggle | On/off |
| Notification time picker | Hour selector |
| Delete account | Confirmation alert → `DELETE /users/account` → logout |
