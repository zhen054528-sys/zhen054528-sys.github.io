import {questions} from '../data/questions.js';
import {readFamilyReport} from './family-report-engine.js';
import {renderFamilyReport} from './family-report-render.js';

const root=document.querySelector('#report'),status=document.querySelector('#status');
document.querySelector('#print').onclick=()=>window.print();
try{
 root.innerHTML=renderFamilyReport(readFamilyReport(localStorage,questions));
 status.textContent='';
 document.querySelector('#print').disabled=false;
}catch{
 status.setAttribute('role','alert');
 status.textContent='部分学习记录无法读取或验证，暂不生成报告；原记录没有被修改。请先检查备份。';
 document.querySelector('#print').disabled=true;
}
