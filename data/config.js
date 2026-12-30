/* =====================================================================
   Wise Choice — Exam-Agnostic Configuration & WBCS Syllabus Registry
   Version: 1.0
   Edit via Settings → Exam Config, or directly in this file.
   ===================================================================== */
window.APP_VERSION = '1.26';

window.EXAM_CONFIG = {
  brandName: 'Wise Choice',
  brandTagline: 'Your Shortcut through the Syllabus!',
  examName: 'WBCS Prelims',
  fullExamTitle: 'West Bengal Civil Services (Executive) etc. Examination',
  targetYear: 2026,
  language: 'en', // en | bn | hi | ur
  fullMinutes: 150,
  totalMarks: 200,
  marksPerCorrect: 1,
  negativeMarking: 0.33,
  targetCutoff: 132,
  targetTimePerQ: 45, // seconds
  syllabusOverview: {
    notice: 'Official WBCS exam structure & marks distribution (Prelims, Mains & Personality Test). Confirm exact year-specific notification details from WBPSC.',
    stages: [
      {
        stage: 'Stage 1 · Preliminary Examination',
        type: 'Screening Test (Objective MCQ · OMR)',
        totalMarks: 200,
        duration: '2 hours 30 minutes (150 mins)',
        negative: '1/3rd mark (0.33) deducted per wrong answer (standard WBPSC rule; editable in Settings)',
        keyRule: 'Marks in Prelims are NOT counted in the final merit list. It is strictly a qualifying screening test for Mains.',
        sections: [
          { name: 'English Composition', marks: 25, weight: '12.5%', focus: 'Synonyms, antonyms, idioms, phrasal verbs, prepositions, one-word substitution' },
          { name: 'General Science', marks: 25, weight: '12.5%', focus: 'Everyday Physics, Chemistry, Biology & basic applied science' },
          { name: 'Current Events of National & International Importance', marks: 25, weight: '12.5%', focus: 'Last 12 months awards, summits, sports, schemes, West Bengal updates' },
          { name: 'History of India', marks: 25, weight: '12.5%', focus: 'Ancient, Medieval, Modern India & Bengal socio-religious reforms' },
          { name: 'Geography of India (Special ref. to West Bengal)', marks: 25, weight: '12.5%', focus: 'Physiography, rivers, climate, soils, agriculture, WB districts & minerals' },
          { name: 'Indian Polity & Economy', marks: 25, weight: '12.5%', focus: 'Constitution, Parliament, Panchayati Raj, RBI, Five-Year Plans, Budget' },
          { name: 'Indian National Movement', marks: 25, weight: '12.5%', focus: '1857–1947, INC sessions, revolutionary Bengal, Gandhian era' },
          { name: 'General Mental Ability', marks: 25, weight: '12.5%', focus: 'Number/letter series, coding-decoding, direction, blood relation, arithmetic' }
        ]
      },
      {
        stage: 'Stage 2 · Main Examination',
        type: '6 Compulsory Papers + 1 Optional (2 Papers for Groups A & B)',
        totalMarks: 1600,
        duration: '3 hours per paper (100 marks/descriptive or 200 marks/MCQ)',
        negative: '1/3rd negative marking applies to Objective MCQ papers (Papers III–VI)',
        keyRule: 'Groups A & B: 6 Compulsory + 1 Optional (2 Papers × 200 = 400) → 1600 Marks. Groups C & D: 6 Compulsory only → 1200 Marks.',
        sections: [
          { name: 'Paper I · Bengali / Hindi / Urdu / Nepali / Santali (Descriptive)', marks: 200, weight: 'Group A–D', focus: 'Letter writing, drafting report, précis, composition, translation' },
          { name: 'Paper II · English (Descriptive)', marks: 200, weight: 'Group A–D', focus: 'Letter, report drafting, précis, composition, translation' },
          { name: 'Paper III · General Studies I (MCQ)', marks: 200, weight: 'Group A–D', focus: 'Indian History (National Movement) & Geography (West Bengal focus)' },
          { name: 'Paper IV · General Studies II (MCQ)', marks: 200, weight: 'Group A–D', focus: 'Science & Tech, Environment, General Knowledge, Current Affairs' },
          { name: 'Paper V · Constitution of India & Indian Economy (MCQ)', marks: 200, weight: 'Group A–D', focus: 'Indian Polity, Constitutional Amendments, RBI, Fiscal Policy, WB Economy' },
          { name: 'Paper VI · Arithmetic & Test of Reasoning (MCQ)', marks: 200, weight: 'Group A–D', focus: 'Quant aptitude, DI, verbal & non-verbal logical reasoning' },
          { name: 'Optional Paper I & II (Groups A & B only)', marks: 400, weight: 'Group A & B', focus: 'One chosen optional subject (2 descriptive papers of 200 marks each)' }
        ]
      },
      {
        stage: 'Stage 3 · Personality Test (Interview)',
        type: 'Oral Interview Panel (WBPSC)',
        totalMarks: 200,
        duration: '15–25 minutes (typical)',
        negative: 'No negative marking',
        keyRule: 'Marks vary by service group: Group A & B = 200 Marks | Group C = 150 Marks | Group D = 100 Marks. Evaluates clarity, administrative aptitude, WB awareness & DAF.',
        sections: [
          { name: 'Group A & B Final Merit', marks: 1800, weight: 'Mains 1600 + PT 200', focus: 'WBCS (Exe.), DSP, Revenue, Commercial Tax, Co-operative, Labour, Food' },
          { name: 'Group C Final Merit', marks: 1350, weight: 'Mains 1200 + PT 150', focus: 'Sub-Inspector, Joint BDO, Assistant Commercial Tax Officer, etc.' },
          { name: 'Group D Final Merit', marks: 1300, weight: 'Mains 1200 + PT 100', focus: 'Inspector of Co-operative Societies, Panchayat Dev Officer, etc.' }
        ]
      }
    ]
  },
  topics: [
    { n: 'English',                    i: '🔤', k: 'ENG', group: 'English Composition', targetMarks: 25 },
    { n: 'Indian Polity',              i: '🏛️', k: 'POL', group: 'Indian Polity & Economy', targetMarks: 13 },
    { n: 'Indian Economy',             i: '💹', k: 'ECO', group: 'Indian Polity & Economy', targetMarks: 12 },
    { n: 'Ancient History',            i: '🏺', k: 'ANC', group: 'History of India', targetMarks: 9 },
    { n: 'Medieval History',           i: '🏰', k: 'MED', group: 'History of India', targetMarks: 8 },
    { n: 'Modern History',             i: '📜', k: 'MOD', group: 'History of India', targetMarks: 8 },
    { n: 'Indian National Movement',   i: '🇮🇳', k: 'INM', group: 'Indian National Movement', targetMarks: 25 },
    { n: 'Arts & Culture',             i: '🎭', k: 'ART', group: 'History of India', targetMarks: 0 },
    { n: 'World & Physical Geography', i: '🌍', k: 'PGEO', group: 'Geography of India', targetMarks: 5 },
    { n: 'Indian Geography',           i: '🗺️', k: 'IGEO', group: 'Geography of India', targetMarks: 12 },
    { n: 'West Bengal Specific',       i: '🐅', k: 'WB',  group: 'Geography of India', targetMarks: 8 },
    { n: 'Physics',                    i: '⚛️', k: 'PHY', group: 'General Science', targetMarks: 8 },
    { n: 'Chemistry',                  i: '🧪', k: 'CHM', group: 'General Science', targetMarks: 8 },
    { n: 'Biology',                    i: '🧬', k: 'BIO', group: 'General Science', targetMarks: 9 },
    { n: 'Environmental Studies',      i: '🌱', k: 'ENV', group: 'General Science', targetMarks: 0 },
    { n: 'Static GK',                  i: '📌', k: 'GK',  group: 'Current Affairs & GK', targetMarks: 0 },
    { n: 'General Mental Ability',     i: '🧠', k: 'GMA', group: 'General Mental Ability', targetMarks: 25 },
    { n: 'Current Affairs',            i: '📰', k: 'CA',  group: 'Current Affairs & GK', targetMarks: 25 }
  ]
};

