# -*- coding: utf-8 -*-
"""Make the PDFs and page images for the five skill pages (main idea, inferences, rounding, division, test prep).

Takes each finished free set from TPT_Launch_Packs, swaps the footer's pack name for the page's web address
(nothing else on the page changes, and the page numbers stay, because the answer keys cite them), and writes
  downloads/worksheets/<name>.pdf          the free download
  images/skills/<slug>-<page>.webp         1100 px wide, for the page itself
Run after a free set is rebuilt:  python tools/build_topic_assets.py
(or system python; needs pymupdf and Pillow). Only sets that are free on TPT, or made for the site, belong here:
TPT Exclusive forbids giving away a resource we charge for on TPT.
"""
import io
from pathlib import Path

import pymupdf
from PIL import Image

SITE = Path(__file__).resolve().parent.parent
PACKS = Path("G:/AI/Business/Learn With Lane/TPT_Launch_Packs")
SETS = {
    "main-idea-worksheets": ("00_FREE_Main_Idea_Passages/LWL_Free-Main-Idea-Worksheets.pdf",
                             "free-main-idea-worksheets-grades-3-5.pdf", "Free Main Idea Worksheets"),
    "making-inferences-worksheets": ("00_FREE_Inferencing_Short_Stories/LWL_Free-Inferencing-Worksheets.pdf",
                                     "free-making-inferences-worksheets-grades-3-6.pdf", "Free Inferencing Worksheets"),
    "rounding-worksheets": ("00_FREE_Rounding_Anchor_Chart_Sampler/LWL_Rounding-Nearest-10-and-100_FREE-Anchor-Charts-Lesson-1.pdf",
                            "free-rounding-worksheets-grade-3.pdf", "Rounding to the Nearest 10 and 100"),
    "long-division-worksheets": ("00_FREE_Long_Division_Template/LWL_Free-Long-Division-Template.pdf",
                                 "free-long-division-templates-grade-4.pdf", "Free Long Division Templates"),
    "grade-3-reading-test-prep": ("00_SITE_Grade_3_Two_Part_Questions/LWL_Grade-3-Two-Part-Questions.pdf",
                                  "free-grade-3-reading-test-prep.pdf", None),   # footer already has the address
}


FONT = Path("G:/AI/Business/Learn With Lane/Etsy Integration/Pipeline/batch10-bossy-r/assets/patrick_0.ttf")


def main():
    font = pymupdf.Font(fontfile=str(FONT))
    assert "Patrick" in font.name, font.name
    (SITE / "downloads/worksheets").mkdir(parents=True, exist_ok=True)
    (SITE / "images/skills").mkdir(parents=True, exist_ok=True)
    for slug, (src, out, name) in SETS.items():
        doc = pymupdf.open(PACKS / src)
        before = [p.get_text("words") for p in doc]
        changed = 0
        for page in doc:
            if not name:
                break
            spans = [s for b in page.get_text("dict")["blocks"] for l in b.get("lines", []) for s in l["spans"]
                     if s["bbox"][1] > 715 and s["text"].startswith(name) and "Learn With Lane" in s["text"]]
            for s in spans:
                page.add_redact_annot(pymupdf.Rect(s["bbox"]))
            if spans:
                page.apply_redactions(images=0, graphics=0, text=0)
                tw = pymupdf.TextWriter(page.rect)
                for s in spans:
                    tw.append(s["origin"], f"learnwithlane.com/{slug} \u00b7 Learn With Lane", font=font, fontsize=s["size"])
                    col = s["color"]
                tw.write_text(page, color=((col >> 16 & 255) / 255, (col >> 8 & 255) / 255, (col & 255) / 255))
                changed += 1
        doc.set_metadata({**doc.metadata, "author": "David Lane, Learn With Lane"})
        dst = SITE / "downloads/worksheets" / out
        doc.subset_fonts()
        doc.save(dst, garbage=4, deflate=True)
        # nothing but the footer moved
        after = [p.get_text("words") for p in pymupdf.open(dst)]
        for i, (a, b) in enumerate(zip(before, after), 1):
            aa = sorted(w[4] for w in a if w[1] < 715)
            bb = sorted(w[4] for w in b if w[1] < 715)
            assert aa == bb, (slug, i, "body text changed")
        d2 = pymupdf.open(dst)
        for i, page in enumerate(d2, 1):
            pm = page.get_pixmap(matrix=pymupdf.Matrix(1100 / page.rect.width, 1100 / page.rect.width))
            Image.open(io.BytesIO(pm.tobytes("png"))).convert("RGB").save(
                SITE / f"images/skills/{slug}-{i}.webp", quality=82, method=5)
        print(f"{out}: {len(d2)} pages, {changed} footers changed, {dst.stat().st_size // 1024} kB")


if __name__ == "__main__":
    main()
