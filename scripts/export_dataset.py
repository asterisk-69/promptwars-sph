"""Export seed scam examples merged with collected user feedback into a training CSV.

Usage:
    python scripts/export_dataset.py --output data/adaption_training.csv
"""

from __future__ import annotations

import argparse
import csv
import json
from pathlib import Path


def export_training_dataset(
    seed_csv: Path,
    feedback_jsonl: Path,
    output_csv: Path,
) -> int:
    """Merge seed_scams.csv and feedback.jsonl into deduplicated training CSV."""
    rows: list[dict[str, str]] = []
    seen_texts: set[str] = set()

    if seed_csv.exists():
        with seed_csv.open("r", encoding="utf-8", newline="") as fh:
            reader = csv.DictReader(fh)
            for row in reader:
                text = (row.get("text") or "").strip()
                if not text or text in seen_texts:
                    continue
                seen_texts.add(text)
                rows.append(
                    {
                        "text": text,
                        "label": (row.get("label") or "scam").strip(),
                        "language": (row.get("language") or "en").strip(),
                        "scam_type": (row.get("scam_type") or "other").strip(),
                    }
                )

    if feedback_jsonl.exists():
        with feedback_jsonl.open("r", encoding="utf-8") as fh:
            for line in fh:
                line = line.strip()
                if not line:
                    continue
                try:
                    item = json.loads(line)
                except json.JSONDecodeError:
                    continue
                text = str(item.get("text") or "").strip()
                label = str(item.get("user_label") or "").strip()
                if not text or label not in {"scam", "not_scam"} or text in seen_texts:
                    continue
                seen_texts.add(text)
                rows.append(
                    {
                        "text": text,
                        "label": label,
                        "language": str(item.get("language") or "en"),
                        "scam_type": str(item.get("scam_type") or "other"),
                    }
                )

    output_csv.parent.mkdir(parents=True, exist_ok=True)
    with output_csv.open("w", encoding="utf-8", newline="") as fh:
        writer = csv.DictWriter(fh, fieldnames=["text", "label", "language", "scam_type"])
        writer.writeheader()
        writer.writerows(rows)

    return len(rows)


def main() -> None:
    parser = argparse.ArgumentParser(description="Export ScamShield dataset for Adaption Adaptive Data.")
    parser.add_argument("--seed", type=Path, default=Path("data/seed_scams.csv"))
    parser.add_argument("--feedback", type=Path, default=Path("data/feedback.jsonl"))
    parser.add_argument("--output", type=Path, default=Path("data/adaption_training.csv"))
    args = parser.parse_args()

    count = export_training_dataset(args.seed, args.feedback, args.output)
    print(f"Exported {count} training rows to {args.output}")


if __name__ == "__main__":
    main()