/* Cumulative Source Registry (All 25 WBCS Prelims PYQs 2000–2024 Integrated) */
window.DEFAULT_SOURCES = [].concat(
  (function () {
    var arr = [];
    for (var y = 2024; y >= 2000; y--) {
      var done = (y >= 2000 && y <= 2024);
      arr.push({
        id: 'SRC-PYQ-' + y,
        name: 'WBCS Prelims PYQ ' + y,
        type: 'PYQ',
        year: String(y),
        file: 'data/' + y + '.js',
        status: done ? 'Integrated' : 'Empty',
        questionCount: done ? 200 : 0,
        lastUpdated: done ? '2026-12-30' : '—',
        notes: done
          ? (y === 2024 ? 'Extracted from WBCS_Prelims_2024_Complete.pdf: 200/200 complete with Answer Key & Solutions; Q4, Q6, Q7, Q105 wrapped lines cleaned. Completes full 25-year 2000–2024 archive!' : y === 2023 ? 'Extracted from WBCS_Prelims_2023_Complete.pdf: 200/200 complete with Answer Key & Solutions; Q157 WBPSC key note preserved.' : y === 2022 ? 'Extracted from WBCS_Prelims_2022_Complete.pdf: 200/200 complete with Answer Key & Solutions; Q19 leaked instruction stripped.' : y === 2021 ? 'Extracted from WBCS_Prelims_2021_Complete.pdf: 200/200 complete with Answer Key & Solutions; Q53 wrapped option fixed.' : y === 2020 ? 'Extracted from WBCS_Prelims_2020_Complete.pdf: 200/200 complete with Answer Key & Solutions; 0 parse/audit issues.' : y === 2019 ? 'Extracted from WBCS_Prelims_2019_Complete.pdf: 200/200 complete with Answer Key & Solutions; Q103 wrapped option fixed.' : y === 2018 ? 'Extracted from WBCS_Prelims_2018_Complete.pdf: 200/200 complete with Answer Key & Solutions; exact question-by-question syllabus tagging.' : y === 2017 ? 'Extracted from WBCS_Prelims_2017_Complete.pdf: 200/200 complete with Answer Key & Solutions; syllabus topics audited.' : y === 2016 ? 'Extracted from WBCS_Prelims_2016_Complete.pdf: 200/200 complete with Answer Key & Solutions.' : y === 2015 ? 'Extracted from WBCS_Prelims_2015_Complete.pdf: 200/200 complete with Answer Key & Solutions.' : y === 2014 ? 'Extracted from WBCS_Prelims_2014_Complete.pdf: 200/200 complete with Answer Key & Solutions.' : y === 2013 ? 'Extracted from WBCS_Prelims_2013_Complete.pdf: 200/200 complete with Answer Key & Solutions.' : y === 2012 ? 'Verified complete: 200/200 unique questions (Q.149 Western Ghats added from WBCS_Prelims_2012_Complete.pdf).' : y === 2007 ? 'Extracted from WBCS_Prelims_2007 PDF (no official key inside): 200 Qs, 7 OCR-flagged items (Q44, Q80–82, Q104, Q194, Q197–98).' : y === 2008 ? 'Verified against official WBCS_Prelims_2008 PDF: 200 unique questions, cleaner spelling edition.' : 'Verified: 200 unique questions, 0 unmatched topics, 0 missing explanations. Topper Notes updated.')
          : 'Ready for PDF/JSON integration'
      });
    }
    return arr;
  })()
);

window.QUOTES = [
  'Consistency beats intensity — one solid hour every day wins the exam.',
  'Every wrong answer you review today is a mark you keep tomorrow.',
  'You do not need to be perfect. You need to be better than yesterday.',
  'Discipline is choosing what you want most over what you want now.',
  'Mock tests are rehearsals. Make your mistakes here, not in the exam hall.',
  'Revision is where ranks are made.',
  'Two-Round strategy: grab sure marks fast, return calmly to tough ones.',
  'Master the syllabus, not just one year paper.',
  'Your future officer self is watching — keep going.',
  'Slow progress is still progress. Clear today\'s due cards first.'
];
