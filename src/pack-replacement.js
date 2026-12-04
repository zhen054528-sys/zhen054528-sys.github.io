// V4 起将重点题直接放入原题位置，答案页同步标记被替换的题。
export function applyFocusReplacement(document, supplement){
 const question=document.getElementById(`question-${supplement.replace}`);
 const answer=document.getElementById(`answer-${supplement.replace}`);
 if(!question||!answer)throw Error('重点替换题或答案位置缺失。');
 question.textContent=`${supplement.id}（替代 ${supplement.replace}）. ${supplement.prompt}　________`;
 answer.textContent=`${supplement.replace.slice(3)} 已替换，请看 ${supplement.id} 的答案。`;
}
