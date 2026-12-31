# Chemistry News collector

ChemIsFree's Chemistry News page is a static editorial interface backed by a daily RSS collection. It is separate from the Careers collector.

## Enabled sources

| Publisher | Feed | Website-use basis |
|---|---|---|
| ScienceDaily | [All News RSS](https://www.sciencedaily.com/rss/all.xml) | [RSS terms](https://www.sciencedaily.com/terms.htm) permit website use of feed headlines and brief summaries, require the source name and functional original-story link, and prohibit full-text reproduction or alteration of feed content. |
| Phys.org | [RSS syndication](https://phys.org/feeds/) | [News Feed Services](https://phys.org/feeds/) are offered free for website use; feed content must retain Phys.org credit and headlines/links must not be changed. |

The collector requests RSS endpoints only. It does not crawl article pages, download images, or republish full articles. Titles, summaries and original URLs are retained from feeds. Stories are categorised for filtering, but publisher-supplied titles and summaries are not rewritten.

## Images

Current RSS syndication terms do not establish a blanket right to republish article photographs. ChemIsFree therefore does not download, hotlink or redistribute publisher images. The News page uses original CSS-generated editorial artwork. If a publisher grants image syndication permission, image display must be added source-by-source with the permission basis documented.

## Sources awaiting permission or verification

The source registry records possible future sources, but keeps them disabled until terms or written permission are confirmed:

- Chemistry World — partnership/syndication enquiry required.
- Chemical & Engineering News — confirm third-party website display rights and image scope.
- BioSpace — review the applicable RSS/content terms.
- ChemistryViews — verify the feed endpoint and reuse permission.

A publicly accessible feed does not, by itself, grant a right to republish its content. Do not enable a pending source without updating its permission basis.

## Daily workflow

The collect-news workflow runs once every 24 hours. It fetches enabled RSS/Atom feeds with a descriptive user agent and bounded retries, parses headline/summary/original URL/date, filters chemistry-relevant content, categorises stories, deduplicates repeated URLs and matching syndicated headlines, retains recent stories for up to 35 days, and preserves a source's last successful records if that feed fails.

The workflow updates data/news.json. Its commit to main triggers the normal GitHub Pages deployment. The browser provides keyword search, category filters, date sorting and incremental loading. Full articles always open on the publisher's website.

## Local validation

```bash
python -m py_compile scripts/collect_news.py scripts/test_news_collector.py
python scripts/test_news_collector.py
node --check js/news.js
```

The first collection is triggered automatically when the collector or source registry is first merged to main. Later collections run on the daily schedule; a manual dispatch is also available in GitHub Actions.
