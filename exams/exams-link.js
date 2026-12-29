// بيضيف زراير "الشرح والمذاكرة" و"الامتحانات" في القايمة الجانبية للمنصة
(function () {
  function add() {
    if (document.getElementById('examsNavBtn')) return;
    var after = document.getElementById('lessonsNavBtn') || document.querySelector('.nav-btn');
    if (!after) return;
    [['studyNavBtn', 'study.html', '🎓 الشرح والمذاكرة'], ['examsNavBtn', 'exams.html', '🏆 الامتحانات']].forEach(function (x) {
      var a = document.createElement('a');
      a.id = x[0]; a.className = 'nav-btn'; a.href = x[1]; a.textContent = x[2];
      a.style.textDecoration = 'none';
      after.insertAdjacentElement('afterend', a); after = a;
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
})();
