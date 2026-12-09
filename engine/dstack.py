#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
dstack, the design knowledge engine.

Searches three ranked knowledge bases from your terminal. Pure stdlib, zero deps.

  practices        504 static craft practices (typography, color, spacing, forms, ...)
  motion           80 motion and video practices (timing, easing, choreography, Remotion)
  styles           40 style recipes (21 Dark Mode, 19 Soft UI / Modern)

Usage:
  python3 dstack.py "<query>"                      Search static practices
  python3 dstack.py "<query>" --motion             Search motion practices
  python3 dstack.py "<query>" --styles             Search style recipes
  python3 dstack.py "<query>" --all                Search every base at once
  python3 dstack.py "<query>" -c typography        Filter to one category
  python3 dstack.py --audit                        Audit checklist, severity ordered
  python3 dstack.py --audit --motion -c easing     Motion checklist for one category
  python3 dstack.py --categories                   List categories with counts
  python3 dstack.py --categories --motion          List motion categories
  python3 dstack.py "<query>" -n 8                 Max results (default 5)
  python3 dstack.py "<query>" --json               JSON output
"""

import argparse
import csv
import io
import json
import math
import os
import re
import sys

# Force UTF-8 on Windows terminals
if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")

DATA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
PRACTICES_CSV = os.path.join(DATA_DIR, "practices.csv")
MOTION_CSV = os.path.join(DATA_DIR, "motion-practices.csv")
STYLES_CSV = os.path.join(DATA_DIR, "style-recipes.csv")

SEVERITY_ORDER = {"critical": 0, "high": 1, "medium": 2, "low": 3}

STOPWORDS = frozenset({
    "a", "an", "and", "are", "as", "at", "be", "but", "by", "could", "did",
    "do", "does", "for", "from", "has", "have", "how", "is", "it", "its",
    "my", "of", "or", "our", "should", "that", "the", "their", "these",
    "this", "those", "to", "was", "were", "what", "when", "where", "which",
    "who", "why", "with", "would", "your",
})

# Higher weights for title/category/actionable guidance; lower weight for
# negative examples and Severity metadata so queries like "high contrast"
# don't boost every Severity=high row.
FIELD_WEIGHTS = {
    "practice": 3.0,
    "rule": 3.0,
    "topic": 2.5,
    "category": 2.5,
    "style": 2.5,
    "aspect": 2.5,
    "do": 2.0,
    "recipe": 2.0,
    "specs": 1.5,
    "why": 1.0,
    "don't": 0.5,
    "severity": 0.15,
}
DEFAULT_FIELD_WEIGHT = 1.0


def tokenize(text, *, drop_stopwords=False, deduplicate=False):
    tokens = re.findall(r"[a-z0-9]+", str(text).lower())
    if drop_stopwords:
        filtered = [t for t in tokens if t not in STOPWORDS]
        if filtered:
            tokens = filtered
    if deduplicate:
        tokens = list(dict.fromkeys(tokens))
    return tokens


def load_rows(path):
    if not os.path.isfile(path):
        raise FileNotFoundError(f"Knowledge base file not found: {path}")
    with open(path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def filter_by_category(rows, category, is_styles=False):
    if not category:
        return rows
    target = category.strip().lower()
    if is_styles:
        return [
            r for r in rows
            if r.get("Style", "").strip().lower() == target
            or r.get("Aspect", "").strip().lower() == target
        ]
    return [r for r in rows if r.get("Category", "").strip().lower() == target]


class BM25:
    """Field-weighted BM25 ranker over CSV rows."""

    def __init__(self, rows, k1=1.5, b=0.75, field_weights=None):
        self.rows = rows
        self.k1 = k1
        self.b = b
        weights = FIELD_WEIGHTS if field_weights is None else field_weights

        self.doc_tf = []
        self.doc_len = []
        self.df = {}

        for row in rows:
            tf = {}
            weighted_len = 0.0
            for col, val in row.items():
                w = weights.get(col.strip().lower(), DEFAULT_FIELD_WEIGHT)
                if w <= 0:
                    continue
                col_tokens = tokenize(val)
                weighted_len += w * len(col_tokens)
                for term in col_tokens:
                    tf[term] = tf.get(term, 0.0) + w
            self.doc_tf.append(tf)
            self.doc_len.append(weighted_len)
            for term in tf:
                self.df[term] = self.df.get(term, 0) + 1

        self.n = len(self.doc_tf)
        self.avg_len = (sum(self.doc_len) / self.n) if self.n else 0.0

    def score(self, query):
        q_terms = tokenize(query, drop_stopwords=True, deduplicate=True)
        scores = [0.0] * self.n
        if not self.n or not self.avg_len or not q_terms:
            return scores

        for term in q_terms:
            if term not in self.df:
                continue
            idf = math.log(1 + (self.n - self.df[term] + 0.5) / (self.df[term] + 0.5))
            for i, tf_map in enumerate(self.doc_tf):
                tf = tf_map.get(term, 0.0)
                if tf <= 0.0:
                    continue
                denom = tf + self.k1 * (1 - self.b + self.b * self.doc_len[i] / self.avg_len)
                scores[i] += idf * tf * (self.k1 + 1) / denom
        return scores


def search(query, rows, max_results=5):
    if max_results <= 0:
        raise ValueError("max_results must be a positive integer.")
    if not rows:
        return []
    engine = BM25(rows)
    scores = engine.score(query)
    ranked = sorted(range(len(rows)), key=lambda i: scores[i], reverse=True)
    return [rows[i] for i in ranked[:max_results] if scores[i] > 0]


def print_rows(rows, title):
    print(f"\n== {title} ==\n")
    if not rows:
        print("No matches. Try broader keywords.")
        return
    for i, row in enumerate(rows, 1):
        print(f"--- Result {i} ---")
        for key, value in row.items():
            if str(value).strip():
                print(f"{key}: {value}")
        print()


def audit_rows(rows, category=None):
    filtered = filter_by_category(rows, category, is_styles=False)
    return sorted(
        filtered,
        key=lambda r: (
            SEVERITY_ORDER.get(r.get("Severity", "low").lower(), 9),
            r.get("Category", ""),
        ),
    )


def print_audit(rows):
    current = None
    for row in rows:
        sev = row.get("Severity", "low").upper()
        if sev != current:
            current = sev
            print(f"\n#### {sev}\n")
        print(f"[ ] ({row.get('Category', '')}) {row.get('Practice', '')}")
        do = row.get("Do", "").strip()
        if do:
            print(f"    Do: {do}")
        dont = row.get("Don't", "").strip()
        if dont:
            print(f"    Don't: {dont}")
    print(f"\nTotal checks: {len(rows)}")


def category_counts(rows, key_field):
    counts = {}
    for r in rows:
        key = r.get(key_field, "?")
        counts[key] = counts.get(key, 0) + 1
    return dict(sorted(counts.items()))


def pick_base(args):
    """Return (rows, label, key_field, is_styles) for the selected knowledge base."""
    if args.motion:
        return load_rows(MOTION_CSV), "Motion Practices", "Category", False
    if args.styles:
        return load_rows(STYLES_CSV), "Style Recipes", "Style", True
    return load_rows(PRACTICES_CSV), "Design Practices", "Category", False


def main(argv=None):
    parser = argparse.ArgumentParser(description="dstack design knowledge engine")
    parser.add_argument("query", nargs="?", default=None)
    parser.add_argument("--category", "-c", help="Filter by category (or style/aspect for --styles)")
    parser.add_argument("--motion", action="store_true", help="Use the motion and video base")
    parser.add_argument("--styles", action="store_true", help="Use the style recipe base")
    parser.add_argument("--all", action="store_true", help="Search every base at once")
    parser.add_argument("--audit", action="store_true", help="Print the audit checklist, severity ordered")
    parser.add_argument("--categories", action="store_true", help="List categories with counts")
    parser.add_argument("--max-results", "-n", type=int, default=5)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args(argv)

    if args.max_results <= 0:
        print("Error: --max-results (-n) must be a positive integer.", file=sys.stderr)
        sys.exit(2)

    if args.motion and args.styles:
        print("Pick one base: --motion or --styles, not both.", file=sys.stderr)
        sys.exit(2)

    try:
        if args.all:
            if not args.query:
                print("--all needs a query.", file=sys.stderr)
                sys.exit(2)
            bases = [
                (load_rows(PRACTICES_CSV), "Design Practices", False),
                (load_rows(MOTION_CSV), "Motion Practices", False),
                (load_rows(STYLES_CSV), "Style Recipes", True),
            ]
            payload = {}
            for rows, label, is_styles in bases:
                scoped = filter_by_category(rows, args.category, is_styles=is_styles)
                hits = search(args.query, scoped, args.max_results)
                if args.json:
                    payload[label] = hits
                else:
                    print_rows(hits, f"dstack: {label} for '{args.query}'")
            if args.json:
                print(json.dumps(payload, indent=2, ensure_ascii=False))
            return

        rows, label, key_field, is_styles = pick_base(args)
    except FileNotFoundError as e:
        print(f"Error: {e}", file=sys.stderr)
        sys.exit(1)

    if args.categories:
        counts = category_counts(rows, key_field)
        if args.json:
            print(json.dumps(
                {"base": label, "categories": counts, "total": len(rows)},
                indent=2,
                ensure_ascii=False,
            ))
        else:
            for cat, n in counts.items():
                print(f"{cat}: {n}")
            print(f"\nTotal entries: {len(rows)}")
        return

    if args.audit:
        if args.styles:
            print("Style recipes have no severity. Use --audit with practices or --motion.", file=sys.stderr)
            sys.exit(2)
        ordered = audit_rows(rows, args.category)
        if args.json:
            print(json.dumps(ordered, indent=2, ensure_ascii=False))
        else:
            print_audit(ordered)
        return

    if not args.query:
        parser.print_help()
        sys.exit(1)

    scoped = filter_by_category(rows, args.category, is_styles=is_styles)
    results = search(args.query, scoped, args.max_results)
    if args.json:
        print(json.dumps(results, indent=2, ensure_ascii=False))
    else:
        print_rows(results, f"dstack: {label} for '{args.query}'")


if __name__ == "__main__":
    main()
