# Barmagti exams

Static multiple-choice exams for the grade-10 Programming & AI term 1 curriculum. No server, no dependencies.

- 16 models of 30 questions: 4 for each group of 3 units. No question repeats between the models of one group.
- 4 final-review models of 60 questions, 5 from each of the 12 units. These reuse questions from the unit banks.
- Score, per-unit breakdown and an explanation for every wrong answer. Unfinished exams and best scores stay in the browser (`localStorage`).

**Install:** copy the three files next to the platform's `index.html`, then add this before its `</body>`:

```html
<script src="exams-link.js" defer></script>
```

Answers are in `exams-data.js`, so use this for practice, not for graded exams.
