"""Built-in learning lessons, one pack per exam.

Each pack (content.usat, content.hat) has EXAM (exam code), SOURCE (the lessons'
source_name, used to find them again on re-publish) and all_lessons().
"""

from content import hat, usat

PACKS = {"usat": usat, "hat": hat}
