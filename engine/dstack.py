#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
dstack, the design knowledge engine.

Searches three ranked knowledge bases from your terminal. Pure stdlib, zero deps.

  practices        504 static craft practices (typography, color, spacing, forms, ...)
  motion           motion and video practices (timing, easing, choreography, Remotion)
  styles           40 style recipes (dark mode, soft UI, brutalist, ...)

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


def tokenize(text):
    return re.findall(r"[a-z0-9]+", text.lower())


def load_rows(path):
    if not os.path.exists(path):
        return []
    with open(path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


class BM25:
    def __init__(self, rows, k1=1.5, b=0.75):
        self.rows = rows
        self.k1 = k1
        self.b = b
        self.docs = [tokenize(" ".join(str(v) for v in r.values())) for r in rows]
        self.doc_len = [len(d) for d in self.docs]
        self.avg_len = (sum(self.doc_len) / len(self.doc_len)) if self.doc_len else 0
        self.df = {}
        for doc in self.docs:
            for term in set(doc):
                self.df[term] = self.df.get(term, 0) + 1
        self.n = len(self.docs)

    def score(self, query):
        q_terms = tokenize(query)
        scores = [0.0] * self.n
        if not self.n or not self.avg_len:
            return scores
        for term in q_terms:
            if term not in self.df:
                continue
            idf = math.log(1 + (self.n - self.df[term] + 0.5) / (self.df[term] + 0.5))
            for i, doc in enumerate(self.docs):
                tf = doc.count(term)
                if tf == 0:
                    continue
                denom = tf + self.k1 * (1 - self.b + self.b * self.doc_len[i] / self.avg_len)
                scores[i] += idf * tf * (self.k1 + 1) / denom
        return scores


def search(query, rows, max_results=5):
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


def audit(rows, category=None):
    if category:
        rows = [r for r in rows if r.get("Category", "").lower() == category.lower()]
    rows = sorted(rows, key=lambda r: (SEVERITY_ORDER.get(r.get("Severity", "low").lower(), 9),
                                       r.get("Category", "")))
    current = None
    count = 0
    for row in rows:
        sev = row.get("Severity", "low").upper()
        if sev != current:
            current = sev
            print(f"\n#### {sev}\n")
        print(f"[ ] ({row.get('Category','')}) {row.get('Practice','')}")
        do = row.get("Do", "").strip()
        if do:
            print(f"    Do: {do}")
        dont = row.get("Don't", "").strip()
        if dont:
            print(f"    Don't: {dont}")
        count += 1
    print(f"\nTotal checks: {count}")


def pick_base(args):
    """Return (rows, label, key_field) for the selected knowledge base."""
    if args.motion:
        return load_rows(MOTION_CSV), "Motion Practices", "Category"
    if args.styles:
        return load_rows(STYLES_CSV), "Style Recipes", "Style"
    return load_rows(PRACTICES_CSV), "Design Practices", "Category"


def main():
    parser = argparse.ArgumentParser(description="dstack design knowledge engine")
    parser.add_argument("query", nargs="?", default=None)
    parser.add_argument("--category", "-c", help="Filter by category")
    parser.add_argument("--motion", action="store_true", help="Use the motion and video base")
    parser.add_argument("--styles", action="store_true", help="Use the style recipe base")
    parser.add_argument("--all", action="store_true", help="Search every base at once")
    parser.add_argument("--audit", action="store_true", help="Print the audit checklist, severity ordered")
    parser.add_argument("--categories", action="store_true", help="List categories with counts")
    parser.add_argument("--max-results", "-n", type=int, default=5)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()

    if args.motion and args.styles:
        print("Pick one base: --motion or --styles, not both.", file=sys.stderr)
        sys.exit(2)

    if args.all:
        if not args.query:
            print("--all needs a query.", file=sys.stderr)
            sys.exit(2)
        bases = [
            (load_rows(PRACTICES_CSV), "Design Practices"),
            (load_rows(MOTION_CSV), "Motion Practices"),
            (load_rows(STYLES_CSV), "Style Recipes"),
        ]
        payload = {}
        for rows, label in bases:
            hits = search(args.query, rows, args.max_results)
            if args.json:
                payload[label] = hits
            else:
                print_rows(hits, f"dstack: {label} for '{args.query}'")
        if args.json:
            print(json.dumps(payload, indent=2, ensure_ascii=False))
        return

    rows, label, key_field = pick_base(args)

    if args.categories:
        counts = {}
        for r in rows:
            counts[r.get(key_field, "?")] = counts.get(r.get(key_field, "?"), 0) + 1
        for cat, n in sorted(counts.items()):
            print(f"{cat}: {n}")
        print(f"\nTotal entries: {len(rows)}")
        return

    if args.audit:
        if args.styles:
            print("Style recipes have no severity. Use --audit with practices or --motion.", file=sys.stderr)
            sys.exit(2)
        audit(rows, args.category)
        return

    if not args.query:
        parser.print_help()
        sys.exit(1)

    if args.category and not args.styles:
        rows = [r for r in rows if r.get("Category", "").lower() == args.category.lower()]

    results = search(args.query, rows, args.max_results)
    if args.json:
        print(json.dumps(results, indent=2, ensure_ascii=False))
    else:
        print_rows(results, f"dstack: {label} for '{args.query}'")


if __name__ == "__main__":
    main()
