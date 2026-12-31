"""Build and validate complete full mocks. Never expose candidate keys to the client."""

import asyncio
import random
from collections import Counter, defaultdict
from itertools import groupby

from sqlalchemy import text

from core.errors import AppError, bad_request
from services.exam_patterns import HAT_CATEGORIES, USAT_CATEGORIES
from services.mock_quality import USAT_TOPICS, audit, profile

PATTERNS = {
    code: list(zip(("english-verbal", "analytical", "quantitative"), counts, strict=True))
    for code, _, _, counts in HAT_CATEGORIES
}
PATTERNS.update(
    {
        code: [("english-verbal", 20), ("quantitative", 25), *subjects]
        for code, _, subjects in USAT_CATEGORIES
    }
)

# Bound the usual HAT fetch. Sample by context prefix so related puzzles stay together.
# Include explicit groups and all category reference papers; retry with full inventory on shortage.
BANK_SQL = text(r"""
WITH reference AS (
 SELECT mq.question_id, count(*) AS weight FROM mock_test_questions mq
 JOIN mock_tests m ON m.id=mq.mock_test_id
 WHERE m.kind='past_paper' AND m.status='published' AND m.category_id=:cid
 GROUP BY mq.question_id
), prefixes AS (
 SELECT DISTINCT left(stem,80) AS prefix FROM questions
 WHERE id IN (SELECT question_id FROM reference) OR id=ANY(CAST(:fixed AS bigint[]))
), pool AS (
 SELECT q.id,q.exam_id,q.subject_id,q.stem,q.option_a,q.option_b,q.option_c,q.option_d,
        q.correct_option,q.marks,q.image_url,q.difficulty,q.topic_id,r.weight,
        (hashtext(left(q.stem,80)) & 63) AS bucket
 FROM questions q LEFT JOIN reference r ON q.id=r.question_id
 WHERE q.status='published' AND q.exam_id=:eid AND q.subject_id=ANY(CAST(:subjects AS int[]))
)
SELECT q.*,s.slug,t.name topic,t.subject_id topic_subject
FROM pool q JOIN subjects s ON s.id=q.subject_id LEFT JOIN topics t ON q.topic_id=t.id
WHERE :all_rows OR q.bucket=:bucket OR left(q.stem,80) IN (SELECT prefix FROM prefixes) OR q.image_url IS NOT NULL
 OR q.stem ~* '^\s*(read (the |this )?)?(passage|scenario|puzzle|data|table|chart|stimulus|rules)\s*:'
""")


def shortage(detail):
    return bad_request("A complete mock is unavailable. " + detail, "mock_inventory")


def blueprint(t, cat):
    rows = t.blueprint(cat["id"])
    usat = cat["code"].startswith("USAT-")
    expected = (75, 100, 40) if usat else (100, 120, None)
    if (
        sum(r["mcq_count"] for r in rows),
        cat["mcq_duration_min"],
        cat["essay_duration_min"],
    ) != expected:
        raise shortage("Check the category totals and timers.")
    plan = {}
    for row in rows:
        slug = t.subjects[row["subject_id"]]["slug"]
        section = t.sections[row["section_id"]]
        code = {
            "english-verbal": "verbal",
            "analytical": "analytical",
            "quantitative": "quantitative",
        }.get(slug, "subject")
        if (
            slug in plan
            or row["mcq_count"] <= 0
            or section["code"] != code
            or section["exam_id"] != cat["exam_id"]
        ):
            raise shortage("Check the subject and section mapping.")
        plan[slug] = row
    if [(s, r["mcq_count"]) for s, r in plan.items()] != PATTERNS.get(cat["code"]):
        raise shortage("Check the category subject quotas and order.")
    return plan


def bundles(items):
    groups = defaultdict(list)
    for item in items:
        groups[item.group or item.id].append(item)
    return [sorted(g, key=lambda i: i.id) for g in groups.values()]


def validate(chosen, plan, usat, groups):
    if len({i.key for i in chosen}) != len(chosen):
        raise shortage("Duplicate questions.")
    if [s for s, _ in groupby(chosen, key=lambda i: i.slug)] != list(plan):
        raise shortage("Incorrect subject order.")
    for slug, row in plan.items():
        section = [i for i in chosen if i.slug == slug]
        if len(section) != row["mcq_count"]:
            raise shortage(f"Check the {slug} question count.")
        if usat and slug in USAT_TOPICS and Counter(i.topic for i in section) != USAT_TOPICS[slug]:
            raise shortage(f"Check {slug} topic quotas.")
    for key, run in groupby(chosen, key=lambda i: i.group):
        if key and {i.id for i in run} != groups[key]:
            raise shortage("A shared question set is incomplete.")


def rebalance(chosen, sets, remaining, seen, used):
    """Trade singletons within a topic without adding repeats or splitting groups."""
    alternatives = defaultdict(list)
    for g in sets:
        if len(g) == 1 and not g[0].group:
            i = g[0]
            alternatives[i.slug, i.topic, i.difficulty].append(i)
    indices = list(range(len(chosen)))
    random.shuffle(indices)
    for idx in indices:
        old = chosen[idx]
        if old.group or remaining[old.difficulty] >= 0:
            continue
        for level, need in remaining.most_common():
            if need <= 0:
                break
            pool = alternatives[old.slug, old.topic, level]
            replacement = next(
                (i for i in pool if i.key not in used and seen.get(i.id, 0) <= seen.get(old.id, 0)),
                None,
            )
            if replacement:
                chosen[idx] = replacement
                used.add(replacement.key)
                remaining[level] -= 1
                remaining[old.difficulty] += 1
                break


