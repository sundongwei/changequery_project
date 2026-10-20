'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const zh = {
    skip:'跳至正文',navOverview:'概览',navDemo:'案例',navMethod:'方法',navResults:'结果',eyebrow:'光学–SAR · 有空间依据的灾害理解',
    title:'结合光学与 SAR 影像，解读复合灾害中的建筑损伤',exploreDemo:'探索案例',repository:'项目仓库',
    overviewTitle:'概览',overviewText:'ChangeQuery 利用 UG-BDF 融合灾前光学与灾后 SAR 影像，回答建筑损伤问题。DamageQuery 从损伤掩膜生成场景概述、区域计数与旋转框定位的监督信息。',imagePairs:'光学–SAR 配对影像',qaPairs:'问答对',scenarios:'灾害场景',damageClasses:'建筑损伤类别',
    demoTitle:'提问、对照、查看证据。',summaryTask:'损伤概述',regionalTask:'区域描述',localizationTask:'坐标定位',caseLabel:'影像对',preImage:'灾前 · 光学影像',postImage:'灾后 · SAR 影像',reference:'参考标注',prediction:'模型预测',viewStill:'查看原始展示图',modelAnswer:'模型回答',referenceAnswer:'参考答案',demoNote:'已有无损伤场景演示，含无建筑样例。',inspectAnswers:'对照模型预测与参考答案',pauseVideo:'暂停',
    methodTitle:'方法',step1Title:'双向对齐',step1Text:'双向交叉注意力提取光学–SAR 差异。',step2Title:'自适应融合',step2Text:'逐词元路由调节两条更新路径。',step3Title:'门控残差',step3Text:'注入融合更新，保留原始模态上下文。',fusionDetail:'UG-BDF 细节',
    datasetTitle:'DamageQuery',zonesTitle:'五个空间区域',zonesText:'上 · 中 · 下 · 左 · 右',classesTitle:'三种建筑状态',intact:'完好',damaged:'受损',destroyed:'摧毁',eventsTitle:'三类场景',eventsText:'自然灾害 · 人为灾害 · 冲突',datasetExamples:'查看数据集样例',
    resultsTitle:'实验结果',resultsIntro:'Qwen3.5-9B · 2,145 对测试影像 · 6,435 个单轮问题',counting:'区域建筑计数',countAccuracy:'计数字段准确率',comparison:'模型对比',structured:'结构化评估',ablation:'组件消融',comparisonContext:'6,435 个问题 · 单位为 %',structuredContext:'数值与空间评估',ablationContext:'Micro-F1 @ IoU 0.50',method:'方法',task:'任务',metric:'指标',score:'得分',variant:'变体',
    citationTitle:'引用',copyCitation:'复制 BibTeX',viewValues:'查看完整数值',pauseResults:'暂停轮播'
  };
  const en = new Map([...document.querySelectorAll('[data-i18n]')].map(el => [el,el.innerHTML]));
  const state = {lang:'en',task:'damage_summary',scene:'test-0',answer:'prediction'};
  const comparisons = [['LLaVA-NeXT-Interleave',10.13,14.08,45.11],['LLaVA-OneVision',9.71,13.30,46.07],['InternVL3',10.62,12.19,50.46],['Idefics2',14.15,12.10,48.00],['Qwen2.5-VL',20.11,28.61,51.19],['CCExpert',10.55,13.00,50.68],['TEOChat',8.16,9.21,46.22],['RSCC',10.67,13.71,47.21],['DeltaVLM',23.87,33.10,54.84],['ChangeVG',33.39,40.13,58.09],['Qwen3.5-VL (Baseline)',59.96,56.56,84.41],['ChangeQuery',69.74,65.30,94.19]];
  const ablations = [
    ['w/o bidirectional attention','移除双向注意力',69.02,64.63,93.20,42.23],
    ['w/o uncertainty routing','移除不确定性路由',68.80,64.39,92.33,40.82],
    ['w/o dual path','移除双路径',69.30,64.97,93.80,42.87],
    ['Direct concatenation','直接拼接',69.45,65.15,94.17,42.50],
    ['w/o gated residual','移除门控残差',69.15,64.82,93.17,36.40],
    ['Full ChangeQuery','完整 ChangeQuery',69.74,65.30,94.19,44.01]
  ];
  const structured = [
    ['Damage summary','损伤概述','Severity accuracy','损伤等级准确率','83.59%'],
    ['Damage summary','损伤概述','Severity macro-F1','损伤等级 macro-F1','19.01%'],
    ['Damage summary','损伤概述','Ratio MAE (parsed subset)','比例 MAE（成功解析子集）','10.63 pp'],
    ['Damage summary','损伤概述','Ratio parsing coverage','比例解析覆盖率','57.44%'],
    ['Regional description','区域描述','Count-field accuracy','计数字段准确率','88.58%'],
    ['Regional description','区域描述','All 15 fields correct','全部 15 个字段正确率','46.99%'],
    ['Localization','坐标定位','Parsing coverage','坐标解析覆盖率','99.02%'],
    ['Localization','坐标定位','Class-count accuracy','类别计数准确率','69.60%'],
    ['Localization','坐标定位','All class counts correct','全部类别计数正确率','54.05%'],
    ['Localization','坐标定位','Micro-F1 @ IoU 0.25','Micro-F1 @ IoU 0.25','57.78%'],
    ['Localization','坐标定位','Micro-F1 @ IoU 0.50','Micro-F1 @ IoU 0.50','44.01%'],
    ['Localization','坐标定位','Macro-F1 @ IoU 0.50','Macro-F1 @ IoU 0.50','28.96%'],
    ['Localization','坐标定位','Mean IoU (matched boxes)','平均 IoU（成功匹配框）','62.05%']
  ];
  const bi = (english,chinese) => state.lang === 'zh' ? chinese : english;
  const current = () => window.SAMPLES.find(s => s.task_type === state.task && s.scene === state.scene);
  const resultsShowcase = window.createResultsShowcase({comparisons,structured,ablations,getLanguage:()=>state.lang});
  function renderTables(){
    function addRow(target,values,ours=false){
      const tr=document.createElement('tr');if(ours)tr.className='ours';
      values.forEach((v,i)=>{const td=document.createElement(i===0?'th':'td');if(i===0){td.scope='row';td.style.cssText='background:inherit;border-top:0;font-size:12px;color:inherit;text-align:left;font-weight:inherit';}td.textContent=typeof v==='number'?v.toFixed(2):v;tr.append(td);});target.append(tr);
    }
    $('comparison-rows').replaceChildren();comparisons.forEach((r,i)=>addRow($('comparison-rows'),r,i===comparisons.length-1));
    $('ablation-rows').replaceChildren();ablations.forEach((r,i)=>addRow($('ablation-rows'),[bi(r[0],r[1]),...r.slice(2)],i===ablations.length-1));
    $('structured-rows').replaceChildren();structured.forEach(r=>addRow($('structured-rows'),[bi(r[0],r[1]),bi(r[2],r[3]),r[4]]));
  }
  function boxes(text){
    const match=text.match(/\[\[.*?\]\]/s);if(!match)return [];
    try{return JSON.parse(match[0]).filter(b=>Array.isArray(b)&&b.length>=5&&b.slice(0,5).every(Number.isFinite));}catch{return [];}
  }
  function drawBoxes(){
    const sample=current(),svg=$('box-overlay');svg.replaceChildren();
    const sets=[['gt',boxes(sample.gt),'#17a8df',false,$('show-gt').checked],['pred',boxes(sample.prediction),'#f5b52d',true,$('show-pred').checked]];
    for(const [kind,list,color,dashed,visible] of sets){
      $(kind+'-count').textContent=`(${list.length})`;
      if(!visible||state.task!=='coordinate_localization')continue;
      for(const [cx,cy,w,h,deg] of list){
        const rad=deg*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad);
        const points=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([x,y])=>`${((cx+x*c-y*s)*256).toFixed(3)},${((cy+x*s+y*c)*256).toFixed(3)}`).join(' ');
        const poly=document.createElementNS('http://www.w3.org/2000/svg','polygon');poly.setAttribute('points',points);poly.setAttribute('fill','none');poly.setAttribute('stroke',color);poly.setAttribute('stroke-width','1.5');if(dashed)poly.setAttribute('stroke-dasharray','5 3');svg.append(poly);
      }
    }
  }
  function renderAnswer(){
    const sample=current(),target=$('answer');target.replaceChildren();target.classList.toggle('coordinates',state.task==='coordinate_localization');
    const text=sample[state.answer];
    text.split('\n').forEach(line=>{const p=document.createElement('p');line.split(/(\*\*.*?\*\*)/g).forEach(part=>{if(part.startsWith('**')&&part.endsWith('**')){const b=document.createElement('strong');b.textContent=part.slice(2,-2);p.append(b);}else p.append(document.createTextNode(part));});target.append(p);});
    target.scrollTop=0;
    document.querySelectorAll('[data-answer]').forEach(b=>{const active=b.dataset.answer===state.answer;b.setAttribute('aria-selected',active);b.tabIndex=active?0:-1;});
    $('answer-panel').setAttribute('aria-labelledby',state.answer==='gt'?'answer-reference':'answer-prediction');
  }
  function renderDemo(){
    const samples=window.SAMPLES.filter(s=>s.task_type===state.task);
    if(!samples.some(s=>s.scene===state.scene))state.scene=samples[0].scene;
    const sample=current();
    $('case-buttons').replaceChildren();samples.forEach(s=>{const b=document.createElement('button');b.textContent=String(Number(s.scene.split('-')[1])+1).padStart(2,'0');b.setAttribute('aria-pressed',s.scene===state.scene);b.setAttribute('aria-label',bi('Image pair ','影像对 ')+b.textContent);b.addEventListener('click',()=>{state.scene=s.scene;renderDemo();});$('case-buttons').append(b);});
    $('question').textContent=sample.question;$('pre-image').src=sample.pre;$('post-image').src=sample.post;
    const video=$('demo-video'),videoSource=sample.video+'?v=h264';
    if(video.getAttribute('src')!==videoSource){
      video.muted=true;video.defaultMuted=true;video.loop=true;video.autoplay=true;video.playsInline=true;video.poster=sample.still;video.src=videoSource;video.play().catch(updatePlayback);
    }
    video.setAttribute('aria-label',bi('Recorded ChangeQuery inference showcase','已有 ChangeQuery 推理演示'));
    updatePlayback();
    document.querySelectorAll('[data-task]').forEach(b=>{const active=b.dataset.task===state.task;b.setAttribute('aria-selected',active);b.tabIndex=active?0:-1;if(active)$('demo-panel').setAttribute('aria-labelledby',b.id);});
    $('box-controls').hidden=state.task!=='coordinate_localization';
    drawBoxes();renderAnswer();
  }
  function setLanguage(lang){
    state.lang=lang==='zh'?'zh':'en';document.documentElement.lang=state.lang==='zh'?'zh-CN':'en';
    for(const [el,original] of en){el.innerHTML=state.lang==='zh'?(zh[el.dataset.i18n]||original):original;}
    $('language').innerHTML=state.lang==='zh'?'EN <span aria-hidden="true">↗</span>':'中文 <span aria-hidden="true">↗</span>';
    $('language').setAttribute('aria-label',bi('Switch to Chinese','Switch to English'));document.title=bi('ChangeQuery: Grounded Optical–SAR Disaster Understanding','ChangeQuery：光学–SAR 建筑损伤理解');
    try{localStorage.setItem('changequery-language',state.lang);}catch{}
    renderTables();resultsShowcase.render();renderDemo();
  }
  function showImage(src,caption){
    const image=document.createElement('img');image.src=src;image.alt=caption;$('media-content').replaceChildren(image);$('media-caption').textContent=caption;$('media-dialog').showModal();
  }
  function closeMedia(){$('media-content').replaceChildren();}
  function updatePlayback(){
    const paused=$('demo-video').paused,button=$('toggle-playback');
    button.textContent=paused?bi('Play','播放'):bi('Pause','暂停');button.setAttribute('aria-pressed',String(paused));
  }
  document.querySelectorAll('[data-zoom]').forEach(b=>b.addEventListener('click',()=>showImage(b.dataset.zoom,b.dataset.caption)));
  $('view-still').addEventListener('click',()=>showImage(current().still,current().id));
  $('toggle-playback').addEventListener('click',()=>{const v=$('demo-video');if(v.paused)v.play().catch(updatePlayback);else v.pause();});
  $('demo-video').addEventListener('play',updatePlayback);$('demo-video').addEventListener('pause',updatePlayback);
  $('close-dialog').addEventListener('click',()=>$('media-dialog').close());
  $('media-dialog').addEventListener('close',closeMedia);
  $('media-dialog').addEventListener('click',e=>{if(e.target===$('media-dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();}});
  document.querySelectorAll('[data-task]').forEach(b=>b.addEventListener('click',()=>{state.task=b.dataset.task;renderDemo();}));
  document.querySelectorAll('[data-answer]').forEach(b=>b.addEventListener('click',()=>{state.answer=b.dataset.answer;renderAnswer();}));
  $('show-gt').addEventListener('change',drawBoxes);$('show-pred').addEventListener('change',drawBoxes);
  document.querySelectorAll('[role=tablist]').forEach(list=>list.addEventListener('keydown',e=>{
    const tabs=[...list.querySelectorAll('[role=tab]')],i=tabs.indexOf(document.activeElement);if(i<0)return;
    let next;if(e.key==='ArrowRight')next=(i+1)%tabs.length;else if(e.key==='ArrowLeft')next=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=tabs.length-1;else return;
    e.preventDefault();tabs[next].click();tabs[next].focus();
  }));
  $('language').addEventListener('click',()=>setLanguage(state.lang==='en'?'zh':'en'));
  let toastTimer;
  function toast(text){clearTimeout(toastTimer);$('toast').textContent=text;$('toast').classList.add('show');toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2200);}
  $('copy-citation').addEventListener('click',async()=>{
    const text=$('citation').textContent;let copied=false;
    try{await navigator.clipboard.writeText(text);copied=true;}catch{
      const field=document.createElement('textarea');field.value=text;field.style.cssText='position:fixed;left:-9999px';document.body.append(field);field.select();try{copied=document.execCommand('copy');}catch{}field.remove();
    }
    toast(copied?bi('BibTeX copied','已复制 BibTeX'):bi('Select the citation and copy it manually','请选中引用内容后手动复制'));
  });
  if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting)document.querySelectorAll('.topbar nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+e.target.id));},{rootMargin:'-15% 0px -65% 0px'});['overview','explore','method','results'].forEach(id=>observer.observe($(id)));}
  let initial='en';try{initial=new URLSearchParams(location.search).get('lang')||localStorage.getItem('changequery-language')||'en';}catch{}setLanguage(initial);
})();
