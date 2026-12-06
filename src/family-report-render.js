const safe=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const days=['周一','周二','周三','周四','周五','周六','周日'];
const formatTime=value=>new Date(value).toLocaleString('zh-CN',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'});

export function renderFamilyReport(result){
 const diagnosis=result.diagnosis;
 const diagnosisContent=diagnosis?`<p>${safe(diagnosis.recommendation)}</p>${diagnosis.rows.map(row=>`<div class="result"><strong>${safe(row.skill)}</strong><span>${safe(row.status)}</span><small>${row.done?`考查线索 ${row.done} 项${row.done>row.pending?`；正确 ${row.correct} 项`:''}${row.pending?`；${row.pending} 项待人工复核`:''}`:'暂无作答证据'}</small></div>`).join('')}<p class="muted">少量题目只提供学习线索，不是标准化测评，也不表示已经掌握。</p>`:`<p>摸底${safe(result.diagnosisStatus)}。完成前不展示作答对错或推断能力。</p>`;
 const plan=diagnosis?diagnosis.plan.map(day=>`<div class="result"><strong>${safe(day.day)} · ${day.minutes} 分钟</strong><span>${safe(day.mode)}</span><small>${safe(day.task)}</small></div>`).join(''):'<p>完成摸底后显示第一周建议安排。</p>';
 const lesson=result.lesson;
 const lessonContent=lesson.sentence||lesson.reading?`<p>句型客观练习提交 ${lesson.sentence} 次；词汇与阅读练习提交 ${lesson.reading} 次。</p><p>提交次数不代表已完成整课或已掌握。${lesson.hasUnknownTime?'部分旧记录未保存作答时间。':''}</p>`:'<p>尚无已提交的第一课客观练习记录。</p>';
 const times=lesson.timeEntries.length?`<p>课堂用时由学生或家长自行登记，不代表系统计时或掌握。</p>${lesson.timeEntries.slice(-20).reverse().map(item=>`<p>${safe(formatTime(item.at))} · ${safe(item.reporter)}登记 · ${item.minutes} 分钟</p>`).join('')}`:'<p>手机课堂用时尚未登记。</p>';
 const feedback=result.feedback;
 const feedbackContent=feedback?`<p>由${safe(feedback.reporter)}登记 · ${safe(formatTime(feedback.updatedAt))}</p>${feedback.days.map((value,i)=>`<div class="result"><strong>${days[i]}</strong><span>${safe(value)}</span></div>`).join('')}<p>登记的困难题号：${feedback.problemIds.length?feedback.problemIds.map(safe).join('、'):'无已登记题号'}</p><p>其他疑问：${feedback.notes.trim()?`<span style="white-space:pre-wrap">${safe(feedback.notes)}</span>`:'未填写'}</p><p class="muted">这些是纸质学习的自报记录，不是系统自动判分。</p>`:result.feedbackStatus==='待确认'?'<p>旧记录未注明是否主动提交空反馈，状态待确认。</p>':'<p>纸质反馈尚未登记；没有登记不等于没有学习。</p>';
 const assessment=result.assessment.length?`<p>已有 ${result.assessment.length} 条复测记录，以下显示最近 20 条。</p>${result.assessment.slice(-20).reverse().map(item=>`<p>${safe(formatTime(item.at))} · ${safe(item.id)} · ${safe(item.status)}</p>`).join('')}`:'<p>尚无独立复测记录。</p>';
 const schedule=result.schedule.length?result.schedule.map(item=>`<p>${safe(item.point)}：${item.status==='due'?'待独立复测':item.status==='exhausted'?'现有题目已做完，更多题目待补充':`暂未到期${item.dueAt?'，下次可复测时间 '+safe(formatTime(item.dueAt)):''}`}</p>`).join(''):'<p>目前没有根据现有记录安排的复测方向。</p>';
 return `<p class="muted">读取时间：${safe(formatTime(result.generatedAt))}；记录变化后请刷新查看。</p><section class="panel"><h2>摸底情况</h2>${diagnosisContent}</section><section class="panel"><h2>第一周建议</h2>${plan}</section><section class="panel"><h2>手机课堂练习</h2>${lessonContent}${times}</section><section class="panel"><h2>第一周纸质反馈</h2>${feedbackContent}</section><section class="panel"><h2>独立复测与待关注内容</h2>${assessment}${schedule}</section><section class="panel"><h2>暂时没有的数据</h2><p>学校考试成绩和掌握数量目前没有登记或判断依据，不能据此推断成绩变化。后续学习计划尚未生成。</p></section>`;
}
