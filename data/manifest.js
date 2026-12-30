/* Backward-compatible manifest.js for existing data/2000.js..2024.js papers */
window.RULES = {
  examName: (window.EXAM_CONFIG && window.EXAM_CONFIG.examName) || 'WBCS Prelims',
  fullMinutes: (window.EXAM_CONFIG && window.EXAM_CONFIG.fullMinutes) || 150,
  negative: (window.EXAM_CONFIG && window.EXAM_CONFIG.negativeMarking) || 0.33,
  topics: (window.EXAM_CONFIG && window.EXAM_CONFIG.topics) || []
};

window.PAPER_LIST = [];
for (var y = 2024; y >= 2000; y--) {
  window.PAPER_LIST.push({ year: y, file: 'data/' + y + '.js' });
}
