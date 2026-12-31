import sys, unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import collect_news_media as media

class NewsMediaTests(unittest.TestCase):
    def test_allowed_licenses_are_permissive_and_attributed(self):
        self.assertTrue(media.allowed_license("CC BY 4.0"))
        self.assertTrue(media.allowed_license("CC BY-SA 3.0"))
        self.assertTrue(media.allowed_license("CC0 1.0"))
        self.assertTrue(media.allowed_license("Public domain"))
        self.assertFalse(media.allowed_license("CC BY-NC 4.0"))
        self.assertFalse(media.allowed_license("All rights reserved"))

    def test_search_terms_remove_generic_news_words_and_split_hyphenated_terms(self):
        terms = media.search_terms("Revealing hidden electronic redistribution behind nickel-catalyzed urea oxidation")
        self.assertEqual(terms, ["nickel", "catalyzed", "urea", "oxidation"])

    def test_commons_image_requires_license_and_relevance(self):
        payload = {
            "query": {
                "pages": {
                    "1": {
                        "title": "File:Nickel catalyst.jpg",
                        "imageinfo": [{
                            "mime": "image/jpeg",
                            "width": 1200,
                            "height": 800,
                            "thumburl": "https://upload.wikimedia.org/thumb.jpg",
                            "descriptionurl": "https://commons.wikimedia.org/wiki/File:Nickel_catalyst.jpg",
                            "extmetadata": {
                                "LicenseShortName": {"value": "CC BY 4.0"},
                                "LicenseUrl": {"value": "https://creativecommons.org/licenses/by/4.0/"},
                                "Artist": {"value": "A. Chemist"},
                                "ImageDescription": {"value": "Nickel catalyst used for urea oxidation chemistry"}
                            }
                        }]
                    }
                }
            }
        }
        story = {"title": "Nickel catalyst for urea oxidation chemistry"}
        image = media.choose_commons_image(story, payload)
        self.assertIsNotNone(image)
        self.assertEqual(image["creator"], "A. Chemist")
        payload["query"]["pages"]["1"]["imageinfo"][0]["extmetadata"]["LicenseShortName"]["value"] = "CC BY-NC 4.0"
        self.assertIsNone(media.choose_commons_image(story, payload))
        payload["query"]["pages"]["1"]["imageinfo"][0]["extmetadata"]["LicenseShortName"]["value"] = "CC BY 4.0"
        payload["query"]["pages"]["1"]["imageinfo"][0]["extmetadata"]["Artist"]["value"] = ""
        self.assertIsNone(media.choose_commons_image(story, payload))

    def test_youtube_atom_feed(self):
        source = {
            "id": "rsc",
            "name": "Royal Society of Chemistry",
            "channel_url": "https://www.youtube.com/channel/UCRaqrYgbZAdqCl-_tpG150Q",
            "category": "learn-explore",
            "category_label": "Learn & explore"
        }
        xml = b"""<feed xmlns="http://www.w3.org/2005/Atom" xmlns:yt="http://www.youtube.com/xml/schemas/2015" xmlns:media="http://search.yahoo.com/mrss/"><entry><id>yt:video:abcDEF12345</id><yt:videoId>abcDEF12345</yt:videoId><title>New chemistry explainer</title><published>2026-12-30T12:00:00+00:00</published><author><name>Royal Society of Chemistry</name></author><link rel="alternate" href="https://www.youtube.com/watch?v=abcDEF12345"/><media:group><media:thumbnail url="https://i.ytimg.com/vi/abcDEF12345/hqdefault.jpg"/></media:group></entry></feed>"""
        items = media.parse_youtube_feed(xml, source)
        self.assertEqual(len(items), 1)
        self.assertEqual(items[0]["id"], "abcDEF12345")
        self.assertEqual(items[0]["url"], "https://www.youtube.com/watch?v=abcDEF12345")
        self.assertEqual(items[0]["category"], "learn-explore")
        self.assertEqual(items[0]["source_id"], "rsc")

if __name__ == "__main__":
    unittest.main()