def select_items(items, plan, usat, references, seen, fixed=None):
    sets = bundles(items.values())
    groups = {g[0].group: {i.id for i in g} for g in sets if g[0].group}
    if fixed is not None:
        if any(r["question_id"] not in items for r in fixed):
            raise shortage("This fixed paper needs question review.")
        chosen = [items[r["question_id"]] for r in fixed]
        if any(
            plan[i.slug]["section_id"] != r["section_id"]
            for i, r in zip(chosen, fixed, strict=True)
        ):
            raise shortage("This fixed paper needs section review.")
        validate(chosen, plan, usat, groups)
        return chosen
    total = sum(r["mcq_count"] for r in plan.values())
    targets = {"easy": max(1, round(total * 0.25)), "hard": max(1, round(total * 0.25))}
    targets["medium"] = total - sum(targets.values())
    remaining = Counter(targets)
    chosen = []
    used = set()
    for slug, row in plan.items():
        count = row["mcq_count"]
        ref = profile(i for i in references if i.slug == slug)
        available = [
            g
            for g in sets
            if g[0].slug == slug and len(g) <= count and len({i.key for i in g}) == len(g)
        ]
        quotas = USAT_TOPICS.get(slug) if usat else None
        by_topic = Counter()
        styles = Counter()
        for topic, need in (quotas or {None: count}).items():
            # Bin by properties that affect selection. Shuffle ties and use whole sets only.
            bins = defaultdict(list)
            random.shuffle(available)
            for g in available:
                first = g[0]
                if topic and first.topic != topic or len(g) > need:
                    continue
                distance = abs(first.words - ref["mean_words"]) + abs(
                    first.operations - ref["mean_numeric_tokens"]
                )
                if first.topic == "comprehension":
                    distance += abs(len(first.group.split()) - ref["mean_passage_words"]) / 10
                bins[
                    (
                        first.topic,
                        first.style,
                        tuple(sorted(i.difficulty for i in g)),
                        sum(seen.get(i.id, 0) for i in g),
                    )
                ].append((distance, g))
            for pool in bins.values():
                if ref["count"]:
                    pool.sort(key=lambda p: p[0] + random.random() * 12, reverse=True)
            while need:
                choices = []
                for key, pool in bins.items():
                    while pool and any(i.key in used for i in pool[-1][1]):
                        pool.pop()
                    if pool and len(key[2]) <= need:
                        choices.append(key)
                sizes = Counter()
                for key in choices:
                    sizes[len(key[2])] += len(bins[key])
                # Bounded subset sum avoids stranding a final slot when only groups remain.
                viable = set()
                for size in sizes:
                    if sizes[1] >= need:
                        viable.add(size)
                        continue
                    bits = 1
                    for k, n in sizes.items():
                        for _ in range(min(n - (k == size), need // k)):
                            bits |= bits << k
                    if bits & (1 << (need - size)):
                        viable.add(size)
                if not viable:
                    raise shortage(
                        f"Insufficient eligible {slug} questions ({topic or 'all topics'})."
                    )

                best = None
                for key in choices:
                    if len(key[2]) not in viable:
                        continue
                    name, style, levels, repeats = key
                    n = len(levels)
                    base = ref["count"] or 1
                    topic_gap = ref["topics"][name] * count / base - by_topic[name]
                    style_gap = ref["styles"][style] * count / base - styles[style]
                    balance = sum(remaining[level] / max(1, targets[level]) for level in levels) / n
                    score = (
                        -repeats / n,
                        topic == "comprehension" and n == need,
                        topic_gap + style_gap * 0.25 + balance * 4,
                        random.random(),
                    )

                    if best is None or score > best[0]:
                        best = (score, key)
                key = best[1]
                _, g = bins[key].pop()
                need -= len(g)
                chosen.extend(g)
                used.update(i.key for i in g)
                remaining.subtract(i.difficulty for i in g)
                by_topic.update(i.topic for i in g)
                styles.update(i.style for i in g)
    rebalance(chosen, sets, remaining, seen, used)
    validate(chosen, plan, usat, groups)
    return chosen


async def generate(db, t, cat, uid=None, fixed=None):
    plan = blueprint(t, cat)
    usat = cat["code"].startswith("USAT-")
    seen = {}
    if uid and fixed is None:
        seen = dict(
            (
                await db.execute(
                    text("""
        SELECT aq.question_id,count(*) FROM attempt_questions aq JOIN attempts a ON a.id=aq.attempt_id
        WHERE a.user_id=:uid AND aq.question_id IS NOT NULL GROUP BY aq.question_id
        """),
                    {"uid": uid},
                )
            ).all()
        )
    for full in [True] if usat else [False, True]:
        rows = (
            (
                await db.execute(
                    BANK_SQL,
                    dict(
                        cid=cat["id"],
                        eid=cat["exam_id"],
                        subjects=[r["subject_id"] for r in plan.values()],
                        all_rows=full,
                        bucket=random.randrange(64),
                        fixed=[r["question_id"] for r in fixed or []],
                    ),
                )
            )
            .mappings()
            .all()
        )
        items, _ = await asyncio.to_thread(audit, rows)
        references = [
            items[r["id"]] for r in rows if r["id"] in items for _ in range(r["weight"] or 0)
        ]
        try:
            selected = select_items(items, plan, usat, references, seen, fixed)
        except AppError:
            if full or fixed is not None:
                raise
            continue
        return [
            dict(
                question_id=i.id,
                subject_id=plan[i.slug]["subject_id"],
                section_id=plan[i.slug]["section_id"],
            )
            for i in selected
        ]
