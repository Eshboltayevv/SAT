import { maker, type Item } from './types';
const D = maker('DIAGNOSTIC'), L = maker('LESSON'), R = maker('REVIEW'), X = maker('EXAM');
const T = 'R.EXP.TRANS', B = 'R.SEC.BOUND';
const TQ = 'Which choice completes the text with the most logical transition?';
const CQ = 'Which choice completes the text so that it conforms to the conventions of Standard English?';

export const RW: Item[] = [
  // ---------- Diagnostika (10) ----------
  D('DR01', 'R.FND.SENT', 1, 'core', {
    passage: 'The old bridge near the northern villages carries hundreds of trucks every day.', stem: 'What is the main verb of the sentence?',
    choices: [['bridge', 'Bu ot va gapning egasi.'], ['near', "Bu predlog: joyni ko‘rsatadi."], ['carries', ''], ['trucks', "Bu ot, ish-harakat obyekti."]], a: 'C',
    en: 'The bridge (subject) carries (verb) trucks (object).', uz: "Ega — bridge. U nima qiladi? carries (tashiydi). Shuning uchun kesim carries.", hints: ['"The bridge" nima qiladi?', "near the northern villages qismini vaqtincha o‘chirib o‘qing."] }),
  D('DR02', 'R.CRA.WORDS', 2, 'core', {
    passage: "At first the committee was skeptical of the engineer’s design. After seeing three successful trials, however, its members ______ the plan and agreed to fund it.", stem: 'Which choice completes the text with the most logical and precise word or phrase?',
    choices: [['endorsed', ''], ['overlooked', "E’tibordan chetda qoldirishdi degani; mablag' ajratishga mos emas."], ['imitated', 'Taqlid qilishdi degani; reja haqida gapga mos emas.'], ['postponed', 'Kechiktirishdi degani; "agreed to fund it" ga zid.']], a: 'A',
    en: 'The members agreed to fund the plan, so they supported, or endorsed, it.', uz: '"Agreed to fund it" — mablag\' berishga rozi bo‘lishdi. Demak rejani qo‘llab-quvvatlashdi: endorsed.', hints: ["Bo‘sh joydan keyingi gap bo‘lagi ijobiymi yoki salbiymi?", '"agreed to fund it" ga ma’nosi yaqin so‘zni tanlang.'] }),
  D('DR03', 'R.INF.MAIN', 2, 'core', {
    passage: 'City gardeners often assume that more water means healthier trees. In a small trial, one group of young trees was watered daily and another only twice a week, but more deeply. By autumn, the second group had grown longer roots and lost fewer leaves during dry days.', stem: 'Which choice best states the main idea of the text?',
    choices: [['Trees in cities grow more slowly than other trees.', "Boshqa joydagi daraxtlar bilan taqqoslash matnda yo‘q."], ['Less frequent but deeper watering may benefit young trees.', ''], ['Gardeners should stop watering trees in autumn.', "Kuz — natija o‘lchangan vaqt, tavsiya emas."], ['Young trees lose more leaves than older trees do.', "Yosh va qari daraxtlar solishtirilmagan."]], a: 'B',
    en: 'The trial compares two watering methods and shows better results for deep, less frequent watering.', uz: "Matn ikki sug‘orish usulini solishtiradi. Kam, lekin chuqur sug‘orilgan guruh yaxshi natija bergan. Tajriba kichik, shuning uchun \"may benefit\" ehtiyotkor ifodasi mos.", hints: ['Tajribada nima bilan nima solishtirilgan?', 'Ikkinchi guruh natijasini bir gapda ayting.'] }),
  D('DR04', 'R.INF.EVID', 2, 'core', {
    passage: 'A school tested whether a reading club affects library use. The table shows the average number of books borrowed per student in one term. A teacher claims that club members borrowed more books in every grade.', stem: 'Which choice best describes data from the table that support the teacher’s claim?',
    fig: { kind: 'table', head: ['Grade', 'Club members', 'Nonmembers'], rows: [['8', 9, 5], ['9', 11, 6], ['10', 8, 7]] },
    choices: [['Grade 9 club members borrowed 11 books, the highest average in the table.', 'Bu faqat bitta sinf haqida; "every grade" ni isbotlamaydi.'], ['In each of the three grades, the average for club members was higher than the average for nonmembers.', ''], ['Nonmembers in grade 10 borrowed more books than nonmembers in grade 8.', "A’zo bo‘lmaganlar o‘zaro solishtirilgan; da’vo a’zolar haqida."], ['The difference between the groups was smallest in grade 10.', "To‘g‘ri fakt, lekin barcha sinflar bo‘yicha da’voni qo‘llamaydi."]], a: 'B',
    en: 'The claim is about every grade, so the evidence must compare both groups in all three grades.', uz: 'Da’vo "in every grade" deydi. Dalil uchala sinfda ikki guruhni solishtirishi kerak: 9>5, 11>6, 8>7.', hints: ["Da’vodagi eng muhim so‘z qaysi? \"every grade\".", 'Har qatorda ikki sonni solishtiring.'] }),
  D('DR05', 'R.INF.INFER', 3, 'core', {
    passage: 'A museum replaced the long labels beside its paintings with labels of two sentences. Visitors then spent less time reading but more time looking at the paintings, and the total length of their visits did not change. This suggests that ______', stem: 'Which choice most logically completes the text?',
    choices: [['visitors disliked the paintings in the museum.', "Aksincha, rasmlarga ko‘proq qarashgan."], ['shorter labels caused visitors to leave the museum earlier.', "Tashrif davomiyligi o‘zgarmagan."], ['the time visitors saved on reading was used for viewing the art.', ''], ['most visitors had never read the long labels.', "Matnda avval o‘qish ko‘proq vaqt olgani aytilgan."]], a: 'C',
    en: 'Total time stayed the same while reading time fell and viewing time rose, so time shifted from reading to viewing.', uz: "Umumiy vaqt bir xil, o‘qish kamaydi, tomosha ko‘paydi. Demak o‘qishdan tejalgan vaqt tomoshaga o‘tgan.", hints: ["Uchta fakt bor: o‘qish kamaydi, tomosha oshdi, jami vaqt ...?", "Jami o‘zgarmasa, tejalgan vaqt qayerga ketgan?"] }),
  D('DR06', 'R.CRA.PURP', 2, 'core', {
    passage: 'Many people think of deserts as silent places. Yet the dunes in some deserts can produce a deep humming sound. When dry grains slide down a steep slope, they vibrate together, and the sound can be heard from far away.', stem: 'Which choice best describes the function of the second sentence in the text as a whole?',
    choices: [['It presents a fact that challenges the common belief mentioned earlier.', ''], ['It lists the steps of an experiment on sand.', "Tajriba yoki bosqichlar yo‘q."], ['It explains why deserts receive little rain.', "Yomg‘ir haqida gap yo‘q."], ['It repeats the idea of the first sentence in other words.', '"Yet" qarama-qarshilikni bildiradi, takror emas.']], a: 'A',
    en: '"Yet" introduces a fact that contradicts the belief that deserts are silent.', uz: '"Yet" qarama-qarshilik belgisi. Ikkinchi gap cho‘llar jim degan fikrga qarshi fakt keltiradi.', hints: ['"Yet" qanday munosabatni bildiradi?', 'Birinchi gap — keng tarqalgan fikr. Ikkinchisi uni qo‘llaydimi?'] }),
  D('DR07', T, 2, 'core', {
    passage: 'The team expected the new battery to last ten hours. ______ it stopped working after only six.', stem: TQ,
    choices: [['Similarly,', "O‘xshashlikni bildiradi; bu yerda kutilgan va real natija farq qiladi."], ['For example,', "Misol emas, kutilganiga zid natija."], ['Therefore,', "Sabab-oqibat yo‘q: kutish batareyaning to‘xtashiga sabab emas."], ['Instead,', '']], a: 'D',
    en: 'The result differs from the expectation, so a contrast word is needed.', uz: "Kutilgan natija 10 soat, amalda 6 soat. Qarama-qarshilik: Instead.", hints: ['Ikki gap bir-biriga mosmi yoki zidmi?', "Zidlik bildiradigan so‘zni toping."] }),
  D('DR08', B, 2, 'core', {
    passage: 'The researchers collected water samples from twelve ______ they tested each one for traces of metal.', stem: CQ,
    choices: [['lakes', "Ikki to‘liq gap hech qanday belgisiz ulangan (run-on)."], ['lakes,', "Ikki to‘liq gapni yolg‘iz vergul ulay olmaydi (comma splice)."], ['lakes;', ''], ['lakes, and,', "\"and\" dan keyingi vergul ortiqcha."]], a: 'C',
    en: 'Both parts are independent clauses, so a semicolon correctly joins them.', uz: "Ikkala tomonda ham ega va kesim bor: ikki mustaqil gap. Ularni nuqtali vergul to‘g‘ri bog‘laydi.", hints: ["Bo‘sh joydan oldin va keyin to‘liq gap bormi?", "Ikki to‘liq gap orasida yolg‘iz vergul yetarli emas."] }),
  D('DR09', 'R.SEC.FORM', 2, 'core', {
    passage: 'The collection of rare coins ______ on the second floor of the museum.', stem: CQ,
    choices: [['are displayed', 'Ega "collection" birlikda; "coins" ega emas.'], ['is displayed', ''], ['have been displayed', '"have" ko‘plik uchun; ega birlikda.'], ['displaying', "To‘liq kesim emas, gap tugallanmay qoladi."]], a: 'B',
    en: 'The subject is the singular noun "collection", so the verb is "is displayed".', uz: 'Ega — "collection" (birlik). "of rare coins" uni faqat izohlaydi. Demak is displayed.', hints: ['Gapning egasi qaysi: collection yoki coins?', '"of ..." qismini olib tashlab o‘qing.'] }),
  D('DR10', 'R.EXP.SYNTH', 3, 'core', {
    passage: 'While researching a topic, a student has taken the following notes:\n• Silk can be dyed with plant materials.\n• Onion skins give silk a golden color.\n• Walnut shells give silk a dark brown color.\n• Both materials are often thrown away as kitchen waste.', stem: 'The student wants to emphasize a similarity between onion skins and walnut shells. Which choice most effectively uses relevant information from the notes to accomplish this goal?',
    choices: [['Onion skins give silk a golden color, while walnut shells give it a dark brown color.', "Bu farqni ko‘rsatadi, o‘xshashlikni emas."], ['Silk can be dyed with many different plant materials.', "Ikki material nomi yo‘q, o‘xshashlik ham ko‘rsatilmagan."], ['Both onion skins and walnut shells, often discarded as kitchen waste, can be used to dye silk.', ''], ['Walnut shells, which are often thrown away, produce a dark brown dye.', 'Faqat bitta material haqida.']], a: 'C',
    en: 'The goal is a similarity; "Both" joins the two materials and states what they share.', uz: 'Maqsad — similarity (o‘xshashlik). "Both" ikkalasining umumiy tomonini aytadi: chiqindi bo‘lsa ham bo‘yoq beradi.', hints: ['Savoldagi maqsad so‘zi qaysi? "similarity".', "Ikkala materialni ham tilga olib, umumiy tomonini aytgan variantni toping."] }),
  D('DR11', 'R.FND.SENT', 1, 'extra', {
    passage: 'When the rain stopped, the players returned to the field.', stem: 'Which part of the sentence can stand alone as a complete sentence?',
    choices: [['When the rain stopped', '"When" uni tobe gapga aylantiradi, fikr tugallanmagan.'], ['the rain', "Faqat ot birikmasi, kesim yo‘q."], ['the players returned to the field', ''], ['returned to the field', "Ega yo‘q."]], a: 'C',
    en: 'It has a subject (the players) and a verb (returned) and expresses a complete thought.', uz: 'Ega: the players. Kesim: returned. Fikr tugallangan.', hints: ["To‘liq gapda ega ham, kesim ham bo‘ladi.", '"When" bilan boshlangan qism yolg‘iz tura oladimi?'] }),
  D('DR12', B, 1, 'extra', {
    passage: 'Before the concert ______ the musicians tuned their instruments.', stem: CQ,
    choices: [['began,', ''], ['began;', "Nuqtali vergul oldida to‘liq mustaqil gap bo‘lishi kerak; \"Before...\" tobe qism."], ['began.', '"Before the concert began" yolg‘iz gap bo‘la olmaydi.'], ['began, and', '"and" ortiqcha: tobe va bosh gap bog‘lovchisiz ulanadi.']], a: 'A',
    en: 'An introductory dependent clause is followed by a comma.', uz: '"Before the concert began" — tobe qism. U gap boshida kelsa, keyin vergul qo‘yiladi.', hints: ['"Before the concert began" to‘liq gapmi?', 'Kirish qismidan keyin qaysi belgi keladi?'] }),
  D('DR13', 'R.CRA.WORDS', 1, 'extra', {
    passage: 'The path up the hill is so narrow that hikers must walk one behind the other.', stem: 'As used in the text, what does the word "narrow" most nearly mean?',
    choices: [['Not wide', ''], ['Very long', "Uzunlik haqida ma’lumot yo‘q."], ['Dangerous', "Xavf haqida aytilmagan."], ['Quiet', "Tovush haqida gap yo‘q."]], a: 'A',
    en: 'Hikers cannot walk side by side, so the path is not wide.', uz: "Odamlar yonma-yon yura olmaydi, demak yo‘l tor: not wide.", hints: ['Nega odamlar birin-ketin yurishi kerak?', '"one behind the other" — birin-ketin.'] }),

  // ---------- Dars: Transitions ----------
  L('TR-G1', T, 1, 'guided', {
    passage: 'The first sensor failed during the trial. ______ the backup sensor recorded every measurement.', stem: TQ,
    choices: [['Similarly,', "O‘xshashlikni bildiradi. Bir qurilma ishlamadi, ikkinchisi ishladi."], ['However,', ''], ['Therefore,', "Sabab-oqibat: birinchi sensorning buzilishi ikkinchisining ishlashiga sabab emas."], ['For example,', "Ikkinchi gap birinchisiga misol emas."]], a: 'B',
    en: 'One device failed and the other worked, so the relationship is contrast.', uz: "Bir qurilma ishlamadi, ikkinchisi vazifani bajardi. Munosabat — qarama-qarshilik: However.", hints: ["Variantlarni yopib, ikki gap munosabatini o‘zbekcha ayting.", 'Ishlamadi ↔ ishladi: qarama-qarshilik.'] }),
  L('TR-G2', T, 1, 'guided', {
    passage: 'The museum extended its hours until 9 p.m. ______ people who work during the day can now visit after their shifts.', stem: TQ,
    choices: [['As a result,', ''], ['In contrast,', "Qarama-qarshilik yo‘q: ikkinchi gap birinchisining natijasi."], ['Similarly,', "Ikki o‘xshash holat solishtirilmagan."], ['Earlier,', "Voqealar tartibi teskari: tashriflar keyin mumkin bo‘lgan."]], a: 'A',
    en: 'Longer hours cause the new opportunity, so the transition shows a result.', uz: "Ish vaqti uzaydi (sabab) → odamlar kechqurun kela oladi (natija). As a result.", hints: ['Birinchi gap sababmi yoki misolmi?', '"shuning natijasida" deb o‘qib ko‘ring.'] }),
  L('TR-G3', T, 2, 'guided', {
    passage: 'Some birds use surprising materials to build nests. ______ one pair in the study area used pieces of wire and plastic string.', stem: TQ,
    choices: [['Nevertheless,', "Zidlik yo‘q: ikkinchi gap birinchisini tasdiqlaydi."], ['Consequently,', "Natija emas, aniq bir holat."], ['For instance,', ''], ['Finally,', "Ketma-ketlikning oxirgi bosqichi emas."]], a: 'C',
    en: 'The second sentence gives a specific case of the general statement.', uz: "Umumiy fikr → aniq misol (one pair). For instance.", hints: ['Birinchi gap umumiymi yoki aniqmi?', '"one pair" — bitta aniq holat.'] }),
  L('TR-I1', T, 1, 'indep', {
    passage: 'Clay pots break easily. ______ metal pots can survive many falls.', stem: TQ,
    choices: [['By contrast,', ''], ['For this reason,', "Loy idishlarning sinishi metallning mustahkamligiga sabab emas."], ['In other words,', "Bu boshqa so‘z bilan takrorlash emas."], ['For example,', "Metall idish loy idishga misol bo‘lolmaydi."]], a: 'A',
    en: 'The two materials behave in opposite ways.', uz: "Oson sinadi ↔ ko‘p yiqilishga chidaydi. By contrast.", hints: ["Ikki material xossasi o‘xshashmi?", "Qarama-qarshilik so‘zini tanlang."] }),
  L('TR-I2', T, 2, 'indep', {
    passage: 'The first draft of the map contained several errors in the names of streets. The students interviewed older residents and checked city records. ______ they published a corrected version.', stem: TQ,
    choices: [['On the other hand,', "Qarama-qarshilik yo‘q, jarayon davom etmoqda."], ['Specifically,', "Oldingi gapni aniqlashtirish emas, yangi bosqich."], ['Likewise,', "O‘xshash holat keltirilmagan."], ['Finally,', '']], a: 'D',
    en: 'The sentences describe steps in time order, and publication is the last step.', uz: "Bosqichlar ketma-ket: qoralama → tekshirish → nashr. Oxirgi bosqich: Finally.", hints: ['Matnda nechta bosqich bor?', 'Nashr — oxirgi bosqich.'] }),
  L('TR-I3', T, 2, 'indep', {
    passage: 'The new variety of wheat needs less water than the old one. ______ it resists a common leaf disease, which makes it even more attractive to farmers.', stem: TQ,
    choices: [['However,', "Ikkala gap ham ijobiy xususiyat; zidlik yo‘q."], ['Moreover,', ''], ['For example,', "Kasallikka chidamlilik kam suv talab qilishga misol emas."], ['Previously,', "Vaqt tartibi haqida gap yo‘q."]], a: 'B',
    en: 'The second sentence adds another advantage, as "even more attractive" shows.', uz: '"Even more attractive" — yana bir afzallik qo‘shilmoqda: Moreover.', hints: ["Ikkinchi gap ham afzallikmi?", '"even more" qo‘shimcha fikrga ishora.'] }),
  L('TR-I4', T, 2, 'indep', {
    passage: 'Many readers assume that the novel was written quickly because its chapters are short. ______ the author’s notebooks show that she revised it for eleven years.', stem: TQ,
    choices: [['In fact,', ''], ['Accordingly,', "Daftarlar taxminning natijasi emas, unga zid."], ['Similarly,', "Daftarlar taxminni qo‘llamaydi."], ['For instance,', "Bu taxminga misol emas, rad etish."]], a: 'A',
    en: '"In fact" introduces evidence that corrects a false assumption.', uz: 'Taxmin: tez yozilgan. Dalil: 11 yil tahrirlangan. "In fact" noto‘g‘ri taxminni tuzatadi.', hints: ['"assume" so‘zi nimaga ishora qiladi?', 'Haqiqat taxminga mos keladimi?'] }),
  L('TR-I5', T, 3, 'indep', {
    passage: 'Electric buses cost more to buy than diesel buses do. ______ their lower fuel and repair costs can make them cheaper over a period of ten years.', stem: TQ,
    choices: [['Therefore,', "Qimmat sotib olish uzoq muddatda arzon bo‘lishiga sabab emas."], ['In other words,', "Ikkinchi gap takror emas, boshqa fikr."], ['Still,', ''], ['Next,', "Bosqichlar tartibi emas."]], a: 'C',
    en: 'The second sentence concedes the first point but presents an opposing consideration.', uz: 'Birinchi gap kamchilik, ikkinchisi uni yumshatadigan afzallik. "Still" — "shunga qaramay".', hints: ['"cost more" va "cheaper" bir yo‘nalishdami?', '"Shunga qaramay" ma’nosidagi so‘zni toping.'] }),
  L('TR-F1', T, 2, 'final', {
    passage: 'Bees visited the blue flowers in the garden far more often than the red ones. ______ the blue flowers produced more seeds by the end of summer.', stem: TQ,
    choices: [['Regardless,', "Tashriflar bilan urug' o‘rtasida bog‘liqlik bor."], ['Consequently,', ''], ['For example,', "Urug' soni tashriflarga misol emas, natija."], ['Conversely,', "Ikki gap bir yo‘nalishda, zid emas."]], a: 'B',
    en: 'More visits led to more seeds: cause and effect.', uz: "Ko‘p tashrif → ko‘p urug'. Sabab-oqibat: Consequently.", hints: ["Birinchi gap ikkinchisiga sabab bo‘la oladimi?", '"Natijada" deb o‘qing.'] }),
  L('TR-F2', T, 3, 'final', {
    passage: 'Historians once believed that the two towns had little contact. Recently discovered letters tell a different story. ______ one letter lists twelve merchants who traveled between the towns each month.', stem: TQ,
    choices: [['Nonetheless,', "Xat \"different story\" fikriga zid emas, uni tasdiqlaydi."], ['Eventually,', "Vaqt bo‘yicha natija emas."], ['Instead,', "O‘rniga boshqa narsa taklif qilinmagan."], ['For example,', '']], a: 'D',
    en: 'The specific letter illustrates the claim that the letters tell a different story.', uz: 'Bo‘sh joy oldidagi gap: "xatlar boshqa narsani ko‘rsatadi". Keyingisi — bitta aniq xat: For example. Birinchi gapga emas, eng yaqin gapga qarang.', hints: ["Bo‘sh joyga eng yaqin oldingi gapni qayta o‘qing.", '"one letter" — aniq misol.'] }),
  R('TR-R1', T, 2, 'review', {
    passage: 'The committee praised the design for its low cost. ______ it questioned whether the building would be safe in an earthquake.', stem: TQ,
    choices: [['At the same time,', ''], ['As a result,', "Arzonlik xavfsizlik haqidagi savolga sabab emas."], ['For instance,', "Savol maqtovga misol emas."], ['In short,', "Xulosa emas, yangi fikr."]], a: 'A',
    en: 'Praise and doubt are balanced against each other.', uz: 'Maqtov va shubha yonma-yon: "shu bilan birga" — At the same time.', hints: ['praised va questioned: ijobiymi, salbiymi?', '"Shu bilan birga" ma’nosini toping.'] }),
  R('TR-R2', T, 2, 'review', {
    passage: 'The glue takes a full day to dry. ______ the wooden frame should not be moved until the next morning.', stem: TQ,
    choices: [['Even so,', "Zidlik yo‘q."], ['Thus,', ''], ['Similarly,', "Ikki o‘xshash holat yo‘q."], ['For example,', "Tavsiya misol emas, xulosa."]], a: 'B',
    en: 'The drying time is the reason for the advice.', uz: "Yelim bir kun quriydi → ramkani ertalabgacha qo‘zg‘atmaslik kerak. Xulosa: Thus.", hints: ['Birinchi gap maslahatga sababmi?', '"Shuning uchun" deb o‘qing.'] }),

  // ---------- Dars: Boundaries ----------
  L('BD-G1', B, 1, 'guided', {
    passage: 'The storm damaged the ______ the residents repaired it within a week.', stem: CQ,
    choices: [['roof', "Ikki to‘liq gap belgisiz qo‘shilib ketgan (run-on)."], ['roof,', "Yolg‘iz vergul ikki to‘liq gapni ulay olmaydi (comma splice)."], ['roof, but', ''], ['roof but,', "Vergul \"but\" dan oldin turadi, keyin emas."]], a: 'C',
    en: 'A comma plus a coordinating conjunction correctly joins two independent clauses.', uz: "Chap: The storm damaged the roof. O‘ng: the residents repaired it. Ikkalasi to‘liq gap. Vergul + but to‘g‘ri ulaydi.", hints: ["Bo‘sh joyning ikki tomonida ega va kesimni toping.", "Ikki to‘liq gap: nuqta, nuqtali vergul yoki vergul + bog‘lovchi."] }),
  L('BD-G2', B, 1, 'guided', {
    passage: 'Because the river had ______ the ferry could not reach the southern bank.', stem: CQ,
    choices: [['frozen.', '"Because..." yolg‘iz gap bo‘la olmaydi (fragment).'], ['frozen;', "Nuqtali vergul oldida mustaqil gap kerak; bu tobe gap."], ['frozen,', ''], ['frozen, so', '"Because" bilan "so" birga ishlatilmaydi.']], a: 'C',
    en: 'An introductory dependent clause is followed by a comma.', uz: '"Because" bilan boshlangan qism tobe. Undan keyin vergul, so‘ng bosh gap keladi.', hints: ['"Because the river had frozen" tugallangan fikrmi?', "Tobe qism oldinda bo‘lsa, keyin vergul."] }),
  L('BD-G3', B, 2, 'guided', {
    passage: 'The workshop teaches three traditional ______ carving, weaving, and pottery.', stem: CQ,
    choices: [['skills:', ''], ['skills;', "Nuqtali verguldan keyin to‘liq gap kerak; bu yerda faqat ro‘yxat."], ['skills', "To‘liq gapdan keyin ro‘yxat belgisiz boshlanmaydi."], ['skills. They', '"They carving" grammatik gap emas: kesim yo‘q.']], a: 'A',
    en: 'A colon after an independent clause introduces a list.', uz: "Oldingi qism to‘liq gap, keyin ro‘yxat. Ikki nuqta ro‘yxatni ochadi.", hints: ["Bo‘sh joydan keyin gapmi yoki ro‘yxatmi?", "To‘liq gap + ro‘yxat = ikki nuqta."] }),
  L('BD-I1', B, 1, 'indep', {
    passage: 'Madina finished her ______ she sent it to three friends for comments.', stem: CQ,
    choices: [['essay,', "Yolg‘iz vergul ikki to‘liq gapni ulay olmaydi (comma splice)."], ['essay. Then', ''], ['essay then,', "Ikki to‘liq gap orasida belgi yo‘q."], ['essay', "Run-on: gaplar ajratilmagan."]], a: 'B',
    en: 'A period separates the two independent clauses.', uz: "Ikki to‘liq gap nuqta bilan ajratildi: Madina finished her essay. Then she sent it.", hints: ["Nechta ega va kesim bor?", "To‘liq to‘xtash belgisini tanlang."] }),
  L('BD-I2', B, 2, 'indep', {
    passage: 'The engineer, who had worked on bridges for thirty ______ noticed the crack immediately.', stem: CQ,
    choices: [['years', "Izoh ikkinchi vergul bilan yopilmagan."], ['years,', ''], ['years;', "Nuqtali vergul ega va kesimni ajratib qo‘yadi."], ['years, she', 'Ortiqcha ega: "The engineer" allaqachon ega.']], a: 'B',
    en: 'The nonessential clause opens with a comma, so it must close with one.', uz: '"who had worked..." — qo‘shimcha izoh. U vergul bilan ochilgan, vergul bilan yopiladi.', hints: ['Birinchi vergul nimani ochgan?', "Izohni olib tashlab o‘qing: The engineer noticed the crack."] }),
  L('BD-I3', B, 2, 'indep', {
    passage: 'The committee rejected the first ______ the budget was too large.', stem: CQ,
    choices: [['proposal', "Run-on."], ['proposal,', "Comma splice."], ['proposal:', ''], ['proposal and', "\"and\" oldida vergul kerak, ma’no ham sababni ko‘rsatmaydi."]], a: 'C',
    en: 'A colon can join two independent clauses when the second explains the first.', uz: "Ikkinchi gap birinchisining sababini tushuntiradi. Ikki nuqta to‘liq gapdan keyin izoh ochadi.", hints: ['Ikkinchi gap birinchisini tushuntiryaptimi?', "Ikki nuqta oldida to‘liq gap bo‘lishi shart — bu yerda bor."] }),
  L('BD-I4', B, 2, 'indep', {
    passage: 'The violin is one of the smallest instruments in the ______ its sound can fill a large hall.', stem: CQ,
    choices: [['orchestra, however,', "\"however\" ikki to‘liq gapni vergul bilan ulay olmaydi."], ['orchestra; however,', ''], ['orchestra however', "Belgilar yo‘q: run-on."], ['orchestra, however;', "Bu holda \"however\" birinchi gapga tegishli bo‘lib qoladi, zidlik esa ikkinchi gapda boshlanadi."]], a: 'B',
    en: 'A semicolon ends the first clause; "however" opens the second and is followed by a comma.', uz: '"However" bog‘lovchi emas, kirish so‘z. Oldida nuqtali vergul, keyin vergul.', hints: ['"but" va "however" bir xil ishlatiladimi?', 'Gap 1; however, gap 2.'] }),
  L('BD-I5', B, 3, 'indep', {
    passage: 'The samples were stored in sealed containers ______ from light and heat.', stem: CQ,
    choices: [['protected', ''], ['; protected', "Keyingi qism to‘liq gap emas."], ['. Protected', "Fragment: ega va shaxsli kesim yo‘q."], [', they were protected,', "Comma splice hosil bo‘ladi."]], a: 'A',
    en: '"Protected from light and heat" modifies "containers" and needs no punctuation.', uz: '"protected from light and heat" — containers so‘zining aniqlovchisi. Belgi kerak emas.', hints: ["Keyingi qismda ega bormi?", "Ba’zan to‘g‘ri javob — belgisiz variant."] }),
  L('BD-F1', B, 2, 'final', {
    passage: 'After the volunteers planted two hundred ______ the park looked completely different.', stem: CQ,
    choices: [['trees;', "Oldingi qism tobe, nuqtali vergul mumkin emas."], ['trees', "Kirish qismidan keyin vergul kerak."], ['trees,', ''], ['trees. And', '"After..." yolg‘iz gap bo‘la olmaydi.']], a: 'C',
    en: 'The "After" clause is dependent and introductory, so a comma follows it.', uz: '"After..." — tobe qism, gap boshida. Keyin vergul.', hints: ['"After" qismni mustaqil qiladimi yoki tobemi?', 'Tobe qism + vergul + bosh gap.'] }),
  L('BD-F2', B, 3, 'final', {
    passage: 'The poet published only one book during her ______ readers discovered hundreds of her poems after her death.', stem: CQ,
    choices: [['lifetime,', "Comma splice."], ['lifetime; nevertheless,', ''], ['lifetime, nevertheless,', "Kirish so‘z ikki to‘liq gapni vergul bilan ulay olmaydi."], ['lifetime nevertheless', "Run-on."]], a: 'B',
    en: 'Two independent clauses need a semicolon before "nevertheless" and a comma after it.', uz: "Ikki to‘liq gap: nuqtali vergul + nevertheless + vergul.", hints: ['"nevertheless" "but" kabi bog‘lovchimi?', 'Gap 1; nevertheless, gap 2.'] }),
  R('BD-R1', B, 2, 'review', {
    passage: 'The lamp uses very little ______ it can run for a month on one battery.', stem: CQ,
    choices: [['energy,', "Comma splice."], ['energy', "Run-on."], ['energy;', ''], ['energy, and,', '"and" dan keyingi vergul ortiqcha.']], a: 'C',
    en: 'A semicolon joins two closely related independent clauses.', uz: "Ikki to‘liq va yaqin gap: nuqtali vergul.", hints: ["Ikki tomonda ham to‘liq gapmi?", "Yolg‘iz vergulni chiqarib tashlang."] }),
  R('BD-R2', B, 2, 'review', {
    passage: 'My uncle, a retired ______ still wakes up at five every morning.', stem: CQ,
    choices: [['pilot', "Izoh yopilmagan."], ['pilot;', "Ega va kesim orasi uzilgan."], ['pilot,', ''], ['pilot, he', 'Ortiqcha ega: "My uncle" bor.']], a: 'C',
    en: '"A retired pilot" is an appositive set off by two commas.', uz: '"a retired pilot" — izoh. Ikki tomondan vergul bilan ajratiladi.', hints: ["Izohni olib tashlab o‘qing.", 'Vergul bilan ochilgan izoh vergul bilan yopiladi.'] }),

  // ---------- Qisqa sinov ----------
  X('XR11', 'R.CRA.WORDS', 2, 'base', {
    passage: 'The instructions were so ______ that even first-time users assembled the shelf without asking a single question.', stem: 'Which choice completes the text with the most logical and precise word or phrase?',
    choices: [['ambiguous', "Noaniq degani; unda savollar tug‘ilardi."], ['lengthy', "Uzunlik yig‘ishni osonlashtirmaydi."], ['lucid', ''], ['tentative', "Dastlabki, qat’iy emas degani; matnga mos emas."]], a: 'C',
    en: 'Users had no questions, so the instructions were clear, or lucid.', uz: 'Savolsiz yig‘ishgan — ko‘rsatma juda tushunarli: lucid.', hints: ['', ''] }),
  X('XR12', 'R.INF.EVID', 2, 'base', {
    passage: 'A biologist hypothesizes that a certain species of ant chooses darker nesting sites when both dark and bright sites are available.', stem: 'Which finding, if true, would most directly support the biologist’s hypothesis?',
    choices: [['Ants of this species are most active in the early morning.', "Faollik vaqti uya tanlashga aloqador emas."], ['In a laboratory with one dark and one bright box, 46 of 50 colonies settled in the dark box.', ''], ['Some other ant species build nests in open fields.', "Boshqa turlar haqida."], ['Colonies kept only in bright boxes survived for several months.', "Tanlov imkoni bo‘lmagan, shuning uchun tanlovni isbotlamaydi."]], a: 'B',
    en: 'Only this finding shows a choice between dark and bright sites.', uz: "Gipoteza tanlov haqida. Faqat B da ikki variant bor va ko‘pchilik qorong‘isini tanlagan.", hints: ['', ''] }),
  X('XR13', B, 2, 'base', {
    passage: 'The telescope was built in ______ it was moved to the mountain observatory two years later.', stem: CQ,
    choices: [['1964,', "Comma splice."], ['1964;', ''], ['1964', "Run-on."], ['1964, and,', '"and" dan keyingi vergul ortiqcha.']], a: 'B',
    en: 'A semicolon correctly joins the two independent clauses.', uz: "Ikki to‘liq gap nuqtali vergul bilan ulanadi.", hints: ['', ''] }),
  X('XR14', T, 2, 'base', {
    passage: 'Paper made from grass requires less energy to produce than paper made from wood. ______ it is weaker when wet, which limits how it can be used.', stem: TQ,
    choices: [['Therefore,', "Kam energiya sarfi zaiflikka sabab emas."], ['Likewise,', "Biri afzallik, biri kamchilik; o‘xshash emas."], ['For example,', "Kamchilik afzallikka misol emas."], ['On the other hand,', '']], a: 'D',
    en: 'The text moves from an advantage to a disadvantage.', uz: "Afzallikdan kamchilikka o‘tildi: On the other hand.", hints: ['', ''] }),
  X('XR21', 'R.INF.MAIN', 1, 'easy', {
    passage: 'Lola writes one page in her notebook each evening. She does not worry about spelling or style. After a year, she noticed that starting a new story no longer frightened her.', stem: 'According to the text, what changed for Lola after a year?',
    choices: [['She stopped writing in the evening.', "Matnda to‘xtagani aytilmagan."], ['She became less afraid of beginning a story.', ''], ['She learned to correct her spelling.', "Imloga e’tibor bermasligi aytilgan."], ['She published a book of stories.', "Nashr haqida ma’lumot yo‘q."]], a: 'B',
    en: 'The last sentence says starting a story no longer frightened her.', uz: 'Oxirgi gap: "no longer frightened her" — endi qo‘rqmaydi.', hints: ['', ''] }),
  X('XR22', 'R.SEC.FORM', 1, 'easy', {
    passage: 'Each of the students ______ a different role in the project.', stem: CQ,
    choices: [['have', '"Each" birlikda, "have" ko‘plik uchun.'], ['having', "To‘liq kesim emas."], ['has', ''], ['are having', "Ko‘plik shakli va ma’noga mos emas."]], a: 'C',
    en: '"Each" is singular, so the verb is "has".', uz: '"Each" — har biri, birlik: has.', hints: ['', ''] }),
  X('XR23', 'R.EXP.SYNTH', 2, 'easy', {
    passage: 'While researching a topic, a student has taken the following notes:\n• The karnay is a long brass instrument.\n• It is often played at weddings and festivals.\n• Its sound is loud and carries over long distances.', stem: 'The student wants to explain when the karnay is played. Which choice most effectively uses relevant information from the notes to accomplish this goal?',
    choices: [['The karnay, a long brass instrument, is often played at weddings and festivals.', ''], ['The karnay produces a loud sound.', "Ovozi haqida, qachon chalinishi emas."], ['The karnay is long and made of brass.', "Tuzilishi haqida."], ['The sound of the karnay carries over long distances.', "Ovozning tarqalishi haqida."]], a: 'A',
    en: 'Only this choice names the occasions: weddings and festivals.', uz: 'Maqsad — qachon chalinishi. Faqat A da to‘y va bayramlar aytilgan.', hints: ['', ''] }),
  X('XR31', 'R.INF.INFER', 3, 'hard', {
    passage: 'Researchers compared two groups of students learning the same vocabulary. The first group reread the word list four times. The second read it once and then tried to recall the words three times without looking. Immediately afterward, both groups remembered about the same number of words. A week later, the second group remembered far more. The findings suggest that ______', stem: 'Which choice most logically completes the text?',
    choices: [['rereading a list is of no use to language learners.', "Haddan tashqari: birinchi guruh ham darhol so‘zlarni eslagan."], ['the benefit of recall practice may not be visible right after studying.', ''], ['the second group had studied the words before the experiment.', "Oldingi bilim haqida ma’lumot yo‘q."], ['a week is too short a time to forget new vocabulary.', "Guruhlar o‘rtasida farq chiqqan, demak unutish bo‘lgan."]], a: 'B',
    en: 'The groups were equal at first and different a week later, so the benefit appears over time.', uz: 'Darhol natija bir xil, bir haftadan keyin farq katta. Demak foyda darhol ko‘rinmasligi mumkin.', hints: ['', ''] }),
  X('XR32', 'R.CRA.CROSS', 3, 'hard', {
    passage: 'Text 1\nCity planners should widen the main avenue. With more lanes, cars will move faster, and the daily traffic jams will disappear.\n\nText 2\nWhen a road is widened, driving becomes easier for a short time. The easier trip then attracts new drivers, and within a few years the road is often as crowded as before.', stem: 'Based on the texts, how would the author of Text 2 most likely respond to the plan in Text 1?',
    choices: [['By agreeing that more lanes will permanently solve the problem', "2-matn yo‘l yana to‘lib qolishini aytadi."], ['By arguing that cars should be banned from the avenue', "Taqiq haqida gap yo‘q."], ['By warning that the improvement is likely to be temporary', ''], ['By suggesting that the avenue is not crowded at present', "Hozirgi tirbandlik inkor qilinmagan."]], a: 'C',
    en: 'Text 2 says the road often becomes as crowded as before within a few years.', uz: '2-matn: "easier for a short time", keyin yana tirband. Demak yaxshilanish vaqtinchalik deb ogohlantiradi.', hints: ['', ''] }),
  X('XR33', B, 3, 'hard', {
    passage: 'The architect’s final project ______ was completed two years after she retired.', stem: CQ,
    choices: [['a concert hall with a glass roof', "Izoh ikki tomondan ajratilmagan."], [', a concert hall with a glass roof', "Faqat ochuvchi vergul bor, yopuvchisi yo‘q."], [', a concert hall with a glass roof,', ''], ['; a concert hall with a glass roof,', "Nuqtali vergul oldida to‘liq gap yo‘q."]], a: 'C',
    en: 'The appositive must be set off by commas on both sides.', uz: "Izohni olib tashlasak gap to‘liq qoladi: project was completed. Shuning uchun ikki tomondan vergul.", hints: ['', ''] }),
];
