(function () {
  let weeklyChartInstance = null;

  function renderStatsView() {
    const container = document.getElementById('view-stats');
    const canvas = document.getElementById('weeklyChartCanvas');
    if (!container || !canvas) return;

    const enCount = (appState.learnedByLang.en || []).length;
    const deCount = (appState.learnedByLang.de || []).length;
    const frCount = (appState.learnedByLang.fr || []).length;
    const esCount = (appState.learnedByLang.es || []).length;
    const totalLearned = enCount + deCount + frCount + esCount;

    const wrongTotal = (appState.wrongWords || []).reduce(
      (acc, item) => acc + (Number(item.wrongCount) || 1),
      0
    );
    const totalAttempts = totalLearned + wrongTotal;
    const successRate =
      totalAttempts > 0 ? Math.round((totalLearned / totalAttempts) * 100) : 0;

    let summaryEl = document.getElementById('statsSummaryBlock');
    if (!summaryEl) {
      summaryEl = document.createElement('div');
      summaryEl.id = 'statsSummaryBlock';
      canvas.closest('.card').prepend(summaryEl);
    }

    summaryEl.innerHTML = `
      <div class="kpi-grid" style="margin-top:14px; margin-bottom:20px;">
        <div class="card kpi-card">
          <span class="kpi-title">Toplam Öğrenilen (4 Dil)</span>
          <strong style="font-size:1.5rem;">${totalLearned}</strong>
          <small class="kpi-sub">EN: ${enCount} · DE: ${deCount} · FR: ${frCount} · ES: ${esCount}</small>
        </div>
        <div class="card kpi-card">
          <span class="kpi-title">Genel Başarı Oranı</span>
          <strong style="font-size:1.5rem;">${successRate}%</strong>
          <small class="kpi-sub">Öğrenilen / (Öğrenilen + Hata)</small>
        </div>
        <div class="card kpi-card">
          <span class="kpi-title">Günlük Hedef & Seri</span>
          <strong style="font-size:1.5rem;">${appState.dailyGoal} / ${appState.streak} Gün</strong>
          <small class="kpi-sub">Bugün: ${appState.dailyLearnedCount} kelime</small>
        </div>
      </div>
    `;

    const dayLabels = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
    const todayIdx = new Date().getDay();
    const mappedIdx = todayIdx === 0 ? 6 : todayIdx - 1;
    const weeklySeries = dayLabels.map((_, i) =>
      i === mappedIdx ? Number(appState.dailyLearnedCount) || 0 : 0
    );

    if (typeof Chart !== 'undefined') {
      if (weeklyChartInstance) {
        weeklyChartInstance.destroy();
      }
      weeklyChartInstance = new Chart(canvas.getContext('2d'), {
        type: 'bar',
        data: {
          labels: dayLabels,
          datasets: [
            {
              label: 'Bugün / Haftalık Öğrenilen Kelime',
              data: weeklySeries,
              backgroundColor: '#5B7A68',
              borderRadius: 6
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: {
              beginAtZero: true,
              ticks: { precision: 0 }
            }
          }
        }
      });
    }

    let hardWordsEl = document.getElementById('hardWordsBlock');
    if (!hardWordsEl) {
      hardWordsEl = document.createElement('div');
      hardWordsEl.id = 'hardWordsBlock';
      hardWordsEl.style.marginTop = '24px';
      canvas.closest('.card').appendChild(hardWordsEl);
    }

    const sortedWrong = [...(appState.wrongWords || [])].sort(
      (a, b) => (b.wrongCount || 1) - (a.wrongCount || 1)
    );

    hardWordsEl.innerHTML = `
      <h3>En Çok Zorlanılan Kelimeler</h3>
      ${
        sortedWrong.length === 0
          ? '<p class="muted-text" style="margin-top:8px;">Henüz zorlanılan kelime kaydı yok.</p>'
          : `<ul class="mini-list" style="margin-top:10px;">
              ${sortedWrong
                .slice(0, 6)
                .map(
                  (w) =>
                    `<li><strong>${w.word}</strong> <span>${w.meaning} (${w.wrongCount} hata)</span></li>`
                )
                .join('')}
            </ul>`
      }
    `;
  }

  window.LinguaStats = {
    renderStatsView
  };
})();