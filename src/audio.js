// 固定录音仅覆盖已核对的首周文本；其他文本继续使用设备语音。
export const recordings=Object.freeze({
 'I like music. I like books.':'/audio/lesson-sentence.mp3',
 'book. school.':'/audio/lesson-words.mp3',
 'color. red. blue. green. white. black. big. small. long. short. old. young.':'/audio/week1-review-5.mp3',
 'father. sister. brother. parent. child. people. name. class. classroom. desk. chair.':'/audio/week1-review-1.mp3',
 'pen. pencil. bag. study. learn. write. speak. listen. look. see. go.':'/audio/week1-review-2.mp3',
 'come. make. play. eat. drink. walk. run. work. love. time. morning.':'/audio/week1-review-3.mp3',
 'evening. week. today. tomorrow. house. room. door. window. food. fruit. apple.':'/audio/week1-review-4.mp3',
 'friend. happy. like. read books. music. water. family. mother. teacher. student. home. good. help. day.':'/audio/week1-extra-words.mp3',
 'This is a red bag.':'/audio/diagnostic-l01.mp3',
 'I have a blue bag.':'/audio/review-l01.mp3',
 'We read at home.':'/audio/review-l02.mp3',
 'She likes books.':'/audio/review-l03.mp3'
});
let current=null;let sequence=0;
export function playSpeech(text,rate,status,failure){
 const turn=++sequence;if(current){current.pause();current=null;}
 const synth=window.speechSynthesis;if(synth)synth.cancel();
 const fallback=()=>{if(turn!==sequence)return;if(!synth||!window.SpeechSynthesisUtterance){status.textContent=failure;return;}try{const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=rate;u.onerror=()=>{if(turn===sequence)status.textContent=failure;};synth.speak(u);status.textContent='录音不可用，已尝试设备语音；如果没有听到声音，请稍后再试。';}catch{status.textContent=failure;}};
 const path=recordings[text];if(!path){fallback();return;}
 try{const audio=new Audio(path);current=audio;audio.playbackRate=rate;audio.onerror=()=>{if(current===audio){current=null;fallback();}};const playing=audio.play();if(playing&&typeof playing.catch==='function')playing.catch(()=>{if(current===audio){current=null;fallback();}});status.textContent='如果没有听到声音，请检查音量或稍后再试。';}catch{fallback();}
}
