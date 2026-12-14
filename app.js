const $ = id => document.getElementById(id);
const topics = {
 '视觉注意':[['预测注视','导航和消息横幅同时出现，视线更可能停在哪里？'],['解释漏看','课表刷新后没发现教室变了，属于哪一种盲？'],['评估界面','提交失败的提示总被忽略，该怎么改？']],
 '信号检测论':[['区分指标','漏报减少了，就代表辨别能力提高了吗？'],['分析报警','同步失败的提醒为什么渐渐没人理？'],['检查理解','请用邮件分类的例子考我判断标准，先等我作答。']],
 '工作记忆':[['辨别容量','七个项目和四个组块，为什么都有人提？'],['分析负荷','边听语音边写报告，为什么容易写错？'],['检查理解','请用选课菜单考我识别和回忆的区别，先别揭晓答案。']]
};
const icons=['<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/>','<path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3.5"/><path d="M3 21 21 3"/>','<rect x="2" y="3" width="20" height="17" rx="3"/><path d="M2 8h20M8 8v12m4-6 2 2 4-5"/>'];
function choose(name){
 for(const b of $('topics').children)b.setAttribute('aria-pressed',b.textContent===name);
 $('tasks').innerHTML=topics[name].map(([title,q],i)=>'<button class="task"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">'+icons[i]+'</svg><b>'+title+'</b><span>'+q+'</span></button>').join('');
 document.querySelectorAll('.task').forEach(b=>b.onclick=()=>prefill(b.lastElementChild.textContent));
}
for(const name of Object.keys(topics)){
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>choose(name);$('topics').append(b);
}
choose('视觉注意');
function menu(open){$('nav').classList.toggle('open',open);$('menu').setAttribute('aria-expanded',open)}
$('menu').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
$('nav').onclick=()=>menu(false);
function route(){
 const id=['#library','#lab'].includes(location.hash)?location.hash.slice(1):'chat';
 document.querySelectorAll('main').forEach(m=>m.hidden=m.id!==id);
 document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+id?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 menu(false);window.scrollTo(0,0);
 if(id==='chat'&&messages.length)bottom();
}
const allItems=c=>c.id==='W05'?[...c.items,...DEEP]:c.items;
function item([page,k,d]){return '<div class="item"><em>p.'+page+'</em><b>'+k+'</b>'+d+'</div>'}
function source(c,items){
 return '<p class="small">'+c.id+' · '+c.title+'　'+c.file+' · PDF 物理页</p>'+items.map(item).join('');
}
function library(){
 const term=$('search').value.trim().toLowerCase();
 const cards=CARDS.filter(c=>[c.id,c.title,c.example,...ART[c.id],...allItems(c).flat()].join(' ').toLowerCase().includes(term));
 $('found').textContent=cards.length?'共 '+cards.length+' 张知识卡 · 点开查看课件依据':'没有匹配内容，试试缩短关键词。';
 $('cards').innerHTML=cards.map(c=>{
  const [alt,question,clue]=ART[c.id];
  return `<article class="illustrated">
   <button class="picture" data-picture="${c.id}" aria-label="放大插图 · ${alt}">
    <img src="images/weeks/${c.id}.png" loading="lazy" decoding="async" alt="${alt}"><span>放大 ⤢</span>
   </button>
   <div class="description"><h2><span>${c.id}</span>${c.title}</h2><p>${question}</p></div>
   <details ${term?'open':''}><summary>读图提示与课件依据</summary><div class="inner">
    <p class="clue">${clue}</p><button data-week="${c.id}">把这个问题带入对话 ↗</button>
    ${source(c,c.items)}<p>自拟例子 · ${c.example}</p>
    ${c.id==='W05'?'<h3>深挖专题 · 视觉注意</h3>'+DEEP.map(item).join(''):''}
   </div></details></article>`
 }).join('');
 document.querySelectorAll('[data-week]').forEach(b=>b.onclick=()=>{
  const id=b.dataset.week,[alt,question]=ART[id];prefill(id+' 自拟场景：'+alt+'。'+question);
 });
 document.querySelectorAll('[data-picture]').forEach(b=>b.onclick=()=>openPicture(b.dataset.picture));
}
$('search').oninput=library;library();
function refs(reply){
 const codes=[...new Set(reply.match(/\[W\d\d\.\d+\]/g)||[])];
 const known=new Set(),matches=[];
 for(const c of CARDS){
  const items=allItems(c).filter(([p])=>{const k='['+c.id+'.'+p+']';if(codes.includes(k)){known.add(k);return true}});
  if(items.length)matches.push(source(c,items));
 }
 return '<details><summary>课程依据 · '+(known.size?known.size+' 页可核对':'未匹配到页码')+'</summary><div class="inner">'+
 (known.size?'<p>页码与本地知识卡匹配，仍需核对原文是否支持回答。</p>':'<p>回答没有可识别的课件页标，请追问出处。</p>')+
 (known.size<codes.length?'<p>有页标不在卡片中，请勿直接引用。</p>':'')+matches.join('')+'<a class="week" href="#library">查阅全部知识卡 ↗</a></div></details>';
}
let messages=[],session=newSession(),busy=false;
const q=$('q'),log=$('log');
function bottom(){requestAnimationFrame(()=>window.scrollTo(0,document.body.scrollHeight))}
function prefill(s){
 if(q.value.trim()&&q.value!==s&&!confirm('替换输入框里的草稿？'))return;
 location.hash='chat';route();q.value=s;q.focus();bottom();
}
function add(kind,txt){
 const d=document.createElement('div');d.className='msg '+kind;d.textContent=txt;log.append(d);return d;
}
async function ask(){
 const text=q.value.trim();if(!text||busy)return;
 busy=true;$('send').disabled=$('reset').disabled=q.readOnly=true;
 $('welcome').hidden=true;q.value='';
 if(log.lastElementChild?.classList.contains('err')){log.lastElementChild.remove();log.lastElementChild?.remove()}
 add('user',text);const wait=add('bot','正在等待课程服务器回答…');bottom();
 const next=[...messages,{role:'user',content:text}];
 try{
  const r=await askAgent(next,{session,version:'dev'});
  messages=[...next,{role:'assistant',content:r.reply}];
  wait.innerHTML=renderReply(r.reply)+refs(r.reply)+'<div class="small"></div>';
  wait.lastElementChild.textContent=['AI 生成',r.latency_ms!=null?(r.latency_ms/1000).toFixed(1)+' 秒':'',r.quota?.calls_left!=null?'今日剩余 '+r.quota.calls_left+' 次':''].filter(Boolean).join(' · ');
 }catch(e){
  q.value=text;wait.className='msg err';wait.textContent='发送失败 · '+e.message+'。问题已保留，可编辑后再试。';
  const b=document.createElement('button');b.textContent='重试';b.onclick=()=>{q.value=text;ask()};wait.append(b);
 }finally{
  busy=false;$('send').disabled=$('reset').disabled=q.readOnly=false;
  if(!$('chat').hidden){q.focus({preventScroll:true});bottom()}
 }
}
$('f').onsubmit=e=>{e.preventDefault();ask()};
q.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();$('f').requestSubmit()}};
$('reset').onclick=()=>{
 if((log.children.length||q.value)&&!confirm('清空本页对话和草稿？课程服务器的记录会保留。'))return;
 log.replaceChildren();messages=[];session=newSession();q.value='';$('welcome').hidden=false;location.hash='chat';route();q.focus();
};
const presets={off:[1,2,0,0],on:[3,2,1,1]};
$('sliders').innerHTML=['显著性 S','查看努力 EF','变化期望 EX','任务价值 V'].map(n=>'<label>'+n+'　<b></b><input type="range" min="0" max="3" step="1"></label>').join('');
const sliders=[...document.querySelectorAll('#sliders input')];
function updateLab(){
 const v=sliders.map(i=>+i.value);
 for(const id in presets)$(id).setAttribute('aria-pressed',String(v)===String(presets[id]));
 sliders.forEach(i=>i.previousElementSibling.textContent=i.value);
 const score=Math.max(0,v[0]-v[1]+v[2]+v[3]),total=14+score;
 const percent=s=>(s/total*100).toFixed(1)+'%';
 $('bars').innerHTML=['前方道路','后视镜','车速表','导航屏','手机'].map((name,i)=>{
 const value=percent([7,2,2,3,score][i]);
 return '<div class="bar">'+name+'<div class="track"><div style="width:'+value+'"></div></div><b>'+value+'</b></div>'}).join('');
 $('explain').textContent='手机得分 '+score+'，道路得分仍为 7。道路占比为 7 ÷ '+total+' ≈ '+percent(7)+'。调整下方手机参数，观察其他区域的占比。';
 $('discuss').onclick=()=>prefill('SEEV 课堂算例中，手机的 S、EF、EX、V 依次为 '+v.join('、')+'，道路占比为 '+percent(7)+'。能据此推断我能不能注意到路况变化吗？');
}
function preset(id){sliders.forEach((s,i)=>s.value=presets[id][i]);updateLab()}
$('off').onclick=()=>preset('off');$('on').onclick=()=>preset('on');$('sliders').oninput=updateLab;preset('off');
$('labsource').innerHTML=refs('[W05.34][W05.42][W05.69]');
window.onhashchange=route;route();
