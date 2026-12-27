/* Student exercises */
(function () {
  'use strict';

  var API = ((window.NGTS_CONFIG || {}).API_URL || '').trim();
  var DEMO = !API;
  var $app = document.getElementById('app');

  /* Each school has its own link. Its index.html sets NGTS_BRAND (id, name, logo), so this file names no school. */
  var BRAND = window.NGTS_BRAND || { id: 'ngts', name: '', since: '', logo: '' };
  BRAND.key = BRAND.id === 'ngts' ? 'ngts_' : BRAND.id + '_';
  var ROOT = BRAND.root || '';
  function logoHtml(cls) {
    return BRAND.logo ? '<img class="' + cls + '" src="' + ROOT + BRAND.logo + '" alt="">' : '<span class="' + cls + ' badge-logo" aria-hidden="true">' + BRAND.name.charAt(0) + '</span>';
  }
  function applyBrand() {
    var bl = document.getElementById('brandLogo'), bn = document.getElementById('brandName'), bf = document.getElementById('brandFoot');
    if (bl) bl.outerHTML = logoHtml('brand-logo');
    if (bn) bn.textContent = BRAND.name;
    if (bf) bf.textContent = '© ' + BRAND.name + (BRAND.since ? ' · ' + BRAND.since : '');
    document.title = 'លំហាត់សិស្ស · ' + BRAND.name;
  }
  applyBrand();

  /* ---------- text ---------- */
  var T = {
    km: {
      welcome: 'សូមស្វាគមន៍ សិស្សជាទីស្រឡាញ់',
      welcomeSub: 'យើងរីករាយណាស់ដែលបានជួបអ្នកនៅទីនេះ។ រៀនបន្តិចម្តងៗ ជារៀងរាល់ថ្ងៃ អ្នកនឹងពូកែជាងមុន។ គ្រូនៅជាមួយអ្នកជានិច្ច។',
      cheers: ['ថ្ងៃនេះជាថ្ងៃល្អសម្រាប់រៀន។ គ្រូជឿជាក់លើអ្នក។', 'ខុសក៏មិនអីដែរ ព្រោះការខុសជួយឱ្យយើងរៀន។', 'រៀនម្តងបន្តិច ប៉ុន្តែរៀនរាល់ថ្ងៃ។ អ្នកធ្វើបាន។', 'ញញឹមសិន ហើយចាប់ផ្តើមទៅ។ យើងរីករាយដែលអ្នកមកវិញ។', 'ការខិតខំរបស់អ្នកថ្ងៃនេះ នឹងក្លាយជាភាពជោគជ័យថ្ងៃស្អែក។'],
      name: 'ឈ្មោះរបស់អ្នក', grade: 'ថ្នាក់ទី', cls: 'ក្រុម / ម៉ោងរៀន (មិនចាំបាច់)',
      start: 'ចាប់ផ្តើម', needName: 'សូមសរសេរឈ្មោះ និងជ្រើសថ្នាក់',
      q: 'សំណួរ', cancel: 'បោះបង់', important: 'សំខាន់', username: 'ឈ្មោះអ្នកប្រើ', password: 'ពាក្យសម្ងាត់', password2: 'វាយពាក្យសម្ងាត់ម្តងទៀត', signup: 'បង្កើតគណនី', userHint: 'ឧទាហរណ៍ dara10 (៣ ដល់ ៣០ តួ គ្មានដកឃ្លា)', pwHint: 'យ៉ាងតិច ៤ តួ', pwMismatch: 'ពាក្យសម្ងាត់ទាំងពីរមិនដូចគ្នា', needLogin: 'សូមសរសេរឈ្មោះអ្នកប្រើ និងពាក្យសម្ងាត់', badLogin: 'ឈ្មោះអ្នកប្រើ ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ', userTaken: 'ឈ្មោះអ្នកប្រើនេះមានគេប្រើហើយ', forgot: 'ភ្លេចពាក្យសម្ងាត់? សូមសួរគ្រូរបស់អ្នក។', students: 'សិស្ស', resetPw: 'ប្តូរពាក្យសម្ងាត់', newPw: 'ពាក្យសម្ងាត់ថ្មីរបស់',  chemHint: 'វាយលេខធម្មតា៖ H2SO4 នឹងបង្ហាញជា H₂SO₄', caseHint: 'ពិនិត្យអក្សរធំ អក្សរតូច៖ NaCl មិនមែន NACL ឬ nacl ទេ', mathHint: 'វាយស្វ័យគុណដោយ ^ ឬប៊ូតុងខាងក្រោម៖ x^2 = x²', factorHint: 'សរសេរជាផលគុណ ឧទាហរណ៍ (x + 2)(x − 3)', radHint: 'សរសេរជាទម្រង់សាមញ្ញបំផុត ឧទាហរណ៍ 4√2 ឬ (√6)/2 (គ្មាន √ នៅភាគបែង)', drawHint: 'គូសលើក្រឡា។ គ្រូនឹងពិនិត្យរូបរបស់អ្នក។', plotHint: 'ដៅចំណុច ឬគូសបន្ទាត់ និងរង្វង់លើក្រឡា។ គេពិនិត្យចម្លើយភ្លាមៗ។', curveHint: 'គូសអាស៊ីមតូតដោយ «បន្ទាត់ដាច់ៗ» ដៅចំណុចដែលលំហាត់សួរ រួចគូសខ្សែកោងដោយ «ខ្មៅដៃ» ។ គេពិនិត្យអាស៊ីមតូត និងចំណុចភ្លាមៗ ហើយគ្រូមើលខ្សែកោងរបស់អ្នក។', conicHint: 'ជ្រើសឧបករណ៍ ប៉ារ៉ាបូល អេលីប ឬអ៊ីពែបូល រួចគូសលើក្រឡា។ បើលំហាត់សួរ ដៅចំណុច (ឧទាហរណ៍ កំណុំ) ផង។ គេពិនិត្យចម្លើយភ្លាមៗ។', eqHint: 'សរសេរសមីការពេញ ឧទាហរណ៍ y = 2x + 3 ឬ (x − 1)² + y² = 4', pointHint: 'សរសេរកូអរដោនេ ឧទាហរណ៍ (3, −2) ឬ (1/2, 5)', chapter: 'ជំពូកទី', lesson: 'មេរៀនទី', readLesson: 'អានមេរៀន', practice: 'លំហាត់', test: 'លំហាត់ជំពូក', goals: 'វត្ថុបំណង', def: 'និយមន័យ', rule: 'ជាទូទៅ', note: 'សម្គាល់', formulas: 'រូបមន្ត', example: 'លំហាត់គំរូ', showSol: 'បង្ហាញដំណោះស្រាយ', hideSol: 'លាក់ដំណោះស្រាយ', nowPractice: 'ឥឡូវធ្វើលំហាត់', moreEx: 'លំហាត់ផ្សេងទៀត', startHere: 'ចាប់ផ្តើមនៅទីនេះ', hello: 'សួស្តី', change: 'ប្តូរ', myGrade: 'ថ្នាក់របស់ខ្ញុំ', allGrades: 'គ្រប់ថ្នាក់',
      all: 'ទាំងអស់', questions: 'សំណួរ', min: 'នាទី', gradeN: 'ថ្នាក់ទី',
      noEx: 'មិនទាន់មានលំហាត់សម្រាប់ថ្នាក់នេះទេ។', back: 'ត្រឡប់ក្រោយ',
      answered: 'បានឆ្លើយ', submit: 'ដាក់ស្នើ', sending: 'កំពុងផ្ញើ…',
      typeAns: 'វាយចម្លើយរបស់អ្នក', preview: 'ចម្លើយអ្នក៖', writeAns: 'សរសេរចម្លើយ និងវិធីធ្វើនៅទីនេះ',
      longHint: 'គ្រូនឹងដាក់ពិន្ទុសំណួរនេះ', pts: 'ពិន្ទុ', pt: 'ពិន្ទុ',
      confirmEmpty: 'អ្នកមិនទាន់ឆ្លើយ {n} សំណួរទេ។ ដាក់ស្នើឥឡូវ?',
      confirmSend: 'ដាក់ស្នើចម្លើយរបស់អ្នក?',
      great: 'ពូកែណាស់!', good: 'ល្អ! បន្តព្យាយាម។', tryMore: 'ព្យាយាមម្តងទៀត អ្នកអាចធ្វើបាន!',
      waitN: 'គ្រូនឹងដាក់ពិន្ទុ {n} សំណួរទៀត។',
      correct: 'ត្រូវ', wrong: 'ខុស', waiting: 'រង់ចាំគ្រូ',
      yourAns: 'ចម្លើយរបស់អ្នក', rightAns: 'ចម្លើយត្រឹមត្រូវ', none: '(មិនបានឆ្លើយ)',
      again: 'ធ្វើម្តងទៀត', whatWrong: 'អ្វីដែលខុស', wrongOnly: 'មើលតែចំណុចខុស', showAll: 'មើលទាំងអស់', seeMine: 'មើលចម្លើយ និងកំហុស', savedHint: 'ចុចលើលំហាត់ ដើម្បីមើលចម្លើយរបស់អ្នក និងអ្វីដែលខុស។ ចម្លើយរក្សាទុកក្នុងឧបករណ៍នេះ។', needBr: 'បើភាគយក ឬភាគបែងមានច្រើនតួ ត្រូវដាក់វង់ក្រចក ឧទាហរណ៍ (x + 1)/(x − 2) ឬ 1/(2√x)', toList: 'លំហាត់ផ្សេងទៀត', myResults: 'លទ្ធផលរបស់ខ្ញុំ',
      noResults: 'អ្នកមិនទាន់បានធ្វើលំហាត់ទេ។', best: 'ល្អបំផុត',
      demo: 'កំណែសាកល្បង៖ ចម្លើយមិនទាន់ត្រូវបានរក្សាទុកទេ។',
      loadErr: 'មិនអាចភ្ជាប់បានទេ។ សូមពិនិត្យអ៊ីនធឺណិត ហើយព្យាយាមម្តងទៀត។', retry: 'ព្យាយាមម្តងទៀត',
      teacher: 'សម្រាប់គ្រូ', code: 'លេខកូដគ្រូ', login: 'ចូល', logout: 'ចាកចេញ',
      toGrade: 'ត្រូវដាក់ពិន្ទុ', viewAns: 'មើលចម្លើយ', waitT: 'រង់ចាំដាក់ពិន្ទុ {n} សំណួរ', stuAns: 'ចម្លើយសិស្ស', points: 'ពិន្ទុ', needUpdate: 'ដើម្បីមើលចម្លើយ សូមដាក់កូដ Apps Script ថ្មីជាមុនសិន (Deploy › New version)។', allRes: 'លទ្ធផលទាំងអស់', save: 'រក្សាទុក', saved: 'បានរក្សាទុក',
      guide: 'ចម្លើយគំរូ', nothingToGrade: 'គ្មានចម្លើយត្រូវដាក់ពិន្ទុទេ។', csv: 'ទាញយក CSV',
      student: 'សិស្ស', exercise: 'លំហាត់', score: 'ពិន្ទុ', when: 'ពេល', status: 'ស្ថានភាព',
      teacherDemo: 'ទំព័រគ្រូនឹងដំណើរការ នៅពេលភ្ជាប់តារាងពិន្ទុរួច។',
      sci: 'វិទ្យាសាស្ត្រ', soc: 'សង្គម', changeClass: 'ប្តូរថ្នាក់', pickClass: 'ជ្រើសថ្នាក់របស់អ្នក',
      pickTrack: 'អ្នករៀនថ្នាក់ទី ១២ វិទ្យាសាស្ត្រ ឬ ថ្នាក់ទី ១២ សង្គម? សូមជ្រើសដើម្បីឃើញលំហាត់របស់ថ្នាក់អ្នក។',
      letter: 'និទ្ទេស', letterAfter: 'និទ្ទេសពេញនឹងចេញ ពេលគ្រូដាក់ពិន្ទុរួច។',
      progress: 'វឌ្ឍនភាពសិស្ស', avg: 'មធ្យមភាគ', doneEx: 'លំហាត់បានធ្វើ', attempts: 'ដង', latest: 'ចុងក្រោយ', first: 'ដំបូង',
      up: 'កំពុងល្អឡើង', down: 'ធ្លាក់ចុះ', same: 'ដដែល', noProgress: 'មិនទាន់មានសិស្សធ្វើលំហាត់ទេ។', details: 'មើលលម្អិត', hide: 'លាក់'
    },
    en: {
      welcome: 'Welcome to student exercises',
      welcomeSub: 'Do exercises and see your score right away',
      name: 'Your name', grade: 'Grade', cls: 'Class or study time (optional)',
      start: 'Start', needName: 'Please type your name and choose your grade',
      q: 'Question', cancel: 'Cancel', chemHint: 'Type plain digits: H2SO4 shows as H₂SO₄', caseHint: 'Check capital and small letters: NaCl, not NACL', mathHint: 'Type powers with ^ or the buttons below: x^2 = x²', factorHint: 'Write it as a product, like (x + 2)(x − 3)', radHint: 'Simplest form', drawHint: 'Draw on the grid', plotHint: 'Plot on the grid', curveHint: 'Draw the asymptotes as dashed lines, plot the points asked for, then sketch the curve with the pen', conicHint: 'Pick the parabola, ellipse or hyperbola tool and draw on the grid', eqHint: 'Write the whole equation', pointHint: 'Write the point, like (3, −2)', chapter: 'Chapter', lesson: 'Lesson', readLesson: 'Read the lesson', practice: 'Practice', test: 'Chapter test', goals: 'Goals', def: 'Definition', rule: 'In general', note: 'Note', formulas: 'Formulas', example: 'Worked example', showSol: 'Show solution', hideSol: 'Hide solution', nowPractice: 'Now practise', moreEx: 'More exercises', startHere: 'Start here', hello: 'Hello', change: 'Change', myGrade: 'My grade', allGrades: 'All grades',
      all: 'All', questions: 'questions', min: 'min', gradeN: 'Grade',
      noEx: 'No exercises for this grade yet.', back: 'Back',
      answered: 'Answered', submit: 'Submit', sending: 'Sending…',
      typeAns: 'Type your answer', preview: 'Your answer:', writeAns: 'Write your answer and working here',
      longHint: 'Your teacher will grade this one', pts: 'points', pt: 'point',
      confirmEmpty: 'You haven’t answered {n} question(s). Submit now?',
      confirmSend: 'Submit your answers?',
      great: 'Excellent work!', good: 'Good job! Keep going.', tryMore: 'Try again, you can do it!',
      waitN: 'Your teacher will grade {n} more question(s).',
      correct: 'Correct', wrong: 'Wrong', waiting: 'Waiting for teacher',
      yourAns: 'Your answer', rightAns: 'Correct answer', none: '(no answer)',
      again: 'Try again', toList: 'More exercises', myResults: 'My results',
      noResults: 'You haven’t done any exercises yet.', best: 'Best',
      demo: 'Preview: answers are not saved to the Google Sheet yet.',
      loadErr: 'Couldn’t connect. Check the internet and try again.', retry: 'Try again',
      teacher: 'For teachers', code: 'Teacher code', login: 'Sign in', logout: 'Sign out',
      toGrade: 'To grade', viewAns: 'View answers', waitT: '{n} question(s) to grade', stuAns: 'Student answer', points: 'Points', needUpdate: 'To see answers, paste the new Apps Script code and deploy a new version first.', allRes: 'All results', save: 'Save', saved: 'Saved',
      guide: 'Model answer', nothingToGrade: 'Nothing to grade right now.', csv: 'Download CSV',
      student: 'Student', exercise: 'Exercise', score: 'Score', when: 'When', status: 'Status',
      teacherDemo: 'The teacher page works once the Google Sheet is connected.'
    }
  };
  var SUBJ = {
    math: { km: 'គណិតវិទ្យា', en: 'Math', icon: '∑' },
    khmer: { km: 'ភាសាខ្មែរ', en: 'Khmer', icon: 'ក' },
    english: { km: 'ភាសាអង់គ្លេស', en: 'English', icon: 'Aa' },
    physics: { km: 'រូបវិទ្យា', en: 'Physics', icon: '⚛' },
    chemistry: { km: 'គីមីវិទ្យា', en: 'Chemistry', icon: 'H₂O' },
    biology: { km: 'ជីវវិទ្យា', en: 'Biology', icon: '❦' },
    history: { km: 'ប្រវត្តិវិទ្យា', en: 'History', icon: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9.5 12 5l8 4.5M5 19.5h14M7 10v7M12 10v7M17 10v7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
    geography: { km: 'ភូមិវិទ្យា', en: 'Geography', icon: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16M4 12h16M12 4c-5 5-5 11 0 16M12 4c5 5 5 11 0 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
    civics: { km: 'សីលធម៌-ពលរដ្ឋវិជ្ជា', en: 'Moral and civic education', icon: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 4v16M8 20h8M5 7h14M5 7l-3 7a3.2 3.2 0 0 0 6 0zM19 7l-3 7a3.2 3.2 0 0 0 6 0z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
    earth: { km: 'ផែនដី និងបរិស្ថានវិទ្យា', en: 'Earth and environmental science', icon: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M2 19l7-12 4 7 2-3 7 8zM7 10.5l2 1.5 2-1.5M18 4a1.8 1.8 0 1 0 0 3.6a1.8 1.8 0 1 0 0-3.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
    science: { km: 'វិទ្យាសាស្ត្រ', en: 'Science', icon: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9.5 4h5M10.500 4v6L5 19a1 1 0 0 0 1 1.500h12a1 1 0 0 0 1-1.500l-5.500-9V4M7.500 15.500h9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
    home: { km: 'គេហវិទ្យា', en: 'Home economics', icon: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 10h16v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM2 12h2M20 12h2M9 3c-1.500 1.500 1.500 2.500 0 4M15 3c-1.500 1.500 1.500 2.500 0 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
    social: { km: 'សិក្សាសង្គម', en: 'Social studies', icon: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5a3 3 0 1 0 0 6a3 3 0 1 0 0-6M2.500 20a5.500 5.500 0 0 1 11 0M16.500 7a2.500 2.500 0 1 0 0 5a2.500 2.500 0 1 0 0-5M16 15a5 5 0 0 1 5.500 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' }
  };

  /* ---------- storage ---------- */
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(BRAND.key + k)); return v == null ? d : v; } catch (e) { return d; } }
  function store(k, v) { try { localStorage.setItem(BRAND.key + k, JSON.stringify(v)); } catch (e) {} }

  var lang = 'km'; // Khmer only
  var student = load('student', null);
  if (student && student.track === undefined) student.track = '';
  var token = load('token', '');
  if (student && !student.username) student = null; // older sign-in without an account
  var filter = load('filter', { subject: 'all', mine: true });

  function t(k, n) { var s = (T[lang][k] || T.en[k] || k); return n == null ? s : s.replace('{n}', n); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* Math display lives in mathshow.js. */
  /* Chemistry pages set chem, so formulas and units are drawn upright. */
  var CHEM = window.NGTS_CHEM, chem = false;
  /* Physics pages set phys: formulas are between dollar signs, see physics.js. */
  var PHYS = window.NGTS_PHYS, phys = false;
  function mx(s) { return phys ? PHYS.text(s) : window.mathShow(s, chem); }
  function setSubject(s) { chem = s === 'chemistry' || /គីមី/.test(s); phys = s === 'physics' || /រូបវិទ្យា/.test(s); }
  /* A typed answer, drawn as math when it is math. */
  function ansHtml(q, given) {
    return (/^(?:expr|factor|rad|eq|point)$/.test(q.type) && mathShowTyped(q.type, String(NGTS_ANS.tidy(q, given, 'math')))) || (q.type === 'long' ? esc(given) : mx(chem && q.type === 'short' && !/^\s*[A-Za-z_]+\s*=\s*[\d.,]+(?:\s*[A-Za-z\/]+)?\s*$/.test(given) ? CHEM.typed(given) : given));
  }
  function dataTable(rows, wrap) {
    return '<div class="tabwrap"><table class="dt' + (wrap ? ' tw' : '') + '">' + rows.map(function (r) {
      return '<tr>' + r.map(function (c, i) { return (i ? '<td>' : '<th>') + mx(c) + (i ? '</td>' : '</th>'); }).join('') + '</tr>';
    }).join('') + '</table></div>';
  }
  /* Variation table. x: points; s: signs and what stands at each inner point ('0', '||' or ''); f: values, '^' high or 'v' low.
   * At a double bar f is [left, right]; null means the function has no value on that side. */
  function varTable(v) {
    var up = '<svg viewBox="0 0 56 72" aria-label="កើន"><path d="M5 66 L50 7 M50 7 L48.5 17 M50 7 L41 11.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
    var down = '<svg viewBox="0 0 56 72" aria-label="ចុះ"><path d="M5 6 L50 65 M50 65 L48.5 55 M50 65 L41 60.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
    var n = v.x.length, r1 = '', r2 = '', r3 = '';
    function val(c, bar) { return '<td class="' + (c ? (c[0] === '^' ? 'hi' : 'lo') : '') + bar + '">' + (c ? mx(c.slice(1)) : '') + '</td>'; }
    v.x.forEach(function (x, i) {
      var f = v.f[i], split = Array.isArray(f);
      r1 += '<td colspan="2">' + mx(x) + '</td>';
      if (split) { r2 += '<td></td><td class="br"></td>'; r3 += val(f[0], ' bl0') + val(f[1], ' br'); }
      else { r2 += '<td colspan="2">' + (i && i < n - 1 ? mx(v.s[2 * i - 1]) : '') + '</td>'; r3 += val(f, '').replace('<td', '<td colspan="2"'); }
      if (i < n - 1) { r1 += '<td class="gap"></td>'; r2 += '<td class="gap">' + v.s[2 * i] + '</td>'; r3 += '<td class="gap">' + (v.s[2 * i] === '+' ? up : down) + '</td>'; }
    });
    var name = v.name || 'f';
    return '<div class="tabwrap"><table class="vt"><tr><th>' + mx('x') + '</th>' + r1 + '</tr><tr><th>' + mx(name + '′(x)') + '</th>' + r2 + '</tr><tr class="fr"><th>' + mx(name + '(x)') + '</th>' + r3 + '</tr></table></div>';
  }
  /* A question may end with ⟪fig GRID|DRAWING-JSON⟫: a graph shown with the question. */
  function figSplit(text) {
    var d = /\s*⟪tab ([^⟫]*)⟫\s*$/.exec(String(text || '')); /* ⟪tab x, 1, 2 ; y, 3, 5⟫: a small data table */
    if (d) return [String(text).slice(0, d.index), dataTable(d[1].split(';').map(function (r) { return r.split(',').map(function (c) { return c.trim(); }); }))];
    var g = /\s*⟪geo ([^⟫]*)⟫\s*$/.exec(String(text || '')); /* ⟪geo A 0 0; B 6 0; C 0 4; ABCA⟫: a figure, see geo() in draw.js */
    if (g) return [String(text).slice(0, g.index), '<div class="fig">' + NGTS_DRAW.geo(g[1]) + '</div>'];
    var n = /\s*⟪pic (\w+) ([\d.]+)⟫\s*$/.exec(String(text || '')); /* ⟪pic NAME WIDTH⟫: a figure from a book */
    if (n) return [String(text).slice(0, n.index), window.NGTS_PICS[n[1]] ? '<div class="pics"><div style="width:' + Math.round(n[2] * 3.6) + 'px">' + NGTS_PICS[n[1]][1] + '</div></div>' : ''];
    var m = /\s*⟪fig ([^|⟫]*)\|([^⟫]*)⟫\s*$/.exec(String(text || ''));
    if (!m) return [String(text || ''), ''];
    return [String(text).slice(0, m.index), '<div class="fig">' + NGTS_DRAW.picture(m[2], m[1]) + '</div>'];
  }
  /* Keypad faces that look like what they make. */
  var KEYS = { '/': '<span class="m-frac"><span class="m-num">▫</span><span class="m-den">▫</span></span>', '√': mx('√(▫)') };
  function split2(s) { var p = String(s || '').split(' || '); return [p[0], '']; }
  function qhtml(s) { var f = figSplit(split2(s)[0]); return mx(f[0]) + '</p>' + f[1] + '<p hidden>'; }
  function title(ex) { return [ex.title_km || ex.title_en, '']; }
  function subjName(s) { return (SUBJ[s] || { km: s, en: s })[lang]; }
  /* Grade 12 has two tracks. Exercise ids X12S-… are science only, X12H-… are social science only. */
  function trackOf(id) { return /^[A-Z]12S-/.test(id) ? 'sci' : /^[A-Z]12H-/.test(id) ? 'soc' : ''; }
  function classLabel(g, tr) { return t('gradeN') + ' ' + kmNum(g) + (Number(g) === 12 && tr ? ' ' + t(tr) : ''); }
  function forMe(grade, tr) { return Number(grade) === Number(student.grade) && (Number(grade) !== 12 || !student.track || !tr || tr === student.track); }
  function classOptions(sel) {
    var o = '';
    for (var g = 1; g <= 11; g++) o += '<option value="' + g + '"' + (sel === String(g) ? ' selected' : '') + '>' + esc(classLabel(g)) + '</option>';
    ['sci', 'soc'].forEach(function (tr) { o += '<option value="12' + tr + '"' + (sel === '12' + tr ? ' selected' : '') + '>' + esc(classLabel(12, tr)) + '</option>'; });
    return o;
  }
  function parseClass(v) { v = String(v || ''); var m = v.match(/^12(sci|soc)$/); return m ? { grade: 12, track: m[1] } : { grade: Number(v) || 0, track: '' }; }
  /* Cambodian grade scale: A 90+, B 80+, C 70+, D 60+, E 50+ (pass), F below 50. */
  var LETTERS = [[90, 'A', 'ល្អប្រសើរ'], [80, 'B', 'ល្អណាស់'], [70, 'C', 'ល្អ'], [60, 'D', 'ល្អបង្គួរ'], [50, 'E', 'មធ្យម'], [0, 'F', 'ខ្សោយ']];
  function letterOf(score, max) { var p = max ? score / max * 100 : 0; for (var i = 0; i < LETTERS.length; i++) if (p >= LETTERS[i][0] - 1e-9) return LETTERS[i]; return LETTERS[5]; }
  function letterBadge(score, max) { var L = letterOf(score, max); return '<span class="lg lg-' + L[1] + '" title="' + esc(L[2]) + '">' + L[1] + '</span>'; }
  /* An older backend has no track column: keep the choice on this device until it's updated. */
  function fixStudent(s) {
    if (s && s.track === undefined) { var o = load('cls_' + s.username, null); if (o) { s.grade = o.grade; s.track = o.track; } else s.track = ''; }
    return s;
  }
  function kmNum(n) { return lang === 'km' ? String(n).replace(/\d/g, function (d) { return '០១២៣៤៥៦៧៨៩'[d]; }) : String(n); }

  /* The last answers sent from this device, so a student can open them again: { id, at, ex, qs, answers, res } */
  function sk() { return 'sent_' + (student && student.username ? student.username : ''); }
  function saveSent(x) {
    var l = [x].concat(load(sk(), [])).slice(0, 40);
    for (; l.length; l.pop()) { /* drawings can fill the storage: drop the oldest until it fits */
      try { localStorage.setItem(BRAND.key + sk(), JSON.stringify(l)); return; } catch (e) {}
    }
  }
  /* The school sheet and this device write the time separately, so the nearest one within 15 minutes is the same work. */
  function findSent(id, at) {
    return load(sk(), []).filter(function (x) { return x.id === id && Math.abs(x.at - at) < 9e5; })
      .sort(function (a, b) { return Math.abs(a.at - at) - Math.abs(b.at - at); })[0];
  }

  /* ---------- grading (demo mode only; keep in step with Code.gs) ---------- */
  function norm(s) {
    s = String(s == null ? '' : s).replace(/[០-៩]/g, function (d) { return String('០១២៣៤៥៦៧៨៩'.indexOf(d)); });
    return s.toLowerCase().replace(/[\u2212\u2013]/g, '-').replace(/\s+/g, '').replace(/[.។]+$/, '');
  }
  function num(s) {
    s = norm(s);
    var m = s.match(/^(-?\d+(?:[.,]\d+)?)\/(-?\d+(?:[.,]\d+)?)$/);
    if (m) { var d = parseFloat(m[2].replace(',', '.')); return d ? parseFloat(m[1].replace(',', '.')) / d : NaN; }
    return /^-?\d+(?:[.,]\d+)?$/.test(s) ? parseFloat(s.replace(',', '.')) : NaN;
  }
  function gradeOne(q, given) {
    if (q.type === 'long' || q.type === 'draw') return { correct: null, shown: q.answer };
    if (q.type === 'plot') {
      var pk = String(q.answer).split(/\s\|\s/).map(function (x) { return x.trim(); }).filter(String);
      return { correct: String(given).trim() !== '' && pk.some(function (a) { return mathPlotEqual_(given, a); }), shown: pk[0] || '' };
    }
    if (q.type === 'choice') return { correct: given !== '' && norm(given) === norm(q.answer), shown: q.answer };
    if (q.type === 'expr' || q.type === 'factor' || q.type === 'rad') {
      var list = String(q.answer).split(/\s\|\s/).map(function (x) { return x.trim(); }).filter(String);
      return { correct: String(given).trim() !== '' && list.some(function (a) { return mathEqual_(given, a, q.type === 'factor'); }) && (q.type !== 'rad' || mathRadOk_(given)), shown: list[0] || '' };
    }
    if (q.type === 'eq' || q.type === 'point') {
      var keys = String(q.answer).split(/\s\|\s/).map(function (x) { return x.trim(); }).filter(String);
      return { correct: String(given).trim() !== '' && keys.some(function (a) { return q.type === 'eq' ? mathEqEqual_(given, a) : mathPointEqual_(given, a); }), shown: keys[0] || '' };
    }
    var acc = String(q.answer).split('|').map(function (x) { return x.trim(); }).filter(String);
    var g = norm(given), gn = num(given);
    var ok = g !== '' && acc.some(function (a) {
      var an = num(a);
      if (!isNaN(an) && !isNaN(gn)) return Math.abs(an - gn) <= Math.max(1e-9, Math.abs(an) * 1e-3);
      return norm(a) === g;
    });
    return { correct: ok, shown: acc[0] || '' };
  }

  /* ---------- data ---------- */
  function demoList() {
    return (window.NGTS_DEMO || []).map(function (e) {
      return { id: e.id, subject: e.subject, grade: e.grade, title_en: e.title_en, title_km: e.title_km, minutes: e.minutes,
        count: e.qs.length, max: e.qs.reduce(function (s, q) { return s + (q.points || 1); }, 0) };
    });
  }
  function demoFind(id) { return (window.NGTS_DEMO || []).filter(function (e) { return e.id === id; })[0]; }

  function getJSON(params) {
    var url = API + (API.indexOf('?') < 0 ? '?' : '&') + params;
    return fetch(url, { redirect: 'follow' }).then(function (r) { return r.json(); }).then(check);
  }
  function post(body) {
    return fetch(API, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); }).then(check);
  }
  function check(d) { if (!d || d.ok === false) throw new Error((d && d.error) || 'Error'); return d; }

  var cache = {};
  var api = {
    list: function () {
      if (DEMO) return Promise.resolve({ exercises: demoList() });
      if (cache.list) return Promise.resolve(cache.list);
      return getJSON('action=list').then(function (d) { cache.list = d; return d; });
    },
    get: function (id) {
      if (DEMO) {
        var e = demoFind(id);
        if (!e) return Promise.reject(new Error('Exercise not found'));
        return Promise.resolve({ exercise: e, questions: e.qs.map(function (q) {
          return { n: q.n, type: q.type, question: q.question, options: q.options, points: q.points || 1 };
        }) });
      }
      return getJSON('action=get&id=' + encodeURIComponent(id));
    },
    login: function (u, pw) {
      if (!DEMO) return post({ action: 'login', username: u, password: pw });
      var acc = load('demo_accounts', {})[u.toLowerCase()];
      return acc && acc.pw === pw ? Promise.resolve({ token: 'demo.' + acc.student.id, student: acc.student }) : Promise.reject(new Error(t('badLogin')));
    },
    signup: function (b) {
      if (!DEMO) return post(Object.assign({ action: 'signup' }, b));
      var accs = load('demo_accounts', {}), u = b.username.toLowerCase();
      if (accs[u]) return Promise.reject(new Error(t('userTaken')));
      var st = { id: 'S' + Date.now(), school: b.school, username: u, name: b.name, grade: b.grade, className: b.className, track: b.track || '' };
      accs[u] = { pw: b.password, student: st }; store('demo_accounts', accs);
      return Promise.resolve({ token: 'demo.' + st.id, student: st });
    },
    setClass: function (grade, track) {
      function local() {
        store('cls_' + student.username, { grade: grade, track: track });
        var s = Object.assign({}, student, { grade: grade, track: track });
        if (DEMO) { var accs = load('demo_accounts', {}); if (accs[student.username]) { accs[student.username].student = s; store('demo_accounts', accs); } }
        return { student: s };
      }
      if (DEMO) return Promise.resolve(local());
      return post({ action: 'set_class', token: token, grade: grade, track: track }).catch(function (e) {
        if (/សំណើមិនត្រឹមត្រូវ/.test(e.message)) return local();
        throw e;
      });
    },
    me: function () {
      if (DEMO) return Promise.resolve({ student: student, history: history() });
      return post({ action: 'me', token: token });
    },
    submit: function (b) {
      if (!DEMO) return post(Object.assign({ action: 'submit' }, b));
      var e = demoFind(b.exerciseId), score = 0, max = 0, pending = 0;
      var results = e.qs.map(function (q) {
        var pts = q.points || 1, r = gradeOne(q, b.answers[q.n] || '');
        max += pts;
        if (r.correct === null) pending++; else if (r.correct) score += pts;
        return { n: q.n, correct: r.correct, points: r.correct === null ? null : (r.correct ? pts : 0), max: pts, answer: r.correct === null ? null : r.shown };
      });
      return new Promise(function (res) { setTimeout(function () { res({ score: score, max: max, pending: pending, results: results }); }, 400); });
    }
  };

  /* ---------- helpers ---------- */
  function render(html) { $app.innerHTML = html; window.scrollTo(0, 0); }
  function loading() { $app.innerHTML = '<div class="spinner" role="status"></div>'; }
  function failed(err, again) {
    render('<div class="card center"><p>' + esc(t('loadErr')) + '</p><p class="muted" style="font-size:13px">' + esc(err && err.message) +
      '</p><button class="btn" id="retry">' + esc(t('retry')) + '</button></div>');
    document.getElementById('retry').onclick = again;
  }
  function ask(msg, okOnly) {
    return new Promise(function (done) {
      var m = document.createElement('div');
      m.className = 'modal';
      m.innerHTML = '<div class="box" role="dialog" aria-modal="true"><p>' + esc(msg) + '</p><div class="row">' +
        (okOnly ? '' : '<button class="btn ghost" data-a="0">' + esc(t('cancel')) + '</button>') +
        '<button class="btn" data-a="1">' + esc(okOnly ? 'យល់ព្រម' : t('submit')) + '</button></div></div>';
      document.body.appendChild(m);
      m.onclick = function (e) {
        var a = e.target.getAttribute('data-a');
        if (a === null && e.target !== m) return;
        m.remove(); done(a === '1');
      };
      m.querySelector('[data-a="1"]').focus();
    });
  }
  function hk() { return 'history_' + (student && student.username ? student.username : ''); }
  function history() { return load(hk(), []); }
  function bestFor(id) {
    var b = null;
    history().forEach(function (h) { if (h.id === id && h.max && (b === null || h.score / h.max > b.score / b.max)) b = h; });
    return b;
  }

  function setBanner() {
    document.getElementById('banner').innerHTML = DEMO ? '<div class="banner">' + esc(t('demo')) + '</div>' : '';
    document.getElementById('teacherLink').textContent = t('teacher');
    document.documentElement.lang = lang;
  }

  /* ---------- views ---------- */
  var authTab = 'login';
  function viewWelcome() {
    var opts = '';
    opts = classOptions('');
    var loginForm = '<form class="card" id="loginF" autocomplete="on">' +
      '<label class="field"><span>' + esc(t('username')) + '</span><input type="text" id="lu" maxlength="30" autocomplete="username" autocapitalize="off" spellcheck="false"></label>' +
      '<label class="field"><span>' + esc(t('password')) + '</span><input type="password" id="lp" maxlength="64" autocomplete="current-password"></label>' +
      '<p class="err" id="werr"></p><button class="btn block" type="submit">' + esc(t('login')) + '</button>' +
      '<p class="muted center" style="font-size:14px;margin:12px 0 0">' + esc(t('forgot')) + '</p></form>';
    var signupForm = '<form class="card" id="signF" autocomplete="on">' +
      '<label class="field"><span>' + esc(t('name')) + '</span><input type="text" id="sn" maxlength="60" autocomplete="name"></label>' +
      '<label class="field"><span>' + esc(t('grade')) + '</span><select id="sg"><option value=""></option>' + opts + '</select></label>' +
      '<label class="field"><span>' + esc(t('cls')) + '</span><input type="text" id="sc" maxlength="30"></label>' +
      '<label class="field"><span>' + esc(t('username')) + '</span><input type="text" id="su" maxlength="30" autocomplete="username" autocapitalize="off" spellcheck="false"><small class="muted">' + esc(t('userHint')) + '</small></label>' +
      '<label class="field"><span>' + esc(t('password')) + '</span><input type="password" id="sp" maxlength="64" autocomplete="new-password"><small class="muted">' + esc(t('pwHint')) + '</small></label>' +
      '<label class="field"><span>' + esc(t('password2')) + '</span><input type="password" id="sp2" maxlength="64" autocomplete="new-password"></label>' +
      '<p class="err" id="werr"></p><button class="btn block" type="submit">' + esc(t('signup')) + '</button></form>';
    render('<div class="card hero">' + logoHtml('hero-logo') + '<h1>' + esc(t('welcome')) + '</h1><p class="sub">' + esc(t('welcomeSub')) + '</p></div>' + window.NGTS_KIDS.card() +
      '<div class="tabs"><button data-a="login" class="' + (authTab === 'login' ? 'on' : '') + '">' + esc(t('login')) + '</button><button data-a="signup" class="' + (authTab === 'signup' ? 'on' : '') + '">' + esc(t('signup')) + '</button></div>' +
      (authTab === 'login' ? loginForm : signupForm));
    [].forEach.call($app.querySelectorAll('[data-a]'), function (b) { b.onclick = function () { authTab = b.dataset.a; viewWelcome(); }; });
    function done(res) {
      student = fixStudent(res.student); token = res.token;
      store('student', student); store('token', token);
      filter.mine = true; store('filter', filter);
      location.hash = '#home'; route();
    }
    function fail(btn, err) { btn.disabled = false; document.getElementById('werr').textContent = err.message || t('loadErr'); }
    var lf = document.getElementById('loginF'), sf = document.getElementById('signF');
    if (lf) lf.onsubmit = function (e) {
      e.preventDefault();
      var u = document.getElementById('lu').value.trim(), pw = document.getElementById('lp').value, btn = lf.querySelector('button');
      if (!u || !pw) { document.getElementById('werr').textContent = t('needLogin'); return; }
      btn.disabled = true;
      api.login(u, pw).then(done).catch(function (err) { fail(btn, err); });
    };
    if (sf) sf.onsubmit = function (e) {
      e.preventDefault();
      var v = function (id) { return document.getElementById(id).value; }, btn = sf.querySelector('button');
      var pc = parseClass(v('sg'));
      var b = { school: BRAND.id, name: v('sn').trim(), grade: pc.grade, track: pc.track, className: v('sc').trim(), username: v('su').trim(), password: v('sp') };
      var err = !b.name || !b.grade ? t('needName') : !/^\S{3,30}$/.test(b.username) ? t('userHint') : b.password.length < 4 ? t('pwHint') : b.password !== v('sp2') ? t('pwMismatch') : '';
      if (err) { document.getElementById('werr').textContent = err; return; }
      btn.disabled = true;
      api.signup(b).then(function (res) {
        if (res.student && res.student.track === undefined) store('cls_' + (res.student.username || b.username.toLowerCase()), { grade: b.grade, track: b.track });
        return res;
      }).then(done).catch(function (er) { fail(btn, er); });
    };
  }

  function logout() {
    student = null; token = ''; store('student', null); store('token', '');
    authTab = 'login'; location.hash = '#home'; route();
  }

  function saveClass(grade, track) {
    loading();
    return api.setClass(grade, track).then(function (r) {
      student = fixStudent(r.student || student); store('student', student); viewHome();
    }).catch(function (e) { ask(e.message || t('loadErr'), true).then(viewHome); });
  }
  function chooseClass() {
    var m = document.createElement('div');
    m.className = 'modal';
    var cur = Number(student.grade) === 12 ? '12' + (student.track || 'sci') : String(student.grade);
    m.innerHTML = '<div class="box" role="dialog" aria-modal="true"><p><b>' + esc(t('pickClass')) + '</b></p>' +
      '<label class="field"><select id="cc">' + classOptions(cur) + '</select></label><div class="row">' +
      '<button class="btn ghost" data-a="0">' + esc(t('cancel')) + '</button><button class="btn" data-a="1">' + esc(t('save')) + '</button></div></div>';
    document.body.appendChild(m);
    m.onclick = function (e) {
      var a = e.target.getAttribute('data-a');
      if (a === null && e.target !== m) return;
      var pc = parseClass(document.getElementById('cc').value);
      m.remove();
      if (a === '1' && pc.grade) saveClass(pc.grade, pc.track);
    };
  }

  function viewHome() {
    if (!student) return viewWelcome();
    loading();
    var meP = api.me().then(function (m) {
      if (m.student) { student = fixStudent(m.student); store('student', student); }
      if (m.history) store(hk(), m.history);
    }).catch(function (e) { if (/គណនី/.test(e.message)) { logout(); throw e; } });
    Promise.all([api.list(), meP]).then(function (all2) { return all2[0]; }).then(function (d) {
      var all = d.exercises || [];
      var subjects = [];
      all.forEach(function (e) { if (forMe(e.grade, trackOf(e.id)) && subjects.indexOf(e.subject) < 0) subjects.push(e.subject); });
      (window.NGTS_CHAPTERS || []).forEach(function (c) { if (forMe(c.grade, c.track || '') && subjects.indexOf(c.subject) < 0) subjects.push(c.subject); });
      if (filter.subject !== 'all' && subjects.indexOf(filter.subject) < 0) filter.subject = 'all';
      var shown = all.filter(function (e) {
        return forMe(e.grade, trackOf(e.id)) && (filter.subject === 'all' || e.subject === filter.subject);
      }).sort(function (a, b) { return a.grade - b.grade; });

      var chips = '<button class="chip' + (filter.subject === 'all' ? ' on' : '') + '" data-s="all">' + esc(t('all')) + '</button>' +
        subjects.map(function (s) { return '<button class="chip' + (filter.subject === s ? ' on' : '') + '" data-s="' + esc(s) + '">' + esc(subjName(s)) + '</button>'; }).join('');
      var byId = {}; all.forEach(function (e) { byId[e.id] = e; });
      var inChapter = {};
      var chapters = (window.NGTS_CHAPTERS || []).filter(function (c) {
        return forMe(c.grade, c.track || '') && (filter.subject === 'all' || c.subject === filter.subject);
      });
      (window.NGTS_CHAPTERS || []).forEach(function (c) {
        c.lessons.forEach(function (l) { (l.practice || []).forEach(function (id) { inChapter[id] = 1; }); });
        (c.tests || []).forEach(function (id) { inChapter[id] = 1; });
      });
      function exRow(id, kind) {
        var e = byId[id]; if (!e) return '';
        var tt = title(e), b = bestFor(id);
        var badge = b ? '<span class="badge' + (b.pending ? '' : (b.score / b.max >= 0.8 ? ' good' : '')) + '">' + kmNum(b.score) + '/' + kmNum(b.max) + '</span>' : '';
        return '<a class="step" href="#ex-' + encodeURIComponent(id) + '"><span class="dot ' + kind + '">' + (kind === 'test' ? '★' : '✎') + '</span><span class="body"><div class="t">' + esc(tt[0]) + '</div>' +
          '<div class="meta">' + kmNum(e.count) + ' ' + esc(t('questions')) + (e.minutes ? ' · ' + kmNum(e.minutes) + ' ' + esc(t('min')) : '') + '</div></span>' + badge + '</a>';
      }
      // One chapter is open at a time by default: the last one used, or the first in the list.
      var openCh = load('openCh', ''), firstOpen = chapters.some(function (c) { return c.id === openCh; }) ? openCh : (chapters[0] || {}).id;
      var chapterHtml = chapters.map(function (c) {
        var tt = title(c);
        var ids = c.lessons.reduce(function (a, l) { return a.concat(l.practice || []); }, []).concat(c.tests || []).filter(function (id) { return byId[id]; });
        var done = ids.filter(bestFor).length;
        var rows = c.lessons.map(function (l) {
          var lt = title(l);
          return '<a class="step" href="#lesson-' + encodeURIComponent(l.id) + '"><span class="dot lesson">' + kmNum(l.n) + '</span><span class="body"><div class="t">' + esc(t('lesson')) + ' ' + kmNum(l.n) + ' · ' + esc(lt[0]) + '</div>' +
            '<div class="meta">' + esc(t('readLesson')) + '</div></span></a>' + (l.practice || []).map(function (id) { return exRow(id, 'prac'); }).join('');
        }).join('') + (c.tests || []).map(function (id) { return exRow(id, 'test'); }).join('');
        return '<details class="card chap" data-ch="' + esc(c.id) + '"' + (c.id === firstOpen ? ' open' : '') + '><summary class="chaphead"><span class="ico s-' + esc(c.subject) + '">' + (SUBJ[c.subject] || { icon: '✎' }).icon + '</span><div><div class="muted" style="font-size:13px">' +
          esc(subjName(c.subject)) + ' · ' + esc(classLabel(c.grade, c.track)) + '</div><h2>' + (c.label === false ? '' : esc(c.label || (t('chapter') + ' ' + kmNum(c.n))) + ' · ') + esc(tt[0]) + '</h2>' +
          (tt[1] ? '<div class="t2">' + esc(tt[1]) + '</div>' : '') +
          (ids.length ? '<div class="prog"><i><b style="width:' + Math.round(100 * done / ids.length) + '%"></b></i>' + kmNum(done) + '/' + kmNum(ids.length) + '</div>' : '') +
          '</div><svg class="chev" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></summary><div class="steps">' + rows + '</div></details>';
      }).join('');
      shown = shown.filter(function (e) { return !inChapter[e.id]; });
      var cards = shown.map(function (e) {
        var tt = title(e), b = bestFor(e.id), s = SUBJ[e.subject] || { icon: '✎' };
        var badge = b ? '<span class="badge' + (b.pending ? '' : (b.score / b.max >= 0.8 ? ' good' : '')) + '">' + kmNum(b.score) + '/' + kmNum(b.max) + '</span>' : '';
        return '<a class="ex" href="#ex-' + encodeURIComponent(e.id) + '"><span class="ico s-' + esc(e.subject) + '">' + s.icon + '</span>' +
          '<span class="body"><div class="t">' + esc(tt[0]) + '</div>' + (tt[1] ? '<div class="t2">' + esc(tt[1]) + '</div>' : '') +
          '<div class="meta">' + esc(subjName(e.subject)) + ' · ' + esc(t('gradeN')) + ' ' + kmNum(e.grade) + ' · ' + kmNum(e.count) + ' ' + esc(t('questions')) +
          (e.minutes ? ' · ' + kmNum(e.minutes) + ' ' + esc(t('min')) : '') + '</div></span>' + badge + '</a>';
      }).join('');

      var ch = T.km.cheers, cheer = ch[new Date().getDate() % ch.length];
      render('<div class="hello"><div><h1>' + esc(t('hello')) + ' ' + esc(student.name) + '</h1><div class="cheer">' + esc(cheer) + '</div><div class="who">' + esc(classLabel(student.grade, student.track)) +
        (student.className ? ' · ' + esc(student.className) : '') + ' · <button class="linkbtn" id="cls">' + esc(t('changeClass')) + '</button> · <button class="linkbtn" id="chg">' + esc(t('logout')) + '</button></div></div>' +
        '<a class="btn ghost" href="#results">' + esc(t('myResults')) + '</a></div>' +
        (Number(student.grade) === 12 && !student.track ? '<div class="card pick"><p>' + esc(t('pickTrack')) + '</p><div class="row"><button class="btn" data-tr="sci">' + esc(classLabel(12, 'sci')) + '</button><button class="btn" data-tr="soc">' + esc(classLabel(12, 'soc')) + '</button></div></div>' : '') +
        (Number(student.grade) <= 3 ? window.NGTS_KIDS.card() : '') + (Number(student.grade) <= 2 ? '' : window.NGTS_TOOLS.cards(Number(student.grade))) +
        (subjects.length > 1 ? '<div class="chips">' + chips + '</div>' : '') +
        chapterHtml + (cards ? (chapterHtml ? '<h2 style="margin-top:18px">' + esc(t('moreEx')) + '</h2>' : '') + '<div class="exlist">' + cards + '</div>' : (chapterHtml || Number(student.grade) <= 2 ? '' : '<div class="empty card">' + esc(t('noEx')) + '</div>')));

      document.getElementById('chg').onclick = logout;
      [].forEach.call($app.querySelectorAll('.chap'), function (d) { d.ontoggle = function () { if (d.open) store('openCh', d.dataset.ch); }; });
      [].forEach.call($app.querySelectorAll('[data-s]'), function (b) { b.onclick = function () { filter.subject = b.dataset.s; store('filter', filter); viewHome(); }; });
      [].forEach.call($app.querySelectorAll('[data-tr]'), function (b) { b.onclick = function () { saveClass(12, b.dataset.tr); }; });
      document.getElementById('cls').onclick = chooseClass;
    }).catch(function (e) { failed(e, viewHome); });
  }

  /* Practice sets (not tests or mock papers): the tool a student can open to see the graph or conic that the question asks to draw. '' when there is none. */
  function tryTool(id, ex, q) {
    if (ex.subject !== 'math' || /TEST$|-B\d+$/.test(id) || !/^(plot|draw|long)$/.test(q.type)) return '';
    if (/conic/i.test(String(q.options))) return 'conic:' + (/អេលីប/.test(q.question) ? 'ell' : /អ៊ីពែបូល/.test(q.question) ? 'hyp' : 'par');
    return /curve/i.test(String(q.options)) || /ក្រាប|គូសបន្ទាត់|គូសរង្វង់/.test(q.question) ? 'graph:' : '';
  }

  function viewExercise(id) {
    if (!student) return viewWelcome();
    loading();
    api.get(id).then(function (d) {
      var ex = d.exercise, qs = d.questions || [];
      setSubject(ex.subject);
      var draftKey = 'draft_' + id, answers = load(draftKey, {});
      var tt = title(ex);

      var body = qs.map(function (q, i) {
        var tx = split2(q.question), inner;
        if (q.type === 'choice') {
          inner = '<div class="opts">' + q.options.map(function (o, j) {
            return '<button type="button" class="opt' + (answers[q.n] === o ? ' on' : '') + '" data-n="' + q.n + '" data-v="' + esc(o) + '"><span class="l">' +
              String.fromCharCode(65 + j) + '</span><span>' + mx(o) + '</span></button>';
          }).join('') + '</div>';
        } else if (q.type === 'draw' || q.type === 'plot') {
          inner = NGTS_DRAW.editorHtml(q.n, q.type, q.options) + '<div class="hint">' + esc(t(/conic/i.test(String(q.options)) ? 'conicHint' : q.type === 'plot' && /curve/i.test(String(q.options)) ? 'curveHint' : q.type === 'plot' ? 'plotHint' : 'drawHint')) + '</div>';
        } else if (q.type === 'long') {
          inner = '<textarea data-n="' + q.n + '" placeholder="' + esc(t('writeAns')) + '">' + esc(answers[q.n] || '') + '</textarea><div class="hint">' + esc(t('longHint')) + '</div>';
        } else if (q.type === 'expr' || q.type === 'factor' || q.type === 'eq' || q.type === 'point' || q.type === 'rad') {
          var kl = q.type === 'eq' ? ['x', 'y', '=', '²', '√', '(', ')', '/', '−'] : q.type === 'point' ? ['(', ',', ')', '√', '/', '−'] : ['²', '³', '^', '√', '(', ')', '/', '−'];
          if (q.type === 'expr') kl = kl.concat(/\+ C\)/.test(q.question) ? ['+', 'C'] : [], /π/.test(q.question) ? ['π'] : [], /a \+ bi/.test(q.question) ? ['+', 'i'] : [], /y′|e\^\(/.test(q.question) ? ['e', 'x', '+', 'C'] : []);
          var hk = { factor: 'factorHint', eq: 'eqHint', point: 'pointHint', rad: 'radHint' }[q.type] || 'mathHint';
          inner = '<input type="text" class="math" data-n="' + q.n + '" id="in' + q.n + '" placeholder="' + esc(t('typeAns')) + '" value="' + esc(answers[q.n] || '') + '" autocomplete="off" autocapitalize="off" spellcheck="false">' +
            '<div class="keys">' + kl.map(function (k) { return '<button type="button" class="key" data-k="' + k + '" data-for="' + q.n + '">' + (KEYS[k] || k) + '</button>'; }).join('') + '</div>' +
            '<div class="pv" id="pv' + q.n + '" aria-live="polite" hidden></div><div class="hint">' + (hk === 'mathHint' ? esc(t(hk)) : mx(t(hk))) + '</div>';
        } else if (chem) { /* formulas and equations get + and →; number answers need no keys */
          var fk = /រូបមន្ត|សមីការ/.test(q.question);
          inner = '<input type="text" class="math" data-n="' + q.n + '" id="in' + q.n + '" placeholder="' + esc(t('typeAns')) + '" value="' + esc(answers[q.n] || '') + '" autocomplete="off" autocapitalize="off" spellcheck="false"' + (fk ? '' : ' inputmode="decimal"') + '>' +
            (/សមីការ/.test(q.question) ? '<div class="keys">' + ['+', '→', '(', ')'].map(function (k) { return '<button type="button" class="key" data-k="' + k + '" data-for="' + q.n + '">' + k + '</button>'; }).join('') + '</div>' : '') +
            '<div class="pv" id="pv' + q.n + '" aria-live="polite" hidden></div>' + (fk ? '<div class="hint">' + mx(t('chemHint')) + '</div>' : '');
        } else if (ex.subject === 'math') {
          inner = '<input type="text" class="math" data-n="' + q.n + '" id="in' + q.n + '" placeholder="' + esc(t('typeAns')) + '" value="' + esc(answers[q.n] || '') + '" autocomplete="off" autocapitalize="off" spellcheck="false">' +
            '<div class="keys">' + ['/', '−'].concat(Number(ex.grade) === 12 ? ['+', '∞'] : []).map(function (k) { return '<button type="button" class="key" data-k="' + k + '" data-for="' + q.n + '">' + (KEYS[k] || k) + '</button>'; }).join('') + '</div>' +
            '<div class="pv" id="pv' + q.n + '" aria-live="polite" hidden></div>';
        } else {
          inner = '<input type="text" data-n="' + q.n + '" placeholder="' + esc(t('typeAns')) + '" value="' + esc(answers[q.n] || '') + '" autocomplete="off" autocapitalize="off" spellcheck="false">';
        }
        var tool = tryTool(id, ex, q);
        if (tool) inner += '<details class="try" data-try="' + tool + '"><summary>' + (tool === 'graph:' ? 'សាកគូរក្រាប ដើម្បីមើលរាង' : 'សាកសង់កោនិក ដើម្បីមើលរាង') + '</summary><div class="lab"></div></details>';
        return '<div class="card q" id="q' + q.n + '"><div class="qnum"><span>' + esc(t('q')) + ' ' + kmNum(i + 1) + '/' + kmNum(qs.length) + '</span><span>' +
          kmNum(q.points) + ' ' + esc(q.points === 1 ? t('pt') : t('pts')) + '</span></div><p class="qtext">' + qhtml(q.question) + '</p>' +
          (tx[1] ? '<p class="qtext2">' + esc(tx[1]) + '</p>' : '') + inner + '</div>';
      }).join('');

      render('<div class="exhead"><a class="back" href="#home">‹ ' + esc(t('back')) + '</a><h1>' + esc(tt[0]) + '</h1>' +
        '<div class="sub" style="margin:0">' + esc(subjName(ex.subject)) + ' · ' + esc(t('gradeN')) + ' ' + kmNum(ex.grade) + (tt[1] ? ' · ' + esc(tt[1]) : '') + '</div>' +
        '<div class="progress"><i id="bar"></i></div></div>' + (chem ? CHEM.masses() : '') + body +
        '<div class="submitbar"><div class="in"><span class="count" id="cnt"></span><button class="btn" id="send">' + esc(t('submit')) + '</button></div></div>');

      /* Shows the typed answer as real math, so the student sees what the fraction bar and the root cover. */
      function preview(n) {
        var el = document.getElementById('pv' + n), q = qs.filter(function (x) { return String(x.n) === String(n); })[0];
        if (!el || !q) return;
        var v = String(answers[n] || '');
        if (ex.subject === 'math') v = String(NGTS_ANS.tidy(q, v, 'math'));
        var h = /[\/√^⁰¹²³⁴-⁹]|sqrt/.test(v) ? (q.type === 'short' ? mx(v) : mathShowTyped(q.type, v)) : '';
        if (chem && q.type === 'short') h = /[A-Za-z]\s*[\d()₀-₉]|[→=]|->/.test(v) || CHEM.badCase(v) ? mx(CHEM.typed(v)) + (CHEM.badCase(v) ? '<div class="hint">' + esc(t('caseHint')) + '</div>' : '') : '';
        if (h && /^(?:expr|factor|rad)$/.test(q.type) && NGTS_ANS.unsure(v)) h += '<div class="hint">' + mx(t('needBr')) + '</div>';
        el.innerHTML = h ? '<span class="muted">' + esc(t('preview')) + '</span> ' + h : '';
        el.hidden = !h;
      }
      function count() { return qs.filter(function (q) { return String(answers[q.n] || '').trim() !== ''; }).length; }
      function update() {
        var c = count();
        document.getElementById('bar').style.width = (qs.length ? c / qs.length * 100 : 0) + '%';
        document.getElementById('cnt').textContent = t('answered') + ' ' + kmNum(c) + '/' + kmNum(qs.length);
        store(draftKey, answers);
      }
      [].forEach.call($app.querySelectorAll('.opt'), function (b) {
        b.onclick = function () {
          var n = b.dataset.n;
          answers[n] = b.dataset.v;
          [].forEach.call($app.querySelectorAll('.opt[data-n="' + n + '"]'), function (o) { o.classList.toggle('on', o === b); });
          update();
        };
      });
      [].forEach.call($app.querySelectorAll('input[data-n], textarea[data-n]'), function (el) {
        el.oninput = function () { answers[el.dataset.n] = el.value; update(); preview(el.dataset.n); };
      });
      [].forEach.call($app.querySelectorAll('.key'), function (b) {
        b.onmousedown = function (e) { e.preventDefault(); };
        b.onclick = function () {
          var el = document.getElementById('in' + b.dataset.for), k = b.dataset.k === '−' ? '-' : b.dataset.k;
          var a = el.selectionStart == null ? el.value.length : el.selectionStart, z = el.selectionEnd == null ? a : el.selectionEnd;
          el.value = el.value.slice(0, a) + k + el.value.slice(z);
          el.focus(); try { el.setSelectionRange(a + k.length, a + k.length); } catch (e) {}
          answers[el.dataset.n] = el.value; update(); preview(el.dataset.n);
        };
      });
      qs.forEach(function (q) {
        if (q.type === 'draw' || q.type === 'plot') NGTS_DRAW.bind(q.n, answers[q.n] || '', q.options, function (v) { answers[q.n] = v; update(); });
      });
      [].forEach.call($app.querySelectorAll('[data-try]'), function (d) {
        d.ontoggle = function () { var box = d.lastChild; if (d.open && !box.firstChild) { box.dataset.lab = d.dataset.try; NGTS_LAB.bind(box, mx); } };
      });
      update();
      qs.forEach(function (q) { preview(q.n); });

      document.getElementById('send').onclick = function () {
        var missing = qs.length - count();
        var btn = this;
        ask(missing ? t('confirmEmpty', kmNum(missing)) : t('confirmSend')).then(function (yes) {
        if (!yes) return;
        btn.disabled = true; btn.textContent = t('sending');
        /* what the student means, in the form the marking reads: x^² is x², f′(x) = 2x is 2x, 3 cm is 3 */
        var sent = Object.assign({}, answers), kind = chem ? 'chemistry' : phys ? 'physics' : 'math';
        qs.forEach(function (q) { if (sent[q.n]) sent[q.n] = NGTS_ANS.tidy(q, sent[q.n], kind); });
        /* chemistry: one standard spelling, so H₂O and H2O are marked the same */
        if (chem) { qs.forEach(function (q) { if (q.type === 'short' && sent[q.n]) sent[q.n] = CHEM.send(sent[q.n], q.question); }); }
        if (phys) { qs.forEach(function (q) { if (q.type === 'short' && sent[q.n]) sent[q.n] = PHYS.send(sent[q.n], q.question); }); }
        api.submit({ token: token, school: BRAND.id, name: student.name, grade: student.grade, track: student.track || '', className: student.className || '', exerciseId: id, answers: sent })
          .then(function (res) {
            var h = history();
            h.unshift({ id: id, title_en: ex.title_en, title_km: ex.title_km, score: res.score, max: res.max, pending: res.pending, at: Date.now() });
            store(hk(), h.slice(0, 100));
            saveSent({ id: id, at: h[0].at, ex: { id: ex.id || id, subject: ex.subject, title_km: ex.title_km, title_en: ex.title_en }, answers: Object.assign({}, answers), res: res,
              qs: qs.map(function (q) { return { n: q.n, type: q.type, question: q.question, options: q.type === 'plot' || q.type === 'draw' ? q.options : [] }; }) });
            store(draftKey, {});
            viewResult(ex, qs, answers, res);
          })
          .catch(function (e) { btn.disabled = false; btn.textContent = t('submit'); ask(t('loadErr') + ' (' + e.message + ')', true); });
        });
      };
    }).catch(function (e) { failed(e, function () { viewExercise(id); }); });
  }

  function viewResult(ex, qs, answers, res, at) {
    var kind = chem ? 'chemistry' : phys ? 'physics' : 'math';
    var auto = res.max - res.results.filter(function (r) { return r.correct === null; }).reduce(function (s, r) { return s + r.max; }, 0);
    var pct = auto ? Math.round(res.score / auto * 100) : 0;
    var msg = pct >= 80 ? t('great') : pct >= 50 ? t('good') : t('tryMore');
    var byN = {}; res.results.forEach(function (r) { byN[r.n] = r; });
    var tt = title(ex);

    var rev = qs.map(function (q, i) {
      var r = byN[q.n] || {}, tx = split2(q.question), cls, tag;
      if (r.correct === null) { cls = 'wait'; tag = t('waiting'); }
      else if (r.correct) { cls = 'good'; tag = t('correct'); }
      else { cls = 'bad'; tag = t('wrong'); }
      var given = String(answers[q.n] || '').trim();
      var why = r.correct === false && r.answer ? NGTS_ANS.why(q, given, r.answer, kind) : '';
      return '<div class="card rev ' + cls + '"><div class="qnum"><span>' + kmNum(i + 1) + '.</span><span class="tag ' + cls + '">' + esc(tag) + '</span></div>' +
        '<p class="qtext" style="font-size:15px">' + qhtml(q.question) + '</p>' +
        (q.type === 'draw' || q.type === 'plot' ? '<p class="ans">' + esc(t('yourAns')) + ':' + (given ? '</p>' + NGTS_DRAW.picture(given, q.options) : ' <b>' + esc(t('none')) + '</b></p>') :
        '<p class="ans">' + esc(t('yourAns')) + ': <b>' + (given ? ansHtml(q, given) : esc(t('none'))) + '</b></p>') +
        (r.correct === false && r.answer ? '<p class="ans">' + esc(t('rightAns')) + ': <b>' + mx(r.answer) + '</b></p>' : '') +
        (why ? '<div class="why"><b>' + esc(t('whatWrong')) + '</b><p>' + why + '</p></div>' : '') + '</div>';
    }).join('');
    var bad = res.results.filter(function (r) { return r.correct === false; }).length;

    render((at ? '<a class="back" href="#results">‹ ' + esc(t('back')) + '</a>' : '') + '<div class="card score"><div class="ring" style="--p:' + pct + '"><div>' + kmNum(pct) + '%</div></div>' +
      '<div class="pts">' + kmNum(res.score) + ' / ' + kmNum(auto) + ' ' + esc(t('pts')) + '</div>' +
      '<div class="lgrow">' + esc(t('letter')) + ' ' + letterBadge(res.score, auto) + ' <span class="muted">' + esc(letterOf(res.score, auto)[2]) + '</span></div>' +
      '<div class="msg">' + esc(msg) + '</div>' +
      (res.pending ? '<div class="pending">' + esc(t('waitN', kmNum(res.pending))) + ' ' + esc(t('letterAfter')) + '</div>' : '') +
      '<p class="muted" style="margin:10px 0 0;font-size:14px">' + esc(tt[0]) + '</p>' + (at ? '<p class="muted" style="margin:2px 0 0;font-size:13px">' + esc(when(at)) + '</p>' : '') + '</div>' +
      (bad && bad < qs.length ? '<button type="button" class="btn ghost block" id="onlyBad">' + esc(t('wrongOnly')) + ' (' + kmNum(bad) + ')</button>' : '') + '<div id="revs">' + rev + '</div>' +
      '<div class="row"><a class="btn ghost" href="#ex-' + encodeURIComponent(ex.id) + '" id="again">' + esc(t('again')) + '</a><a class="btn" href="#home">' + esc(t('toList')) + '</a></div>');
    document.getElementById('again').onclick = function (e) { e.preventDefault(); if (at) location.hash = '#ex-' + encodeURIComponent(ex.id); else viewExercise(ex.id); };
    var ob = document.getElementById('onlyBad');
    if (ob) ob.onclick = function () { var on = document.getElementById('revs').classList.toggle('only'); ob.textContent = on ? t('showAll') : t('wrongOnly') + ' (' + kmNum(bad) + ')'; };
  }

  function when(at) { var d = new Date(at), l = lang === 'km' ? 'km-KH' : 'en-GB'; return d.toLocaleDateString(l) + ' ' + d.toLocaleTimeString(l, { hour: '2-digit', minute: '2-digit' }); }
  /* Work sent before: the student's own answers, the right ones and what was wrong. */
  function viewSent(at) {
    var x = student && load(sk(), []).filter(function (s) { return s.at === at; })[0];
    if (!x) return viewResults();
    setSubject(x.ex.subject);
    viewResult(x.ex, x.qs, x.answers, x.res, x.at);
  }

  function findLesson(id) {
    var found = null;
    (window.NGTS_CHAPTERS || []).forEach(function (c) { c.lessons.forEach(function (l) { if (l.id === id) found = { c: c, l: l }; }); });
    return found;
  }
  function two(s, cls) {
    var x = split2(s);
    return mx(x[0]) + (x[1] ? '<span class="l2' + (cls ? ' ' + cls : '') + '">' + esc(x[1]) + '</span>' : '');
  }
  function block(b, k) {
    if (b.p) return '<p class="lp">' + two(b.p) + '</p>';
    if (b.def) return '<div class="box def"><div class="bl">' + esc(t('def')) + '</div><p>' + two(b.def) + '</p></div>';
    if (b.rule) return '<div class="box rule"><div class="bl">' + esc(t('rule')) + '</div><p>' + two(b.rule) + '</p></div>';
    if (b.note) return '<div class="box note"><div class="bl">' + esc(t('note')) + '</div><p>' + two(b.note) + '</p></div>';
    if (b.phys) return PHYS.block(b.phys); /* the Grade 8 physics book, see lessons-phys8.js */
    if (b.html) return '<div class="bk">' + b.html + '</div>'; /* the school's own book content, see lessons-chem8.js */
    if (b.xh) return '<div class="box ex bk"><div class="bl">' + esc(b.xh) + '</div><div class="exq">' + b.q + '</div>' +
      '<button type="button" class="linkbtn sol" data-sol="' + k + '">' + esc(t('showSol')) + '</button><div class="solbox" id="sol' + k + '" hidden>' + b.s + '</div></div>';
    if (b.list) return '<ul class="klist">' + b.list.map(function (x, i) { return b.icons && b.icons[i] ? '<li class="ki"><span class="kemo">' + b.icons[i] + '</span><span>' + mx(x) + '</span></li>' : '<li>' + mx(x) + '</li>'; }).join('') + '</ul>';
    if (b.vt) return varTable(b.vt);
    if (b.tb) return dataTable(b.tb, b.wrap);
    if (b.pt) return CHEM.table(b.pt);
    if (b.balls) return CHEM.balls(b.balls);
    if (b.ph) return CHEM.ph();
    if (b.geo) return '<div class="fig">' + NGTS_DRAW.geo(b.geo) + '</div>';
    if (b.pic) return '<div class="pics">' + b.pic.map(function (n) { var p = window.NGTS_PICS[n]; return '<div style="width:' + Math.round(p[0] * 3.6) + 'px">' + p[1] + '</div>'; }).join('') + '</div>';
    if (b.lab) return '<div class="lab" data-lab="' + esc(b.lab) + '"></div>';
    if (b.fig) return '<div class="fig">' + NGTS_DRAW.picture(b.fig[1], b.fig[0]) + '</div>';
    if (b.formulas) return '<div class="box formula"><div class="bl">' + esc(t('formulas')) + '</div>' + b.formulas.map(function (f) { return '<div class="fx">' + mx(f) + '</div>'; }).join('') + '</div>';
    if (b.ex) return '<div class="box ex"><div class="bl">' + esc(b.ask ? t('q') : t('example')) + '</div><p class="exq">' + two(b.ex) + '</p>' +
      '<button type="button" class="linkbtn sol" data-sol="' + k + '">' + esc(t('showSol')) + '</button><div class="solbox" id="sol' + k + '" hidden>' +
      b.sol.map(function (line) { return '<div class="fx">' + two(line) + '</div>'; }).join('') + '</div></div>';
    return '';
  }
  function viewLesson(id) {
    var f = findLesson(id);
    if (!f) { location.hash = '#home'; return; }
    setSubject(f.c.subject);
    var c = f.c, l = f.l, ct = title(c), lt = title(l), k = 0;
    var body = l.sections.map(function (sec) {
      return '<section class="card lesson' + (sec.important ? ' imp' : '') + '"><h2>' + (sec.important ? '<span class="impb">' + esc(t('important')) + '</span>' : '') + two(sec.h) + '</h2>' + sec.blocks.map(function (b) { return block(b, k++); }).join('') + '</section>';
    }).join('');
    render('<a class="back" href="#home">‹ ' + esc(t('back')) + '</a><div class="lessonhead"><div class="muted" style="font-size:13px">' + (c.label === false ? esc(classLabel(c.grade, c.track)) : esc(c.label || (t('chapter') + ' ' + kmNum(c.n)))) + ' · ' + esc(ct[0]) + '</div>' +
      '<h1>' + esc(l.label || (t('lesson') + ' ' + kmNum(l.n))) + ' · ' + esc(lt[0]) + '</h1>' + (lt[1] ? '<div class="t2">' + esc(lt[1]) + '</div>' : '') + '</div>' + (l.cover || '') + /* the picture of the title, see scene.js */
      '<div class="card"><h2>' + esc(t('goals')) + '</h2><ol class="goals">' + l.goals.map(function (g) { return '<li>' + two(g) + '</li>'; }).join('') + '</ol></div>' +
      body + '<div class="card center"><h2>' + esc(t('nowPractice')) + '</h2><div class="exlist" id="prac"><div class="spinner"></div></div></div>');
    [].forEach.call($app.querySelectorAll('[data-lab]'), function (el) { NGTS_LAB.bind(el, mx); });
    [].forEach.call($app.querySelectorAll('[data-sol]'), function (b) {
      b.onclick = function () {
        var box = document.getElementById('sol' + b.dataset.sol);
        box.hidden = !box.hidden; b.textContent = box.hidden ? t('showSol') : t('hideSol');
      };
    });
    api.list().then(function (d) {
      var byId = {}; (d.exercises || []).forEach(function (e) { byId[e.id] = e; });
      var el = document.getElementById('prac'); if (!el) return;
      el.innerHTML = (l.practice || []).filter(function (pid) { return byId[pid]; }).map(function (pid) {
        var e = byId[pid], tt = title(e);
        return '<a class="btn block" href="#ex-' + encodeURIComponent(pid) + '">' + esc(tt[0]) + '</a>';
      }).join('') || '<p class="muted">' + esc(t('noEx')) + '</p>';
    }).catch(function () {});
  }

  function viewResults() {
    var h = history(), saved = false;
    var items = h.map(function (r) {
      var mine = findSent(r.id, r.at); if (mine) saved = true;
      return '<a class="item" style="text-decoration:none;color:inherit" href="' + (mine ? '#my-' + mine.at : '#ex-' + encodeURIComponent(r.id)) + '"><div><div class="t">' + esc(lang === 'km' ? (r.title_km || r.title_en) : (r.title_en || r.title_km)) + '</div>' +
        '<div class="m">' + esc(when(r.at)) +
        (r.pending ? ' · ' + esc(t('waiting')) : '') + '</div>' + (mine ? '<div class="see">' + esc(t('seeMine')) + ' ›</div>' : '') + '</div><span class="badge">' + kmNum(r.score) + '/' + kmNum(r.max) + '</span>' + (r.pending ? '' : letterBadge(r.score, r.max)) + '</a>';
    }).join('');
    render('<a class="back" href="#home">‹ ' + esc(t('back')) + '</a><h1>' + esc(t('myResults')) + '</h1>' +
      (saved ? '<p class="muted">' + esc(t('savedHint')) + '</p>' : '') + (items ? '<div class="list">' + items + '</div>' : '<div class="card empty">' + esc(t('noResults')) + '</div>'));
  }

  /* ---------- teacher ---------- */
  var tcode = sessionStorage.getItem(BRAND.key + 'tcode') || '';
  var tTab = 'grade';

  /* Per student: average, exercises done, letter, and how the latest scores compare with the first ones. */
  function progressHtml(d) {
    var by = {};
    (d.recent || []).slice().reverse().forEach(function (r) {
      if (r.status !== 'Graded' || !r.max) return;
      var k = r.student_id || ('n:' + r.name + '|' + r.grade);
      var s = by[k] || (by[k] = { name: r.name, grade: r.grade, track: r.track, className: r.className, list: [], ex: {} });
      var p = r.score / r.max * 100;
      s.list.push({ p: p, at: r.time, ex: r.exercise, score: r.score, max: r.max });
      var e = s.ex[r.exercise_id] || (s.ex[r.exercise_id] = { title: r.exercise, best: 0, n: 0, last: 0, score: 0, max: r.max });
      e.n++; e.last = p; e.lastId = r.id; if (p >= e.best) { e.best = p; e.score = r.score; e.bestId = r.id; }
    });
    var info = {}; (d.students || []).forEach(function (st) { info[st.id] = st; });
    var rows = Object.keys(by).map(function (k) {
      var s = by[k], st = info[k]; if (st) { s.name = st.name; s.grade = st.grade; s.track = st.track; s.className = st.className; }
      var ids = Object.keys(s.ex), avg = ids.reduce(function (a, id) { return a + s.ex[id].best; }, 0) / ids.length;
      var L = s.list, h = Math.max(1, Math.floor(L.length / 2));
      var first = L.slice(0, Math.min(3, h)), last = L.slice(-Math.min(3, h));
      var mean = function (a) { return a.reduce(function (x, y) { return x + y.p; }, 0) / a.length; };
      var diff = L.length >= 2 ? mean(last) - mean(first) : 0;
      return { s: s, ids: ids, avg: avg, diff: diff, n: L.length };
    }).sort(function (a, b) { return a.s.grade - b.s.grade || String(a.s.name).localeCompare(String(b.s.name)); });
    if (!rows.length) return '<div class="card empty">' + esc(t('noProgress')) + '</div>';
    return rows.map(function (r, i) {
      var s = r.s, trend = r.n < 2 ? '' : r.diff > 5 ? '<span class="tr up">▲ ' + esc(t('up')) + '</span>' : r.diff < -5 ? '<span class="tr down">▼ ' + esc(t('down')) + '</span>' : '<span class="tr">● ' + esc(t('same')) + '</span>';
      var spark = s.list.slice(-12).map(function (x) { return '<i style="height:' + Math.max(4, Math.round(x.p * 0.32)) + 'px" class="' + (x.p >= 50 ? 'ok' : 'no') + '"></i>'; }).join('');
      var det = r.ids.map(function (id) { var e = s.ex[id]; return '<div class="item"><div><div class="t">' + esc(e.title) + '</div><div class="m">' + kmNum(e.n) + ' ' + esc(t('attempts')) + ' · ' + esc(t('best')) + ' ' + kmNum(Math.round(e.best)) + '%</div></div><div class="row" style="gap:8px;align-items:center">' + letterBadge(e.best, 100) + (e.lastId ? '<button class="btn ghost sm" data-view="' + esc(e.lastId) + '">' + esc(t('viewAns')) + '</button>' : '') + '</div></div>'; }).join('');
      return '<div class="card prog"><div class="qnum"><span><b>' + esc(s.name) + '</b> · ' + esc(classLabel(s.grade, s.track)) + (s.className ? ' · ' + esc(s.className) : '') + '</span>' + letterBadge(r.avg, 100) + '</div>' +
        '<div class="pstats"><span>' + esc(t('avg')) + ' <b>' + kmNum(Math.round(r.avg)) + '%</b></span><span>' + esc(t('doneEx')) + ' <b>' + kmNum(r.ids.length) + '</b></span>' + trend + '</div>' +
        '<div class="spark">' + spark + '</div>' +
        '<button class="linkbtn" data-pg="' + i + '">' + esc(t('details')) + '</button><div class="list" id="pg' + i + '" hidden>' + det + '</div></div>';
    }).join('');
  }

  /* One student's exercise: each question, the student's answer, the correct answer and right or wrong. */
  function viewAnswers(id) {
    var back = '<a class="back" href="#teacher" id="tback">‹ ' + esc(t('back')) + '</a>';
    loading();
    post({ action: 'teacher_sub', code: tcode, submission_id: id }).then(function (d) {
      setSubject(d.sub.exercise);
      var s = d.sub, auto = 0, got = 0, wait = 0;
      var cards = (d.answers || []).map(function (a, i) {
        var cls, tag;
        if (a.points === null) { cls = 'wait'; tag = t('waiting'); wait++; }
        else { auto += a.max; got += a.points; if (a.points >= a.max) { cls = 'good'; tag = t('correct'); } else { cls = 'bad'; tag = t('wrong'); } }
        var pic = a.type === 'draw' || a.type === 'plot', given = String(a.answer || '').trim();
        var right = a.type === 'draw' ? '' : a.type === 'long' ? (a.correct ? '<p class="ans muted">' + esc(t('guide')) + ': ' + esc(a.correct) + '</p>' : '')
          : (a.correct ? '<p class="ans">' + esc(t('rightAns')) + ': <b>' + mx(a.correct) + '</b></p>' : '');
        if (pic) right = '';
        return '<div class="card rev ' + cls + '"><div class="qnum"><span>' + kmNum(i + 1) + '.</span><span><span class="muted">' + (a.points === null ? '…' : kmNum(a.points)) + ' / ' + kmNum(a.max) + '</span> <span class="tag ' + cls + '">' + esc(tag) + '</span></span></div>' +
          '<p class="qtext" style="font-size:15px">' + qhtml(a.question) + '</p>' +
          (pic ? '<p class="ans">' + esc(t('stuAns')) + ':' + (given ? '</p>' + NGTS_DRAW.picture(given, a.options) : ' <b>' + esc(t('none')) + '</b></p>')
               : '<p class="ans">' + esc(t('stuAns')) + ': <b>' + (given ? ansHtml(a, given) : esc(t('none'))) + '</b></p>') + right + '</div>';
      }).join('');
      var when = new Date(s.time).toLocaleString('km-KH', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
      render(back + '<div class="card"><div class="qnum"><span><b>' + esc(s.name) + '</b> · ' + esc(classLabel(s.grade, s.track)) + (s.className ? ' · ' + esc(s.className) : '') + '</span>' +
        (wait ? '' : letterBadge(got, auto)) + '</div><h1 style="font-size:19px;margin:6px 0">' + esc(s.exercise) + '</h1>' +
        '<p class="muted" style="margin:0">' + esc(when) + ' · ' + esc(t('points')) + ' ' + kmNum(got) + ' / ' + kmNum(auto) + (wait ? ' · ' + esc(t('waitT', kmNum(wait))) : '') + '</p></div>' + cards + back);
      [].forEach.call($app.querySelectorAll('#tback, a.back'), function (a) { a.onclick = function (e) { e.preventDefault(); viewTeacher(); }; });
    }).catch(function (e) {
      var msg = /សំណើមិនត្រឹមត្រូវ|unknown|invalid/i.test(e.message) ? t('needUpdate') : e.message;
      render(back + '<div class="card"><p>' + esc(msg) + '</p></div>');
      $app.querySelector('a.back').onclick = function (ev) { ev.preventDefault(); viewTeacher(); };
    });
  }

  function viewTeacher() {
    if (DEMO) return render('<a class="back" href="#home">‹ ' + esc(t('back')) + '</a><div class="card"><h1>' + esc(t('teacher')) + '</h1><p>' + esc(t('teacherDemo')) + '</p></div>');
    if (!tcode) {
      render('<a class="back" href="#home">‹ ' + esc(t('back')) + '</a><form class="card" id="tl"><h1>' + esc(t('teacher')) + '</h1>' +
        '<label class="field"><span>' + esc(t('code')) + '</span><input type="password" id="tc" inputmode="numeric" autocomplete="off"></label>' +
        '<p class="err" id="terr"></p><button class="btn block">' + esc(t('login')) + '</button></form>');
      document.getElementById('tl').onsubmit = function (e) {
        e.preventDefault();
        var c = document.getElementById('tc').value.trim();
        post({ action: 'teacher_login', code: c }).then(function () {
          tcode = c; sessionStorage.setItem(BRAND.key + 'tcode', c); viewTeacher();
        }).catch(function (err) { document.getElementById('terr').textContent = err.message; });
      };
      return;
    }
    loading();
    post({ action: 'teacher_data', code: tcode }).then(function (d) {
      /* Each link's teacher page shows only its own school. Rows saved before schools existed belong to NGTS. */
      var mine = function (r) { return (String(r.school || '') || 'ngts') === BRAND.id; };
      d.pending = (d.pending || []).filter(mine); d.recent = (d.recent || []).filter(mine); d.students = (d.students || []).filter(mine);
      var tabs = '<div class="tabs"><button data-t="grade" class="' + (tTab === 'grade' ? 'on' : '') + '">' + esc(t('toGrade')) + ' (' + d.pending.length + ')</button>' +
        '<button data-t="prog" class="' + (tTab === 'prog' ? 'on' : '') + '">' + esc(t('progress')) + '</button>' +
        '<button data-t="all" class="' + (tTab === 'all' ? 'on' : '') + '">' + esc(t('allRes')) + '</button>' +
        '<button data-t="stu" class="' + (tTab === 'stu' ? 'on' : '') + '">' + esc(t('students')) + ' (' + (d.students || []).length + ')</button></div>';
      var body;
      if (tTab === 'grade') {
        body = d.pending.length ? d.pending.map(function (p, i) {
          setSubject(p.exercise);
          return '<div class="card"><div class="qnum"><span>' + esc(p.name) + ' · ' + esc(classLabel(p.grade, p.track)) + (p.className ? ' · ' + esc(p.className) : '') + '</span><span>' + esc(p.exercise) + '</span></div>' +
            '<p class="qtext" style="font-size:15px">' + qhtml(p.question) + '</p>' + (p.type === 'draw' && p.answer ? NGTS_DRAW.picture(p.answer, p.grid) : '<div class="answerbox">' + esc(p.answer || t('none')) + '</div>') +
            (p.guide ? '<p class="ans muted">' + esc(t('guide')) + ': ' + esc(p.guide) + '</p>' : '') +
            '<div class="gradebox"><input type="text" inputmode="decimal" id="g' + i + '" placeholder="0–' + p.max + '"><span class="muted">/ ' + p.max + '</span>' +
            '<button class="btn" data-g="' + i + '">' + esc(t('save')) + '</button></div>' +
            '<button class="linkbtn" data-view="' + esc(p.submission_id) + '">' + esc(t('viewAns')) + '</button></div>';
        }).join('') : '<div class="card empty">' + esc(t('nothingToGrade')) + '</div>';
      } else if (tTab === 'stu') {
        body = '<div class="list">' + (d.students || []).map(function (st, i) {
          return '<div class="item"><div><div class="t">' + esc(st.name) + '</div><div class="m">' + esc(st.username) + ' · ' + esc(classLabel(st.grade, st.track)) + (st.className ? ' · ' + esc(st.className) : '') + '</div></div>' +
            '<button class="btn ghost" data-reset="' + i + '">' + esc(t('resetPw')) + '</button></div>';
        }).join('') + '</div>';
      } else if (tTab === 'prog') {
        body = progressHtml(d);
      } else {
        body = '<div class="row" style="margin-bottom:12px"><button class="btn ghost" id="csv">' + esc(t('csv')) + '</button></div>' +
          '<div class="card tbl-wrap" style="padding:0"><table><thead><tr><th>' + esc(t('when')) + '</th><th>' + esc(t('student')) + '</th><th>' + esc(t('gradeN')) + '</th><th>' +
          esc(t('exercise')) + '</th><th>' + esc(t('score')) + '</th><th>' + esc(t('letter')) + '</th><th>' + esc(t('status')) + '</th><th></th></tr></thead><tbody>' +
          d.recent.map(function (r) {
            return '<tr><td>' + esc(new Date(r.time).toLocaleString('km-KH', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })) + '</td><td>' + esc(r.name) + '</td><td>' +
              esc(classLabel(r.grade, r.track)) + (r.className ? ' ' + esc(r.className) : '') + '</td><td>' + esc(r.exercise) + '</td><td>' + esc(r.score) + '/' + esc(r.max) + '</td><td>' + (r.status === 'Graded' ? letterBadge(r.score, r.max) : '…') + '</td><td>' + esc(r.status === 'Graded' ? 'រួចរាល់' : r.status === 'Needs teacher' ? t('waiting') : r.status) + '</td><td>' + (r.id ? '<button class="btn ghost sm" data-view="' + esc(r.id) + '">' + esc(t('viewAns')) + '</button>' : '') + '</td></tr>';
          }).join('') + '</tbody></table></div>';
      }
      render('<div class="hello"><h1>' + esc(t('teacher')) + '</h1><button class="linkbtn" id="tout">' + esc(t('logout')) + '</button></div>' + tabs + body);
      document.getElementById('tout').onclick = function () { tcode = ''; sessionStorage.removeItem(BRAND.key + 'tcode'); viewTeacher(); };
      [].forEach.call($app.querySelectorAll('[data-t]'), function (b) { b.onclick = function () { tTab = b.dataset.t; viewTeacher(); }; });
      [].forEach.call($app.querySelectorAll('[data-pg]'), function (b) {
        b.onclick = function () { var el = document.getElementById('pg' + b.dataset.pg); el.hidden = !el.hidden; b.textContent = el.hidden ? t('details') : t('hide'); };
      });
      [].forEach.call($app.querySelectorAll('[data-view]'), function (b) { b.onclick = function () { viewAnswers(b.dataset.view); }; });
      [].forEach.call($app.querySelectorAll('[data-g]'), function (b) {
        b.onclick = function () {
          var p = d.pending[b.dataset.g], v = document.getElementById('g' + b.dataset.g).value.trim();
          if (v === '' || isNaN(Number(v))) return;
          b.disabled = true;
          post({ action: 'teacher_grade', code: tcode, submission_id: p.submission_id, n: p.n, points: Number(v) })
            .then(function () { b.textContent = t('saved'); })
            .catch(function (err) { b.disabled = false; ask(err.message, true); });
        };
      });
      [].forEach.call($app.querySelectorAll('[data-reset]'), function (b) {
        b.onclick = function () {
          var st = d.students[b.dataset.reset];
          ask(t('resetPw') + ': ' + st.name + ' (' + st.username + ')?').then(function (yes) {
            if (!yes) return;
            post({ action: 'teacher_reset', code: tcode, username: st.username }).then(function (r) {
              ask(t('newPw') + ' ' + r.name + ': ' + r.password, true);
            }).catch(function (err) { ask(err.message, true); });
          });
        };
      });
      var csvBtn = document.getElementById('csv');
      if (csvBtn) csvBtn.onclick = function () {
        var rows = [['time', 'name', 'grade', 'track', 'class', 'exercise', 'score', 'max', 'letter', 'status']].concat(d.recent.map(function (r) {
          return [r.time, r.name, r.grade, r.track || '', r.className, r.exercise, r.score, r.max, r.status === 'Graded' ? letterOf(r.score, r.max)[1] : '', r.status];
        }));
        var csv = '\ufeff' + rows.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
        var a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
        a.download = BRAND.id + '-results.csv'; a.click();
      };
    }).catch(function (e) {
      if (/កូដ|code/i.test(e.message)) { tcode = ''; sessionStorage.removeItem(BRAND.key + 'tcode'); }
      failed(e, viewTeacher);
    });
  }

  /* ---------- study tools (tools.js, quick.js) ---------- */
  var toolResize = null;
  window.addEventListener('resize', function () { if (toolResize && toolResize.el.parentNode === $app) toolResize.run(); });
  function viewTool(name) {
    render('<div class="toolpage"></div>');
    var el = $app.firstChild, me = student && student.username ? '_' + student.username : '';
    var ok = window.NGTS_TOOLS.view(name, {
      el: el, t: t, mx: name === 'chem' ? function (s) { return window.mathShow(s, true); } : mx, km: kmNum, grade: student && student.grade,
      load: function (k, d) { return load('tool_' + k + me, d); }, store: function (k, v) { store('tool_' + k + me, v); },
      onResize: function (f) { toolResize = { el: el, run: f }; }
    });
    if (!ok) { location.hash = '#home'; }
  }

  /* ---------- router ---------- */
  function route() {
    setBanner(); chem = phys = false; window.NGTS_KIDS.stop();
    var h = location.hash.replace(/^#\/?/, '');
    var m = h.match(/^ex[-\/](.+)$/);
    if (m) return viewExercise(decodeURIComponent(m[1]));
    var lm = h.match(/^lesson-(.+)$/);
    if (lm) return viewLesson(decodeURIComponent(lm[1]));
    var kg = h.match(/^kids(?:-(\w+))?$/);
    if (kg) { render('<div></div>'); return window.NGTS_KIDS.open(kg[1], $app.firstChild); }
    var tm = h.match(/^tool-(\w+)$/);
    if (tm) return viewTool(tm[1]);
    var sm = h.match(/^my-(\d+)$/);
    if (sm) return viewSent(Number(sm[1]));
    if (h === 'results') return viewResults();
    if (h === 'teacher') return viewTeacher();
    viewHome();
  }
  document.getElementById('langBtn').hidden = true;
  window.addEventListener('hashchange', route);
  route();
})();
