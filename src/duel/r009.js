const streitenHint = 'Запам’ятай: mit — людина, über — тема суперечки, um — предмет боротьби або суперечки.';

const rows = [
  ['Anastassia bereitet sich ___ die Prüfung vor.', 'Анастасія готується до іспиту.', 'auf', 'sich vorbereiten auf + Akkusativ'],
  ['Warum antwortest du nicht ___ meinen Anruf?', 'Чому ти не відповідаєш на мій дзвінок?', 'auf', 'antworten auf + Akkusativ'],
  ['Ich bewerbe mich ___ einer großen deutschen Firma.', 'Я подаю заявку на роботу в велику німецьку компанію.', 'bei', 'sich bewerben bei + Dativ'],
  ['Sie bewirbt sich ___ ein Stipendium in Würzburg.', 'Вона подає заявку на стипендію у Вюрцбурзі.', 'um', 'sich bewerben um + Akkusativ'],
  ['Sie hat sich ___ der Arbeitsagentur informiert.', 'Вона отримала інформацію в агентстві зайнятості.', 'bei', 'sich informieren bei + Dativ'],
  ['Ich möchte mich gerne ___ die Arbeitsbedingungen informieren.', 'Я хотів би дізнатися про умови праці.', 'über', 'sich informieren über + Akkusativ'],
  ['Sie streitet sich mit ihrem Nachbarn ___ den Lärm.', 'Вона свариться зі своїм сусідом через шум.', 'über', 'sich streiten über + Akkusativ'],
  ['Er hat sich ___ seinem Kollegen gestritten.', 'Він посварився зі своїм колегою.', 'mit', 'sich streiten mit + Dativ'],
  ['Die Kinder streiten sich ___ ein Spielzeug.', 'Діти сваряться за іграшку.', 'um', 'sich streiten um + Akkusativ'],
  ['Ich möchte dir ___ deiner neuen Stelle gratulieren.', 'Я хочу привітати тебе з новою роботою.', 'zu', 'gratulieren zu + Dativ'],
  ['Dmytro bereitet sich ___ ein Vorstellungsgespräch vor.', 'Дмитро готується до співбесіди.', 'auf', 'sich vorbereiten auf + Akkusativ'],
  ['Bitte antworte ___ diese E-Mail bis Freitag.', 'Будь ласка, дай відповідь на цей лист до п’ятниці.', 'auf', 'antworten auf + Akkusativ'],
  ['Ich habe mich ___ mehreren Unternehmen beworben.', 'Я подав заявки до кількох компаній.', 'bei', 'sich bewerben bei + Dativ'],
  ['Ich bewerbe mich ___ eine Stelle als Marketer.', 'Я подаю заявку на посаду маркетолога.', 'um', 'sich bewerben um + Akkusativ'],
  ['Ich informiere mich ___ meinem Arzt über Behandlungen.', 'Я дізнаюся у свого лікаря про методи лікування.', 'bei', 'sich informieren bei + Dativ'],
  ['Unsere Gruppe möchte sich mehr ___ eine Deutschprüfung informieren.', 'Наша група хотіла б дізнатися більше про іспит з німецької мови.', 'über', 'sich informieren über + Akkusativ'],
  ['Ein Käufer streitet sich ___ dem Kassierer im Supermarkt.', 'Покупець свариться з касиром у супермаркеті.', 'mit', 'sich streiten mit + Dativ'],
  ['Wir streiten uns oft ___ Geld.', 'Ми часто сваримося через гроші.', 'über', 'sich streiten über + Akkusativ'],
  ['Die Mitarbeiter streiten sich ___ einen Parkplatz.', 'Працівники сваряться за паркувальне місце.', 'um', 'sich streiten um + Akkusativ'],
  ['Sie hat mir ___ meinem Erfolg gratuliert.', 'Вона привітала мене з моїм успіхом.', 'zu', 'gratulieren zu + Dativ'],
];

const distractors = {
  auf: ['bei', 'mit', 'zu'],
  bei: ['um', 'auf', 'zu'],
  um: ['mit', 'bei', 'zu'],
  über: ['mit', 'bei', 'zu'],
  mit: ['um', 'über', 'auf'],
  zu: ['um', 'auf', 'über'],
};

export const r009 = {
  id: 'pack-r009',
  title: 'R009 Präpositionen',
  description: '20 Fragen · Verben mit Präpositionen',
  questions: rows.map(([prompt, uk, answer, rule], index) => {
    const correct = index % 4;
    const options = [...distractors[answer]];
    options.splice(correct, 0, answer);
    return {
      prompt, uk, options, correct,
      full: prompt.replace('___', answer),
      explanation: rule.startsWith('sich streiten') ? rule + '. ' + streitenHint : rule,
      source: 'R009 Präpositionen',
    };
  }),
};
