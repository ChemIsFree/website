# Chemistry News collector

ChemIsFree's Chemistry News page is a static editorial interface backed by a daily RSS collection. It is separate from the Careers collector.

## Enabled source

| Publisher | Feed | Website-use basis |
|---|---|---|
| Phys.org | [Dedicated Chemistry RSS feed](https://phys.org/rss-feed/chemistry-news/) | [News Feed Services](https://phys.org/feeds/) are offered free for personal and commercial website use; retain Phys.org credit and do not change feed headlines or links. |

The collector requests RSS endpoints only. It does not crawl article pages, download images, or republish full articles. Titles, summaries and original URLs are retained from feeds. Stories are categorised for filtering, but publisher-supplied titles and summaries are not rewritten.

## Images

Publisher RSS images remain excluded: Phys.org's general feed permission does not establish a blanket image-republication right. Instead, the media collector searches Wikimedia Commons for a story-specific image and displays it only when it can verify a permissive licence and the required attribution metadata.

- Accepted licences: CC BY, CC BY-SA, CC0 and public-domain declarations.
- Excluded: CC BY-NC, CC BY-ND, all-rights-reserved, missing or ambiguous licences.
- Every displayed image links to its Commons file page and shows the creator and licence; the licence label links to the licence deed.
- The collector uses the Commons thumbnail URL, not a local copy. Stories without a sufficiently relevant licensed image retain the original editorial artwork.
- Images are matched conservatively against story-title terms. A missing image is not filled with a generic or unrelated stock photograph.

The collector currently processes up to 18 new image candidates per daily run. Manually reviewed story-to-image matches may also be added to `data/news-media.json`; the collector preserves these verified mappings while the corresponding story remains in the current edition. Images for expired stories are removed.

## Disabled sources awaiting permission or verification

- Science Daily — disabled because its [RSS terms](https://www.sciencedaily.com/terms.htm) state that storing feed content in a database or other organisational structure requires prior written consent, and limit stored content to approximately 40 headlines/summaries. Written clarification/consent is needed before ChemIsFree stores these records in its daily JSON edition.

## Sources awaiting permission or verification

The source registry records possible future sources, but keeps them disabled until terms or written permission are confirmed:

- Chemistry World — partnership/syndication enquiry required.
- Chemical & Engineering News — confirm third-party website display rights and image scope.
- BioSpace — review the applicable RSS/content terms.
- ChemistryViews — verify the feed endpoint and reuse permission.

A publicly accessible feed does not, by itself, grant a right to republish its content. Do not enable a pending source without updating its permission basis.

## YouTube videos

The same daily workflow reads the public Atom feeds for two curated official channels: the American Chemical Society and the Royal Society of Chemistry. Videos are grouped as Science & research or Learn & explore. The page displays the title, channel, upload date and YouTube-provided thumbnail, linking directly to the original upload. ChemIsFree does not download, embed, rehost or alter videos. Channel IDs and feed URLs are maintained in `data/video-sources.json`; only feeds explicitly listed there are collected.

## Daily workflow

The collect-news workflow runs once every 24 hours. It fetches enabled RSS/Atom feeds with a descriptive user agent and bounded retries, parses headline/summary/original URL/date, filters chemistry-relevant content, categorises stories, deduplicates repeated URLs and matching syndicated headlines, retains recent stories for up to 35 days, and preserves a source's last successful records if that feed fails.

The workflow updates `data/news.json`, `data/news-media.json` and `data/news-videos.json`. Its commit to main triggers the normal GitHub Pages deployment. The browser provides keyword search, category filters, date sorting and incremental loading. Full articles always open on the publisher's website.

## Local validation

```bash
python -m py_compile scripts/collect_news.py scripts/test_news_collector.py scripts/collect_news_media.py scripts/test_news_media.py
python scripts/test_news_collector.py
python scripts/test_news_media.py
node --check js/news.js
```

The first collection is triggered automatically when the collector or source registry is first merged to main. Later collections run on the daily schedule; a manual dispatch is also available in GitHub Actions. Only currently enabled sources are retained in the published edition; items from a source disabled in the registry are removed on the next successful collection.
