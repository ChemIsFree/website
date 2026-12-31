# Chemistry News collector

ChemIsFree's Chemistry News page is a static editorial interface backed by a daily RSS collection. It is separate from the Careers collector.

## Enabled source

| Publisher | Feed | Website-use basis |
|---|---|---|
| Phys.org | [Dedicated Chemistry RSS feed](https://phys.org/rss-feed/chemistry-news/) | [News Feed Services](https://phys.org/feeds/) are offered free for personal and commercial website use; retain Phys.org credit and do not change feed headlines or links. |

The collector requests RSS endpoints only. It does not crawl article pages, download images, or republish full articles. Titles, summaries and original URLs are retained from feeds. Stories are categorised for filtering, but publisher-supplied titles and summaries are not rewritten.

## Images

Current RSS syndication terms do not establish a blanket right to republish article photographs. ChemIsFree therefore does not download, hotlink or redistribute publisher images. The News page uses original CSS-generated editorial artwork. If a publisher grants image syndication permission, image display must be added source-by-source with the permission basis documented.

## Disabled sources awaiting permission or verification

- Science Daily — disabled because its [RSS terms](https://www.sciencedaily.com/terms.htm) state that storing feed content in a database or other organisational structure requires prior written consent, and limit stored content to approximately 40 headlines/summaries. Written clarification/consent is needed before ChemIsFree stores these records in its daily JSON edition.

## Sources awaiting permission or verification

The source registry records possible future sources, but keeps them disabled until terms or written permission are confirmed:

- Chemistry World — partnership/syndication enquiry required.
- Chemical & Engineering News — confirm third-party website display rights and image scope.
- BioSpace — review the applicable RSS/content terms.
- ChemistryViews — verify the feed endpoint and reuse permission.

A publicly accessible feed does not, by itself, grant a right to republish its content. Do not enable a pending source without updating its permission basis.

## YouTube videos\n\nThe same daily workflow reads the public Atom feeds for two curated official channels: the American Chemical Society and the Royal Society of Chemistry. Videos are grouped as Science & research or Learn & explore. The page displays the title, channel, upload date and YouTube-provided thumbnail, linking directly to the original upload. ChemIsFree does not download, embed, rehost or alter videos. Channel IDs and feed URLs are maintained in `data/video-sources.json`; only feeds explicitly listed there are collected.\n\n## Daily workflow

The collect-news workflow runs once every 24 hours. It fetches enabled RSS/Atom feeds with a descriptive user agent and bounded retries, parses headline/summary/original URL/date, filters chemistry-relevant content, categorises stories, deduplicates repeated URLs and matching syndicated headlines, retains recent stories for up to 35 days, and preserves a source's last successful records if that feed fails.

The workflow updates `data/news.json`, `data/news-media.json` and `data/news-videos.json`. Its commit to main triggers the normal GitHub Pages deployment. The browser provides keyword search, category filters, date sorting and incremental loading. Full articles always open on the publisher's website.

## Local validation

```bash
python -m py_compile scripts/collect_news.py scripts/test_news_collector.py
python scripts/test_news_collector.py
node --check js/news.js
```

The first collection is triggered automatically when the collector or source registry is first merged to main. Later collections run on the daily schedule; a manual dispatch is also available in GitHub Actions. Only currently enabled sources are retained in the published edition; items from a source disabled in the registry are removed on the next successful collection.
