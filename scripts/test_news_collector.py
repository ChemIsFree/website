import json, sys, unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import collect_news
ROOT=Path(__file__).resolve().parents[1]
class NewsCollectorTests(unittest.TestCase):
 def test_rss_parsing_preserves_title_and_link(self):
  xml=b"""<rss><channel><item><title>New catalyst advances green synthesis</title><link>https://example.org/story?id=1</link><description><![CDATA[Researchers report a new catalyst for organic synthesis.]]></description><pubDate>Wed, 30 Dec 2026 10:00:00 GMT</pubDate></item></channel></rss>"""
  item=collect_news.parse_feed(xml)[0];self.assertEqual(item["title"],"New catalyst advances green synthesis");self.assertEqual(item["url"],"https://example.org/story?id=1");self.assertEqual(item["published_at"],"2026-12-30T10:00:00Z")
 def test_atom_feed(self):
  xml=b"""<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>New polymer chemistry</title><link href="https://example.org/polymer"/><summary>Materials science and polymer development.</summary><updated>2026-12-30T11:00:00Z</updated></entry></feed>"""
  item=collect_news.parse_feed(xml)[0];self.assertEqual(item["url"],"https://example.org/polymer");self.assertEqual(item["published_at"],"2026-12-30T11:00:00Z")
 def test_relevance(self):
  self.assertTrue(collect_news.classify("A new enzyme inhibitor","Drug discovery research"));self.assertEqual(collect_news.classify("A new telescope image","Astronomers observe a distant galaxy"),[])
 def test_source_specific_feed_can_supply_a_default_category(self):
  self.assertEqual(collect_news.classify("An item with no explicit chemistry keywords","A brief summary.",["research"]),["research"])
  self.assertEqual(collect_news.classify("An unrelated astronomy story","A distant galaxy."),[])
 def test_categories_include_research_and_are_limited(self):
  categories=collect_news.classify("New molecule made by organic synthesis","Chemistry researchers develop a catalyst.");self.assertIn("research",categories);self.assertLessEqual(len(categories),4)
 def test_unsafe_url_rejected(self):
  self.assertEqual(collect_news.parse_feed(b"""<rss><channel><item><title>Not a story</title><link>javascript:alert(1)</link></item></channel></rss>"""),[])
 def test_new_publishers_are_registered_but_not_automatically_collected(self):
  registry=json.loads((ROOT/"data/news-sources.json").read_text(encoding="utf-8"))
  by_id={s["id"]:s for s in registry["sources"]}
  expected={"cen","chemistry-world","nature-chemistry","harvard-chemistry"}
  self.assertTrue(expected.issubset(by_id))
  for source_id in expected:self.assertFalse(by_id[source_id]["enabled"],source_id+" must remain disabled pending rights/endpoint confirmation")
  self.assertEqual(by_id["cen"]["feed_url"],"https://cen.acs.org/feeds/rss/latestnews.xml")
  self.assertEqual(by_id["nature-chemistry"]["feed_url"],"https://www.nature.com/subjects/chemistry.rss")
  self.assertNotIn("feed_url",by_id["harvard-chemistry"])
if __name__=="__main__":unittest.main()
