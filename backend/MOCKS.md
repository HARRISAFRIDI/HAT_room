# Full mocks

The category definitions in `services/exam_patterns.py` are shared by the seed and the full mock validator. The existing HAT and USAT tracks use the [HEC regular HAT weights](https://www.hec.gov.pk/english/services/students/etc/Documents/Approved%20Content%20Weightages%20for%20HEC%20HAT%20Regular%20Streams.pdf) and [HEC USAT weights](https://www.hec.gov.pk/english/services/students/etc/PublishingImages/Content%20Weightages%20for%20%28USAT%29.pdf).

The app checks counts, subject order, section mapping and category timers before creating an attempt. USAT requires three published prompts per essay type. Fixed papers keep their saved order and custom duration. Resuming a mock keeps the existing questions. Past papers use their original records.

USAT reasoning topics have fixed quotas. Other topics and styles use the category's published past papers as a guide. The engine compares stem lengths, passage lengths and numeric tokens as rough indicators of complexity. Difficulty aims for 25% easy, 50% medium and 25% hard. This is an application target. Unseen questions, complete sets and required counts take priority. If inventory runs short the API returns `mock_inventory` before starting the timer.

## Adding questions

Include the full shared passage or puzzle in each related stem. Use the same context followed by a distinct question. For example, write `Passage: [full text] Question: [question]` or `Scenario: [all rules] Question: [question]`. A repeated image URL links image-based questions. The engine also recognizes repeated long analytical setups. It cannot reliably infer arbitrary groups from question numbers alone.

## Reviewing the bank

Run `python -m scripts.audit_mocks --output mock-audit.json` from the backend directory with the intended database configured. This reads all published questions, lists flagged IDs and duplicate stems, profiles past papers, and tries each category. Run it outside request handling.

In the admin area, open HatBot and type `Review #1500` to request an independent check. The assistant uses general AI availability and the premium daily quota. It receives inventory counts, blueprint data and the requested question with its key. It cannot edit records. Confirm suggested changes in the question editor. Automated checks infer topics and validate answer format. They cannot guarantee the factual correctness of every key or availability of an external image.
