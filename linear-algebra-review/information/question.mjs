const make = (type, skill, prompt, options, answer, why) => ({type, skill, prompt, options, answer, why});
export const mc = (skill,prompt,options,answer,why) => make('MCQ',skill,prompt,options,answer,why);
export const ms = (skill,prompt,options,answer,why) => make('MSQ',skill,prompt,options,answer,why);
export const nat = (skill,prompt,answer,why) => make('NAT',skill,prompt,[],answer,why);

export function numberFrom(text) {
  const number = '[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:e[+-]?\\d+)?';
  const match = String(text).trim().match(new RegExp('^(' + number + ')(?:\\s*/\\s*(' + number + '))?$', 'i'));
  if (!match) return NaN;
  return Number(match[1]) / Number(match[2] ?? 1);
}
export function isCorrect(question, response) {
  if (question.type === 'NAT') {
    return Math.abs(numberFrom(response) - question.answer) <= 1e-7 * Math.max(1, Math.abs(question.answer));
  }
  return [...response].sort().join('') === question.answer;
}
