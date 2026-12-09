import csv
import io
import json
import os
import sys
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from unittest import mock

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(REPO_ROOT, "engine"))
import dstack  # noqa: E402


def _write_csv(path, fieldnames, rows):
    with open(path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)


class TestDstackEngine(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.practices_csv = os.path.join(self.tmp.name, "practices.csv")
        self.motion_csv = os.path.join(self.tmp.name, "motion-practices.csv")
        self.styles_csv = os.path.join(self.tmp.name, "style-recipes.csv")

        p_fields = ["Category", "Topic", "Practice", "Why", "Do", "Don't", "Specs", "Severity"]
        _write_csv(self.practices_csv, p_fields, [
            {
                "Category": "accessibility",
                "Topic": "high-contrast-buttons",
                "Practice": "Ensure high contrast on interactive buttons.",
                "Why": "Legibility for low-vision users.",
                "Do": "Use high contrast colors meeting WCAG AA 4.5:1.",
                "Don't": "Use faint grey text.",
                "Specs": "4.5:1 minimum",
                "Severity": "critical",
            },
            {
                "Category": "spacing",
                "Topic": "card-padding",
                "Practice": "Keep card padding consistent on an 8px grid.",
                "Why": "Visual rhythm.",
                "Do": "Use 16px or 24px card padding.",
                "Don't": "Mix 13px and 19px padding.",
                "Specs": "8px grid",
                "Severity": "high",
            },
            {
                "Category": "typography",
                "Topic": "line-height",
                "Practice": "Set comfortable body line height.",
                "Why": "Improves scan speed.",
                "Do": "Use 1.5 line-height for body text.",
                "Don't": "Use high contrast glare or cramped 1.0 leading.",
                "Specs": "1.5",
                "Severity": "high",
            },
        ])

        _write_csv(self.motion_csv, p_fields, [
            {
                "Category": "easing",
                "Topic": "ease-out-default",
                "Practice": "Use ease-out for entering elements.",
                "Why": "Feels responsive.",
                "Do": "Use cubic-bezier(0.16, 1, 0.3, 1).",
                "Don't": "Use linear easing.",
                "Specs": "cubic-bezier(0.16, 1, 0.3, 1)",
                "Severity": "critical",
            },
            {
                "Category": "accessibility",
                "Topic": "reduced-motion",
                "Practice": "Honor prefers-reduced-motion with instant transitions.",
                "Why": "Prevents vestibular discomfort.",
                "Do": "Keep high contrast focus cues without travel.",
                "Don't": "Keep 300ms slides under reduced motion.",
                "Specs": "<=20ms",
                "Severity": "high",
            },
        ])

        s_fields = ["Style", "Aspect", "Rule", "Recipe", "Don't", "Specs"]
        _write_csv(self.styles_csv, s_fields, [
            {
                "Style": "Dark Mode",
                "Aspect": "typography",
                "Rule": "Tone down white text for balanced contrast.",
                "Recipe": "Use 80% white for primary copy.",
                "Don't": "Use harsh pure white everywhere.",
                "Specs": "80% opacity",
            },
            {
                "Style": "Soft UI / Modern",
                "Aspect": "shadows",
                "Rule": "Use tinted soft shadows.",
                "Recipe": "X=0, Y=8, blur=16 at 30% opacity.",
                "Don't": "Use opaque black drop shadows.",
                "Specs": "Y=8 blur=16",
            },
        ])

    def tearDown(self):
        self.tmp.cleanup()

    def _run_main(self, argv):
        out = io.StringIO()
        err = io.StringIO()
        with mock.patch.object(dstack, "PRACTICES_CSV", self.practices_csv), \
             mock.patch.object(dstack, "MOTION_CSV", self.motion_csv), \
             mock.patch.object(dstack, "STYLES_CSV", self.styles_csv), \
             redirect_stdout(out), redirect_stderr(err):
            try:
                dstack.main(argv)
                code = 0
            except SystemExit as e:
                code = e.code if isinstance(e.code, int) else 1
        return code, out.getvalue(), err.getvalue()

    def test_max_results_zero_or_negative_rejected(self):
        for bad in ["0", "-1", "-5"]:
            code, _out, err = self._run_main(["contrast", "-n", bad])
            self.assertEqual(code, 2)
            self.assertIn("positive integer", err)

    def test_search_rejects_nonpositive_max_results(self):
        with self.assertRaises(ValueError):
            dstack.search("contrast", [{"Practice": "contrast"}], max_results=0)
        with self.assertRaises(ValueError):
            dstack.search("contrast", [{"Practice": "contrast"}], max_results=-1)

    def test_all_respects_category_filter(self):
        code, out, err = self._run_main(["contrast", "--all", "-c", "accessibility", "--json"])
        self.assertEqual(code, 0, err)
        data = json.loads(out)
        self.assertEqual(len(data["Design Practices"]), 1)
        self.assertEqual(data["Design Practices"][0]["Category"], "accessibility")
        self.assertEqual(len(data["Motion Practices"]), 1)
        self.assertEqual(data["Motion Practices"][0]["Category"], "accessibility")
        self.assertEqual(data["Style Recipes"], [])

    def test_audit_json_output(self):
        code, out, err = self._run_main(["--audit", "--json"])
        self.assertEqual(code, 0, err)
        rows = json.loads(out)
        self.assertEqual(len(rows), 3)
        self.assertEqual(rows[0]["Severity"], "critical")

    def test_categories_json_output(self):
        code, out, err = self._run_main(["--categories", "--styles", "--json"])
        self.assertEqual(code, 0, err)
        payload = json.loads(out)
        self.assertEqual(payload["base"], "Style Recipes")
        self.assertEqual(payload["categories"], {"Dark Mode": 1, "Soft UI / Modern": 1})
        self.assertEqual(payload["total"], 2)

    def test_missing_csv_exits_nonzero_with_stderr(self):
        missing = os.path.join(self.tmp.name, "does-not-exist.csv")
        out = io.StringIO()
        err = io.StringIO()
        with mock.patch.object(dstack, "PRACTICES_CSV", missing), \
             redirect_stdout(out), redirect_stderr(err):
            with self.assertRaises(SystemExit) as ctx:
                dstack.main(["contrast"])
        self.assertEqual(ctx.exception.code, 1)
        self.assertIn("not found", err.getvalue().lower())

    def test_column_weighting_ranks_title_and_do_above_severity_and_dont(self):
        rows = dstack.load_rows(self.practices_csv)
        results = dstack.search("high contrast", rows, max_results=3)
        self.assertGreaterEqual(len(results), 1)
        self.assertEqual(results[0]["Topic"], "high-contrast-buttons")

    def test_query_deduplication_and_stopwords(self):
        tokens = dstack.tokenize(
            "the contrast and the contrast for a button",
            drop_stopwords=True,
            deduplicate=True,
        )
        self.assertEqual(tokens, ["contrast", "button"])
        rows = dstack.load_rows(self.practices_csv)
        bm25 = dstack.BM25(rows)
        self.assertEqual(bm25.score("contrast"), bm25.score("contrast contrast contrast"))


if __name__ == "__main__":
    unittest.main()
