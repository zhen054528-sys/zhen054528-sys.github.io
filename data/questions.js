// 原创试题。开放题须人工复核；本题库尚待教学审校。
export const questions = [
{id:'v01',skill:'词汇',point:'基础词义',level:0,prompt:'“book” 的意思是？',options:['书','桌子','水','学校'],answer:0},
{id:'v02',skill:'词汇',point:'基础词义',level:0,prompt:'“happy” 的意思是？',options:['伤心的','高兴的','困难的','安静的'],answer:1},
{id:'v03',skill:'词汇',point:'基础词义',level:1,prompt:'“careful” 最接近哪个意思？',options:['小心的','迅速的','空的','陌生的'],answer:0},
{id:'g01',skill:'语法',point:'be 动词',level:0,prompt:'I ___ a student.',options:['am','is','are','be'],answer:0},
{id:'g02',skill:'语法',point:'人称代词',level:0,prompt:'“她”对应哪个词？',options:['he','she','they','we'],answer:1},
{id:'g03',skill:'语法',point:'一般现在时',level:1,prompt:'He ___ to school every day.',options:['go','goes','going','went'],answer:1},
{id:'s01',skill:'句子理解',point:'简单句',level:0,prompt:'“I like music.” 的意思是？',options:['我喜欢音乐。','我正在上学。','她喜欢音乐。','我不喜欢音乐。'],answer:0},
{id:'s02',skill:'句子理解',point:'否定句',level:1,prompt:'“She does not eat meat.” 的意思是？',options:['她每天吃肉。','她不吃肉。','她喜欢做饭。','她没有水。'],answer:1},
{id:'r01',skill:'阅读',point:'信息定位',level:0,passage:'Tom has a small garden. He waters the flowers every morning.',prompt:'Tom 每天早上做什么？',options:['给花浇水','去游泳','读报纸','做晚饭'],answer:0},
{id:'r02',skill:'阅读',point:'信息定位',level:1,passage:'Lily walks to the library on Saturday. She borrows a book about animals.',prompt:'Lily 借了一本关于什么的书？',options:['运动','动物','音乐','旅行'],answer:1},
{id:'l01',skill:'听力',point:'听辨词义',level:0,audio:'This is a red bag.',prompt:'听到的包是什么颜色？',options:['红色','蓝色','黑色','绿色'],answer:0},
{id:'w01',skill:'写作',point:'简单造句',level:0,type:'open',prompt:'用英语写一句话，介绍你喜欢的一样东西。不会写可以跳过。',example:'I like music.',rubric:'检查句子是否表达了喜欢的事物，是否有主语和动词；意思清楚的其他表达也可以。'}
,
{id:'v-support',skill:'词汇',point:'基础词义',level:0,prompt:'“water” 的意思是？',options:['水','书','音乐','学校'],answer:0},
{id:'v-bridge',skill:'词汇',point:'词汇搭配',level:1,prompt:'She is careful. She checks her work. “careful” 在这里最接近？',options:['细心的','饥饿的','吵闹的','迟到的'],answer:0},
{id:'g-support',skill:'语法',point:'be 动词',level:0,prompt:'She ___ my friend.',options:['am','is','are','be'],answer:1},
{id:'g-bridge',skill:'语法',point:'一般过去时',level:1,prompt:'Yesterday I ___ to the library.',options:['go','goes','went','going'],answer:2},
{id:'s-support',skill:'句子理解',point:'简单句',level:0,prompt:'“We read books.” 的意思是？',options:['我们读书。','我们喜欢水。','她读书。','我们去学校。'],answer:0},
{id:'s-bridge',skill:'句子理解',point:'句子连接',level:1,prompt:'“I stayed at home because it rained.” 的意思是？',options:['因为下雨，我待在家。','下雨前我去了学校。','我喜欢在雨中跑步。','我在家等朋友。'],answer:0},
{id:'r-support',skill:'阅读',point:'信息定位',level:0,passage:'Anna has a dog. Its name is Max.',prompt:'Anna 的狗叫什么名字？',options:['Anna','Max','Tom','Lily'],answer:1},
{id:'r-bridge',skill:'阅读',point:'信息定位',level:1,passage:'It rained on Sunday, so Mei stayed home and read a book. On Monday she went to the park.',prompt:'Mei 为什么周日待在家？',options:['她病了','下雨了','公园关门了','她等朋友'],answer:1}
,
{id:'v-spell',skill:'词汇',point:'基础拼写',level:0,type:'short',prompt:'请用英语拼写“书”。',answer:'book'},
{id:'g-fill',skill:'语法',point:'be 动词',level:0,type:'short',prompt:'填一个词：I ___ a student.',answer:'am'},
{id:'g-fill-v2',skill:'语法',point:'be 动词',level:0,type:'short',prompt:'填一个词：We ___ at school.（我们在学校。）',answer:'are'},
{id:'r-multi',skill:'阅读',point:'信息定位',level:0,type:'multi',passage:'Ming has a dog and a cat. The dog is black. The cat is white.',prompt:'根据短文，选择所有正确的说法。',options:['Ming 有一只狗。','猫是黑色的。','猫是白色的。','Ming 没有猫。'],answer:[0,2]},
{id:'s-translate',skill:'句子理解',point:'简单句翻译',level:0,type:'open',prompt:'请把 “We read books at school.” 翻译成中文。不会可以跳过。',example:'我们在学校读书。',rubric:'检查是否表达了“我们”“读书”和“在学校”；意思相同的其他说法也可以。'},
{id:'r-judge',skill:'阅读',point:'信息定位',level:0,type:'judge',passage:'Mia has a bike. It is blue.',prompt:'判断：Mia 的自行车是红色的。',options:['对','错'],answer:1}
];
