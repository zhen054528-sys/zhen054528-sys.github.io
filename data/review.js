// 第一周复测题：独立于纸质小测，内容版本固定为 1。
export const reviewQuestions=[
 {id:'R1-V01',point:'词汇',prompt:'“read” 的意思是？',options:['读','水','音乐','学校'],answer:0,retired:true,explanation:'旧题与部分纸质重点题相同，原记录保留，但不再作为独立复测证据。'},
 // 旧题仅保留给历史记录；water 也可作动词，不能据此判断学生的理解。
 {id:'R1-G01',point:'句子',prompt:'选择完整句子：',options:['I like water.','I water.','I likes water.'],answer:0,retired:true,explanation:'旧题表述不够明确。water 也可作动词；原记录保留，但本题不再作为对错或掌握的证据。'},
 {id:'R1-G04',point:'句子',prompt:'想表达“我喜欢学校”，选择意思相符的句子：',options:['I like school.','I like water.','She likes school.'],answer:0,explanation:'I like school. 表示“我喜欢学校”；water 是水，she 表示她。'},
 {id:'R1-R01',point:'阅读',passage:'Mia has a book. She reads at home.',prompt:'Mia 在哪里读书？',options:['在家','在学校','在公园'],answer:0,explanation:'原文 reads at home 表示在家读书。'},
 {id:'R1-W01',point:'写作',prompt:'想表达“我喜欢水”，选择正确句子：',options:['I like water.','I water.','I likes water.'],answer:0,explanation:'I like water. 包含主语 I、动词 like 和喜欢的事物 water。'},
 {id:'R1-V02',point:'词汇',prompt:'“teacher” 的意思是？',options:['教师','学生','家庭','一天'],answer:0,explanation:'teacher 表示教师；a teacher 意为一位教师。'},
 {id:'R1-V03',point:'词汇',prompt:'“help a friend” 的意思是？',options:['帮助朋友','读一本书','在学校','喜欢音乐'],answer:0,explanation:'help 是帮助，a friend 是一位朋友。'},
 {id:'R1-V04',point:'词汇',prompt:'“student” 的意思是？',options:['学生','教师','家庭','一天'],answer:0,explanation:'student 表示学生；a student 意为一名学生。'},
 {id:'R1-V05',point:'词汇',prompt:'短语 at school 的意思是？',options:['在学校','在家','读书','喝水'],answer:0,explanation:'at school 表示在学校；school 是学校。'},
 {id:'R1-V06',point:'词汇',prompt:'在 I like books. 中，like 的意思是？',options:['喜欢','阅读','学校','音乐'],answer:0,explanation:'这里 like 是动词，表示喜欢；整句表示我喜欢书。'},
 {id:'R1-V07',point:'词汇',prompt:'短语 read a book 的意思是？',options:['读一本书','喜欢音乐','在学校','喝水'],answer:0,explanation:'read 表示读，a book 是一本书；read a book 表示读一本书。'},
 {id:'R1-G02',point:'句子',prompt:'选择完整句子：',options:['I help my mother.','I my mother.','I helps my mother.'],answer:0,explanation:'主语 I 后用 help 表示帮助；I my mother 缺少动词。'},
 {id:'R1-G03',point:'句子',prompt:'I ___ a student. 选择合适的词。',options:['am','is','are'],answer:0,retired:true,explanation:'旧题与摸底题相同，原记录保留，但不再作为独立复测证据。'},
 {id:'R1-G05',point:'句子',prompt:'I ___ at home.（我在家读书。）选择合适的词。',options:['read','reads','am'],answer:0,explanation:'主语 I 后这里用动词 read；I read at home. 表示我在家读书。'},
 {id:'R1-R02',point:'阅读',passage:'Leo has a blue bag. He puts a book in it.',prompt:'Leo 的包是什么颜色？',options:['蓝色','红色','白色'],answer:0,explanation:'原文 a blue bag 表示一个蓝色的包。'},
 {id:'R1-R03',point:'阅读',passage:'Nina goes to school by bus. Her brother walks to school.',prompt:'Nina 怎样去学校？（by bus：乘公共汽车）',options:['乘公共汽车','步行','骑自行车'],answer:0,explanation:'原文 Nina goes to school by bus. 说明她乘公共汽车去学校。'},
 {id:'R1-L01',point:'听力',audio:'I have a blue bag.',prompt:'听到的包是什么颜色？',options:['蓝色','红色','黑色'],answer:0,explanation:'听到的是 I have a blue bag.，blue 表示蓝色。'},
 {id:'R1-L02',point:'听力',audio:'We read at home.',prompt:'听到的人在哪里读书？',options:['在家','在学校','在公园'],answer:0,explanation:'听到的是 We read at home.，at home 表示在家。'},
 {id:'R1-L03',point:'听力',audio:'She likes books.',prompt:'听到的她喜欢什么？',options:['书','音乐','水'],answer:0,explanation:'听到的是 She likes books.，books 表示书。'},
 {id:'R1-W02',point:'写作',prompt:'想表达“我帮助我的朋友”，选择正确句子：',options:['I help my friend.','I my friend.','I helps my friend.'],answer:0,explanation:'I help my friend. 有主语 I、动词 help 和对象 my friend。'},
 {id:'R1-W03',point:'写作',prompt:'想表达“我喜欢美术”，选择正确句子。（art：美术）',options:['I like art.','I art.','I likes art.'],answer:0,explanation:'I like art. 表示我喜欢美术；I 后这里用 like。'}
];
export const paperIds={
 'W1-M1':'词汇','W1-M2':'词汇','W1-M3':'词汇','W1-T1':'句子','W1-T2':'句子','W1-T3':'句子',
 'W1-W1':'写作','W1-W2':'写作','W1-H1':'阅读','W1-H2':'阅读','W1-H3':'阅读','W1-H4':'阅读',
 'W1-F1':'词汇','W1-F2':'词汇','W1-F3':'句子','W1-F4':'句子','W1-F5':'写作',
 'W1-P-V01':'词汇','W1-P-G01':'句子','W1-P-S01':'句子','W1-P-R01':'阅读','W1-P-L01':'词汇','W1-P-B01':'句子'
};
