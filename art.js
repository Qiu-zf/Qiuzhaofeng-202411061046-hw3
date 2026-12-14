// 插画和读图问题属于自拟教学情境。除非主动带入对话，不发送给课程代理。
window.ART={
 W01:['学生在图书馆入口用手掌推开玻璃门','没有“推”字，门上的什么线索能让人伸出手掌？','平坦、适合手掌接触的推板提示推的动作。门扇随之转开，给出了动作生效的反馈。试着把推板换成长把手，第一反应会变吗？'],
 W02:['实验员用秒表记录学生点击圆形和方形目标的表现','圆按钮点得快，就能说它更好用吗？','把目标形状当作自变量，同时比较耗时与误点。注意两个图形的可点击面积、离手指的起始距离和出现顺序，以免把其他差异算到形状上。'],
 W03:['观察员用望远镜在海雾里寻找橙色小船','雾越来越浓时，怎样分清看不清和不敢报？','需要同时记录有船与无船的情形。前者给出击中率，后者给出虚报率。只有漏报次数，无法分开辨别能力和判断标准。'],
 W04:['温室里多盏警灯同时闪亮，工作人员没有起身处理漏水','警灯一直亮，为什么真漏水时也没人起身？','先查过去的报警有多少需要处理，再看本次是否被注意、是否被信任。报警疲劳是一种可能解释，插图本身不能证明原因。'],
 W05:['观众正专心追踪篮球，一只企鹅吉祥物从场上经过','专心数传球的人，为什么可能没看到企鹅？','意外对象可能落在视野内，却没进入意识。这里用企鹅改编示例，课件第 59 页的经典研究用的是大猩猩服。单幅图不能复现实验。'],
 W06:['停车区有许多蓝绿色自行车，其中一辆车是橙色的','你花了多久找到橙色自行车？如果多出十辆橙色车呢？','颜色独特时目标容易跳出。如果多辆车也有同样的颜色，就要再找车篮、车架等特征，逐个判断哪些特征出现在同一辆车上。'],
 W07:['设计师正在比较柱状图和饼图','要找出最接近的两个数值，你会先看哪张图？','先看任务。比较接近的数值时，可以借共同基线判断柱端高度。扇区更直接地呈现部分与整体的关系。插画没有标注精确数值，不用于读数。'],
 W08:['学生在岔路口拿着地图，对照校园里的地标','先规划路线，再判断下一个路口向哪转，地图应当怎样朝向？','规划路线可保持北向上，使建筑间的方位关系稳定。到岔口即时判断左右，可把行进方向转到上方，减少心理旋转。'],
 W09:['学生把不同颜色和形状的积木分类放进小盘','分好几盘积木，记忆负担就一定减轻了吗？','分类提供了组织线索。只有能把一组编码成有意义的单元时，才可能减少需要维持的项目数。盘子的数量不能直接当作工作记忆容量。'],
 W10:['学生戴耳机听语音，同时在电脑上撰写报告','耳朵听、眼睛看，为什么还是容易写错？','听语音和写报告使用不同感官，却都需要言语加工。可以比较单独写作和同时听语音时的错字率、速度与主观负荷，看看是否存在代偿。']
};
let viewing=0;
function openPicture(id){
 viewing=CARDS.findIndex(c=>c.id===id);
 const card=CARDS[viewing],get=n=>document.getElementById(n);
 get('viewTitle').textContent=id+' · '+card.title;
 get('viewText').textContent=ART[id][1];
 get('viewPic').src='images/weeks/'+id+'.png';
 get('viewPic').alt=ART[id][0];
 get('backPic').disabled=viewing===0;
 get('nextPic').disabled=viewing===CARDS.length-1;
 if(!get('viewer').open)get('viewer').showModal();
}
function movePicture(step){const card=CARDS[viewing+step];if(card)openPicture(card.id)}
document.getElementById('viewer').onkeydown=e=>{
 if(e.key==='ArrowRight')movePicture(1);
 if(e.key==='ArrowLeft')movePicture(-1);
};
document.getElementById('backPic').onclick=()=>movePicture(-1);
document.getElementById('nextPic').onclick=()=>movePicture(1);
document.getElementById('closePic').onclick=()=>document.getElementById('viewer').close();
