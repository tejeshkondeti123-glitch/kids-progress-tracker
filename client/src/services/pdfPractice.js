import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

GlobalWorkerOptions.workerSrc = workerUrl;

const common = new Set(['that', 'this', 'with', 'from', 'have', 'their', 'they', 'when', 'which', 'where', 'there', 'about', 'into', 'than', 'then', 'also', 'हैं', 'है', 'और', 'एक', 'में', 'के', 'की', 'का', 'को', 'से']);
const words = (text) => (text.match(/[\p{L}\p{M}]+/gu) || []).filter((word) => word.length >= 4 && !common.has(word.toLocaleLowerCase()));

export async function questionsFromPdf(file, pageNumber) {
  const task = getDocument({ data: await file.arrayBuffer() });
  const pdf = await task.promise;
  try {
    const pageNo = Number(pageNumber);
    if (!Number.isInteger(pageNo) || pageNo < 1 || pageNo > pdf.numPages) throw new Error(`Choose a page between 1 and ${pdf.numPages}.`);
    const page = await pdf.getPage(pageNo);
    const content = await page.getTextContent();
    const text = content.items.map((item) => item.str || '').join(' ').replace(/\s+/g, ' ').trim();
    const sentences = text.split(/(?<=[.!?।])\s+/u).map((part) => part.trim()).filter((part) => part.length >= 20 && part.length <= 220 && words(part).length >= 2);
    if (sentences.length < 3) throw new Error('This page needs at least three readable sentences. Try another page or write questions manually. Scanned pages may not contain selectable text.');
    const first = sentences[0];
    const answer = words(first).sort((a, b) => b.length - a.length)[0];
    const alternatives = [...new Set(words(sentences.slice(1).join(' ')).filter((word) => word.toLocaleLowerCase() !== answer.toLocaleLowerCase()))].slice(0, 2);
    const blankSentence = (sentence, word) => sentence.replace(word, '___');
    const secondWords = words(sentences[1]).sort((a, b) => b.length - a.length);
    const blankAnswer = secondWords[0];
    const reference = `${file.name} · page ${pageNo}`;
    const result = [];
    if (alternatives.length === 2) {
      result.push({ type: 'multiple_choice', prompt: `Choose the word used on the page: ${blankSentence(first, answer)}`, choices: [alternatives[0], answer, alternatives[1]], answer: 1, sourceReference: reference });
    } else {
      result.push({ type: 'fill_blank', prompt: blankSentence(first, answer), choices: [], answer, sourceReference: reference });
    }
    result.push({ type: 'true_false', prompt: `The selected page says: “${sentences[2]}”`, choices: ['True', 'False'], answer: true, sourceReference: reference });
    result.push({ type: 'fill_blank', prompt: `Complete the sentence from the page: ${blankSentence(sentences[1], blankAnswer)}`, choices: [], answer: blankAnswer, sourceReference: reference });
    return result;
  } finally { await task.destroy(); }
}
