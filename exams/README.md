# Barmagti exams

Static multiple-choice exams and Python coding exercises for the grade-10 Programming & AI term 1 curriculum. No server, no dependencies.

- 16 models of 30 questions: 4 for each group of 3 units. No question repeats between the models of one group.
- 4 final-review models of 60 questions, 5 from each of the 12 units. These reuse questions from the unit banks.
- Score, per-unit breakdown and an explanation for every wrong answer. Unfinished exams and best scores stay in the browser (`localStorage`).

- 24 Python exercises for unit 12 (fill the blank, fix the bug, write the code) with step-by-step hints and a worked solution.
- The unit 10-12 models also have 7 coding questions each, and the final-review models have 4 each (different from the practice exercises, with hints), marked on submit.
- Code runs in the browser with [Skulpt](https://skulpt.org) (MIT, bundled) in a Web Worker with a 4-second limit. Each answer is also
  re-run with other values, so printing the expected output by hand does not pass.

- `study.html`: 52 lessons for the 12 units explained in Egyptian Arabic (examples, common mistakes, 3 check questions each), a printable
  summary for every 3 units, and 221 flashcards that remember what the student already knows.

- Voice: every lesson has a spoken script (592 sentences). The player uses `audio/study/*.mp3` when `audio/study/index.json` exists, and the
  browser's Arabic voice otherwise.

**Install:** copy the seven files next to the platform's `index.html`, then add this before its `</body>`:

```html
<script src="exams-link.js" defer></script>
```

Answers are in `exams-data.js`, so use this for practice, not for graded exams.
