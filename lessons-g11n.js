/* Grade 11 English: three units (tenses review, conditionals and the passive, reported speech and writing), written in our own words from the national syllabus, explained in Khmer.
 * Lessons only; questions and answer keys are kept in the Google Sheet. The marks are explained in story.js. */
(function () {
  'use strict';
  function C(n, title, text) { window.NGTS_STORY({ id: 'N11-C' + n, subject: 'english', grade: 11, n: n, title: title, pics: {}, text: text, tests: ['N11-C' + n + '-TEST'] }); }

  C(1, 'Unit 1 · កាលនៃកិរិយាសព្ទ', `
@ Present perfect និង Past simple
^ class ⏰ 📅 ✅ 🧑‍🎓
> ប្រើ present perfect សម្រាប់បទពិសោធ និងសកម្មភាពដែលនៅជាប់ពាក់ព័ន្ធបច្ចុប្បន្ន
> បែងចែក present perfect និង past simple
#* ១. Present perfect
= have / has + past participle
| ប្រើពេល | ឧទាហរណ៍ |
| បទពិសោធ | I have visited Angkor Wat. |
| ចាប់ផ្តើមពីមុន នៅបន្ត | She has lived here since 2020. |
| ទើបតែធ្វើរួច | They have just finished. |
- ⏳ since + ចំណុចពេល ៖ since 2020, since Monday
- ⏳ for + រយៈពេល ៖ for three years, for a week
#* ២. Past simple
: ប្រើសម្រាប់សកម្មភាពចប់ហើយ នៅពេលច្បាស់លាស់ក្នុងអតីតកាល ៖ yesterday, last year, in 2019, ago ។
~ vs ≠ | ✅ I have seen that film. (មិនប្រាប់ពេល) | 📅 I saw that film last week. (ពេលច្បាស់)
w experience|បទពិសោធ
w recently|ថ្មីៗនេះ

@ Past continuous និង Past perfect
^ class 🌧️ 🚌 ⏪ 📖
> ប្រើ past continuous សម្រាប់សកម្មភាពកំពុងកើតឡើងក្នុងអតីតកាល
> ប្រើ past perfect សម្រាប់សកម្មភាពមុនសកម្មភាពមួយទៀតក្នុងអតីតកាល
#* ១. Past continuous
= was / were + verb-ing
- 🌧️ I was walking home when it started to rain.
- ⏸️ សកម្មភាពវែង (was walking) ត្រូវសកម្មភាពខ្លី (started) កាត់
#* ២. Past perfect
= had + past participle
- ⏪ When I arrived, the bus had already left.
~ flow 🚌 bus left (មុន ៖ had left) > 🏃 I arrived (ក្រោយ ៖ arrived)
#* ៣. Past participle មិនទៀងទាត់
| verb | past | past participle |
| go | went | gone |
| see | saw | seen |
| write | wrote | written |
| eat | ate | eaten |
| take | took | taken |
w already|រួចហើយ
w arrive|មកដល់
`);

  C(2, 'Unit 2 · ប្រយោគលក្ខខណ្ឌ និងកម្មវាច្យ', `
@ Conditionals ប្រភេទ 1 និង 2
^ class 🤔 🌦️ 💰 🔀
> ប្រើ first conditional សម្រាប់អនាគតដែលអាចកើតមាន
> ប្រើ second conditional សម្រាប់ស្ថានភាពស្រមើស្រមៃ
#* ១. First conditional
= If + present simple, will + verb
- 🌧️ If it rains, we will stay at home.
#* ២. Second conditional
= If + past simple, would + verb
- 💰 If I had a lot of money, I would build a school.
- 🙋 If I were you, I would study harder. (ប្រើ were ជាមួយគ្រប់ប្រធាន)
~ vs ≠ | 🌦️ ប្រភេទ 1 ៖ អាចកើតមានមែន | 💭 ប្រភេទ 2 ៖ ស្រមើស្រមៃ ឬមិនទំនង
#* ៣. unless
: unless = if ... not ៖ Unless you hurry, you will be late. = If you do not hurry, you will be late.
w unless|លុះត្រាតែ ... ទើប
w imagine|ស្រមើស្រមៃ

@ កម្មវាច្យ (The passive voice)
^ lab 🏗️ 📦 🔁 🛕
> ប្តូរប្រយោគកត្តុវាច្យ ទៅកម្មវាច្យ
#* ១. របៀបបង្កើត
= be + past participle (+ by ...)
| កាល | កត្តុវាច្យ | កម្មវាច្យ |
| present simple | People speak Khmer. | Khmer is spoken. |
| past simple | Suryavarman II built Angkor Wat. | Angkor Wat was built by Suryavarman II. |
| present perfect | They have cleaned the room. | The room has been cleaned. |
#* ២. ពេលណាប្រើ
- 🔍 ពេលអ្នកធ្វើមិនសំខាន់ ឬមិនដឹងថាជានរណា ៖ My bike was stolen.
- 🏭 ក្នុងការពន្យល់ដំណើរការ ៖ The rice is harvested in December.
w harvest|ច្រូតកាត់
w steal / stolen|លួច
`);

  C(3, 'Unit 3 · ពាក្យនិយាយដោយប្រយោល និងការសរសេរ', `
@ Reported speech
^ class 🗣️ 💬 ↩️ 👂
> ប្តូរពាក្យនិយាយផ្ទាល់ទៅប្រយោល
#* ១. ការប្តូរកាល
| ផ្ទាល់ | ប្រយោល |
| present simple ៖ "I am tired." | past simple ៖ She said (that) she was tired. |
| present continuous ៖ "I am reading." | past continuous ៖ He said he was reading. |
| will ៖ "I will come." | would ៖ He said he would come. |
| can ៖ "I can swim." | could ៖ She said she could swim. |
#* ២. ការប្តូរពាក្យពេល និងសព្វនាម
- 📅 today → that day ៖ tomorrow → the next day ៖ here → there
- 👤 I → he / she ៖ my → his / her
#* ៣. សំណួរ
- ❓ "Where do you live?" → He asked me where I lived.
- ❓ "Are you hungry?" → She asked if I was hungry.
w report|រាយការណ៍ ប្រាប់បន្ត
w ask|សួរ

@ ការសរសេរអ៊ីមែល និងកថាខណ្ឌ
^ room 📧 ✍️ 📝 ✅
> សរសេរអ៊ីមែលផ្លូវការខ្លី
> សរសេរកថាខណ្ឌមានប្រយោគប្រធាន
#* ១. អ៊ីមែលផ្លូវការ
o Subject (ប្រធានបទ)|Dear Mr / Ms ...|ហេតុផលនៃការសរសេរ|ព័ត៌មានលម្អិត|Yours sincerely + ឈ្មោះ
- ✉️ ប្រយោគចាប់ផ្តើម ៖ I am writing to ask about ...
- ✉️ ប្រយោគបញ្ចប់ ៖ I look forward to hearing from you.
#* ២. កថាខណ្ឌ
- 1️⃣ Topic sentence ៖ គំនិតសំខាន់
- 2️⃣ Supporting sentences ៖ ហេតុផល និងឧទាហរណ៍
- 3️⃣ Concluding sentence ៖ សង្ខេប
#* ៣. ពាក្យភ្ជាប់
| ន័យ | ពាក្យ |
| ថែម | also, in addition, moreover |
| ផ្ទុយ | but, however |
| ផល | so, therefore |
| ហេតុ | because, because of |
w sincerely|ដោយស្មោះ
w moreover|ម្យ៉ាងទៀត
`);
})();
