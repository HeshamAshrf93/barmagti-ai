// بيضيف زرار "الامتحانات" في القايمة الجانبية للمنصة
(function () {
  function add() {
    if (document.getElementById('examsNavBtn')) return;
    var first = document.getElementById('lessonsNavBtn') || document.querySelector('.nav-btn');
    if (!first) return;
    var a = document.createElement('a');
    a.id = 'examsNavBtn'; a.className = 'nav-btn'; a.href = 'exams.html';
    a.style.textDecoration = 'none'; a.textContent = '🏆 الامتحانات';
    first.insertAdjacentElement('afterend', a);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
})();
