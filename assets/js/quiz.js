/**
 * Quiz Engine for DJJ20263 Electrical and Electronic Technology
 * 10 reinforcement questions per topic with instant feedback, full working & retry
 * Integrates with Student Progress & Google Sheet Cloud Sync
 */

const EETQuiz = (function() {
  return {
    init: function(topicId, quizData) {
      const container = document.getElementById(`quiz-container-${topicId}`);
      if (!container || !quizData || quizData.length === 0) return;

      let html = `
        <div class="quiz-header">
          <div class="quiz-header-title">Topic ${topicId}.0 • Reinforcement Quiz</div>
          <div class="quiz-header-badge">${quizData.length} Questions</div>
        </div>
        <div class="quiz-body">
          <div id="quiz-score-${topicId}" class="quiz-score-banner"></div>
          <form id="quiz-form-${topicId}">
      `;

      quizData.forEach((q, idx) => {
        const qNum = idx + 1;
        html += `
          <div class="quiz-item" id="q-item-${topicId}-${qNum}">
            <div class="quiz-question-text"><strong>Q${qNum}</strong> ${q.tag ? `<span class="auth-badge badge-official" style="margin-right:6px;">${q.tag}</span>` : ''}${q.question}</div>
            <div class="quiz-options">
        `;
        q.options.forEach((opt, optIdx) => {
          html += `
            <label class="quiz-option-label" id="q-label-${topicId}-${qNum}-${optIdx}">
              <input type="radio" name="q_${topicId}_${qNum}" value="${optIdx}">
              <span>${opt}</span>
            </label>
          `;
        });
        html += `
            </div>
            <div class="quiz-feedback" id="feedback-${topicId}-${qNum}"></div>
          </div>
        `;
      });

      html += `
            <div class="quiz-actions">
              <button type="button" class="btn-submit-quiz" id="btn-submit-quiz-${topicId}">Submit Answers</button>
              <button type="button" class="btn-retry-quiz" id="btn-retry-quiz-${topicId}" style="display:none;">Retry Quiz</button>
            </div>
          </form>
        </div>
      `;

      container.innerHTML = html;

      const submitBtn = document.getElementById(`btn-submit-quiz-${topicId}`);
      const retryBtn = document.getElementById(`btn-retry-quiz-${topicId}`);
      const scoreBanner = document.getElementById(`quiz-score-${topicId}`);

      let quizActiveSec = 0;
      const quizTimer = setInterval(() => {
        if (document.visibilityState === 'visible') quizActiveSec++;
      }, 1000);
      function fmtQuizTime(s) {
        const m = Math.floor(s / 60);
        const r = s % 60;
        return `${m}m ${String(r).padStart(2, '0')}s`;
      }

      submitBtn.addEventListener('click', () => {
        let score = 0;

        quizData.forEach((q, idx) => {
          const qNum = idx + 1;
          const selected = document.querySelector(`input[name="q_${topicId}_${qNum}"]:checked`);
          const fb = document.getElementById(`feedback-${topicId}-${qNum}`);

          if (!selected) {
            fb.className = 'quiz-feedback incorrect';
            fb.innerHTML = `<strong>Unanswered.</strong> Correct answer: <em>${q.options[q.correct]}</em>. ${q.explanation}`;
            fb.style.display = 'block';
            return;
          }

          const chosenIdx = parseInt(selected.value, 10);
          if (chosenIdx === q.correct) {
            score++;
            fb.className = 'quiz-feedback correct';
            fb.innerHTML = `<strong>Correct!</strong> ${q.explanation}`;
          } else {
            fb.className = 'quiz-feedback incorrect';
            fb.innerHTML = `<strong>Incorrect.</strong> Correct answer: <em>${q.options[q.correct]}</em>. ${q.explanation}`;
          }
          fb.style.display = 'block';

          const radios = document.querySelectorAll(`input[name="q_${topicId}_${qNum}"]`);
          radios.forEach(r => r.disabled = true);
        });

        scoreBanner.style.display = 'block';
        const pct = Math.round((score / quizData.length) * 100);
        const timeStr = fmtQuizTime(quizActiveSec);
        const scoreStr = `${score}/${quizData.length} (${pct}%) | Time: ${timeStr}`;
        if (score === quizData.length) {
          scoreBanner.style.backgroundColor = '#E6F4EA';
          scoreBanner.style.color = '#137333';
          scoreBanner.innerHTML = `🎉 <strong>Congratulations! Score: ${scoreStr}.</strong> You have mastered Topic ${topicId}.0! Your score has been logged automatically.`;
        } else {
          scoreBanner.style.backgroundColor = '#FFF8E6';
          scoreBanner.style.color = '#7A5308';
          scoreBanner.innerHTML = `<strong>Your Score: ${scoreStr}.</strong> Review the explanations above and click 'Retry Quiz' to try again.`;
        }

        submitBtn.style.display = 'none';
        retryBtn.style.display = 'inline-block';

        if (typeof EETTracker !== 'undefined' && EETTracker.getProfile()) {
          EETTracker.sendProgressToCloud(topicId, scoreStr, {
            activity: 'Topic Quiz',
            detail: `Reinforcement Quiz (${timeStr})`
          }).catch(() => {});
        }
      });

      retryBtn.addEventListener('click', () => {
        quizActiveSec = 0;
        const radios = container.querySelectorAll('input[type="radio"]');
        radios.forEach(r => { r.disabled = false; r.checked = false; });
        const feedbacks = container.querySelectorAll('.quiz-feedback');
        feedbacks.forEach(f => { f.style.display = 'none'; f.innerHTML = ''; });
        scoreBanner.style.display = 'none';
        retryBtn.style.display = 'none';
        submitBtn.style.display = 'inline-block';
      });
    }
  };
})();
