'use strict';
window.createResultsShowcase = ({comparisons,structured,ablations,getLanguage}) => {
  const $=id=>document.getElementById(id);
  const keys=['comparison','structured','ablation'];
  const panels=keys.map(k=>$(k+'-panel'));
  const charts=keys.map(k=>$(k+'-chart'));
  const tabs=[...document.querySelectorAll('[data-table]')];
  const dots=[...document.querySelectorAll('[data-result-dot]')];
  const root=$('results-showcase'),stage=$('results-stage'),tooltip=$('chart-tooltip');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const duration=12000;
  let index=0,autoplay=!motion.matches,visible=false,focused=false,timer=null,exitTimer=null,startTimer=null,animationFrame=null;
  const bi=(en,zh)=>getLanguage()==='zh'?zh:en;
  const namespace='http://www.w3.org/2000/svg';
  const palette={rouge:'#146b5c',meteor:'#678ba5',semantic:'#c99b49',neutral:'#9cafaa',mae:'#a77687'};
  function svgElement(tag,attrs={},content){
    const node=document.createElementNS(namespace,tag);
    Object.entries(attrs).forEach(([key,value])=>node.setAttribute(key,value));
    if(content!==undefined)node.textContent=content;
    return node;
  }
  function text(svg,x,y,label,attrs={}){
    const node=svgElement('text',{x,y,'text-anchor':'middle',class:'chart-label',...attrs});
    String(label).split('\n').forEach((line,i)=>node.append(svgElement('tspan',{x,dy:i?15:0},line)));
    svg.append(node);return node;
  }
  function tip(group,label,lines){
    const description=[label,...lines].join('\n');
    group.setAttribute('tabindex','0');group.setAttribute('role','img');group.setAttribute('aria-label',description.replaceAll('\n','; '));
    const show=(event)=>{
      tooltip.textContent=description;tooltip.hidden=false;
      const bounds=root.getBoundingClientRect(),mark=group.getBoundingClientRect();
      const x=event?.clientX??mark.x+mark.width/2,y=event?.clientY??mark.y;
      tooltip.style.left=Math.max(4,Math.min(x-bounds.left+12,root.clientWidth-tooltip.offsetWidth-6))+'px';
      tooltip.style.top=Math.max(0,y-bounds.top-tooltip.offsetHeight-10)+'px';
    };
    group.addEventListener('pointerenter',show);group.addEventListener('pointermove',show);group.addEventListener('pointerleave',()=>tooltip.hidden=true);
    group.addEventListener('focus',()=>show());group.addEventListener('blur',()=>tooltip.hidden=true);
  }
  function scaffold(container,label,legend=[]){
    container.replaceChildren();
    const legendRow=document.createElement('div');legendRow.className='chart-legend';
    legend.forEach(({label,color})=>{const item=document.createElement('span'),key=document.createElement('i');key.style.backgroundColor=color;item.append(key,document.createTextNode(label));legendRow.append(item);});
    container.append(legendRow);
    const scroll=document.createElement('div');scroll.className='chart-scroll';scroll.tabIndex=0;scroll.setAttribute('aria-label',label);
    const svg=svgElement('svg',{viewBox:'0 0 1080 400',width:1080,height:400,role:'group','aria-label':label});
    scroll.append(svg);container.append(scroll);return svg;
  }
  function plot(svg,{left,width,top=38,height=255,max=100,ticks=[0,25,50,75,100],rows,series,unit='%',labels=true,values=false,delay=0}){
    const baseline=top+height,groupWidth=width/rows.length;
    ticks.forEach(value=>{
      const y=baseline-value/max*height;
      svg.append(svgElement('line',{x1:left,y1:y,x2:left+width,y2:y,class:value===0?'chart-axis':'chart-grid'}));
      text(svg,left-10,y+4,value,{'text-anchor':'end',class:'chart-tick'});
    });
    svg.append(svgElement('line',{x1:left,y1:top,x2:left,y2:baseline,class:'chart-axis'}));
    text(svg,left,top-13,unit,{'text-anchor':'start',class:'chart-unit'});
    rows.forEach((row,i)=>{
      const center=left+(i+.5)*groupWidth;
      if(row.highlight)svg.append(svgElement('rect',{x:left+i*groupWidth+3,y:top-3,width:groupWidth-6,height:height+64,fill:'#edf5f0',rx:3,class:'chart-highlight'}));
      const group=svgElement('g',{'data-category':row.fullLabel||row.label});
      const barWidth=Math.min(series.length===1?40:16,groupWidth*.7/series.length),gap=series.length===1?0:4;
      const total=series.length*barWidth+(series.length-1)*gap;
      const entries=[];
      series.forEach((metric,j)=>{
        const value=row.values[j],barHeight=value/max*height,x=center-total/2+j*(barWidth+gap);
        const color=row.color||metric.color;
        const rect=svgElement('rect',{x,y:baseline-barHeight,width:barWidth,height:barHeight,fill:color,rx:1.5,class:'result-bar','data-value':value,'data-unit':unit,'data-metric':metric.label,style:`--bar-delay:${delay+i*65+j*90}ms`});
        group.append(rect);entries.push(`${metric.label}: ${Number(value).toFixed(2)}${unit==='%'?'%':' '+unit}`);
        if(values)text(svg,center,baseline-barHeight-10,Number(value).toFixed(2),{class:'chart-value',style:`--value-delay:${delay+i*65+2650}ms`});
      });
      svg.append(group);tip(group,row.fullLabel||String(row.label).replaceAll('\n',' '),entries);
      if(labels)text(svg,center,baseline+23,row.label,{class:row.highlight?'chart-label chart-focal':'chart-label'});
    });
  }
  function comparisonChart(){
    const series=[{label:'ROUGE-L',color:palette.rouge},{label:'METEOR',color:palette.meteor},{label:'ST5-SCS',color:palette.semantic}];
    const svg=scaffold(charts[0],bi('Model comparison, all scores in percent','模型对比，单位为百分比'),series);
    const short=['LLaVA-NeXT\nInterleave','LLaVA\nOneVision','InternVL3','Idefics2','Qwen2.5-VL','CCExpert','TEOChat','RSCC','DeltaVLM','ChangeVG','Qwen3.5-VL\nBaseline','ChangeQuery'];
    plot(svg,{left:46,width:1016,top:32,height:270,rows:comparisons.map((r,i)=>({label:short[i],fullLabel:r[0],values:r.slice(1),highlight:i===comparisons.length-1})),series});
  }
  function structuredChart(){
    const svg=scaffold(charts[1],bi('Structured evaluation: percentages and a separate percentage-point MAE axis','结构化评估：百分比指标及独立的 MAE 百分点刻度'));
    const row=(n,label,color)=>({label,fullLabel:bi(structured[n][0]+' · '+structured[n][2],structured[n][1]+' · '+structured[n][3]),values:[parseFloat(structured[n][4])],color});
    const heading=(x,label)=>text(svg,x,19,label,{class:'chart-subtitle'});
    heading(144,bi('Damage summary','损伤概述'));heading(365,bi('Regional counts','区域计数'));heading(693,bi('Localization','坐标定位'));heading(1009,bi('Ratio MAE ↓','比例 MAE ↓'));
    const common={top:56,height:246,values:true};
    plot(svg,{...common,left:38,width:212,rows:[row(0,bi('Severity\naccuracy','等级\n准确率')),row(1,bi('Severity\nmacro-F1','等级\nmacro-F1')),row(3,bi('Ratio\ncoverage','比例\n解析率'))],series:[{label:bi('Score','得分'),color:palette.meteor}]});
    plot(svg,{...common,left:290,width:150,rows:[row(4,bi('Count-field\naccuracy','计数字段\n准确率')),row(5,bi('All fields\ncorrect','全部字段\n正确率'))],series:[{label:bi('Score','得分'),color:palette.semantic}],delay:200});
    const locationRows=[row(6,bi('Parsing\ncoverage','坐标\n解析率')),row(7,bi('Class\ncount\naccuracy','类别计数\n准确率')),row(8,bi('All\ncounts\ncorrect','全部计数\n正确率')),row(9,'Micro-F1\n@0.25'),row(10,'Micro-F1\n@0.50'),row(11,'Macro-F1\n@0.50'),row(12,bi('Matched\nmean IoU','匹配框\n平均 IoU'))];
    plot(svg,{...common,left:488,width:410,rows:locationRows,series:[{label:bi('Score','得分'),color:palette.rouge}],delay:350});
    svg.append(svgElement('line',{x1:935,y1:37,x2:935,y2:354,class:'chart-separator'}));
    plot(svg,{...common,left:974,width:70,max:20,ticks:[0,5,10,15,20],unit:'pp',rows:[row(2,bi('Parsed\nsubset','成功解析\n子集'))],series:[{label:'MAE',color:palette.mae}],delay:700});
  }
  function ablationChart(){
    const svg=scaffold(charts[2],bi('UG-BDF ablations: rotated-box micro-F1 at IoU 0.50','UG-BDF 消融：IoU 0.50 下的旋转框 micro-F1'),[{label:'Micro-F1 @ IoU 0.50',color:palette.rouge}]);
    const labels=[bi('No bidirectional\nattention','移除双向\n注意力'),bi('No uncertainty\nrouting','移除不确定性\n路由'),bi('No dual\npath','移除\n双路径'),bi('Direct\nconcatenation','直接\n拼接'),bi('No gated\nresidual','移除\n门控残差'),bi('Full\nChangeQuery','完整\nChangeQuery')];
    plot(svg,{left:46,width:1016,top:32,height:270,max:50,ticks:[0,10,20,30,40,50],values:true,rows:ablations.map((r,i)=>({label:labels[i],fullLabel:bi(r[0],r[1]),values:[r[5]],highlight:i===ablations.length-1,color:i===ablations.length-1?palette.rouge:palette.neutral})),series:[{label:'Micro-F1',color:palette.rouge}]});
  }
  function canRotate(){return autoplay&&visible&&!focused&&!document.hidden&&!panels[index].querySelector('details[open]');}
  function schedule(){
    clearTimeout(timer);timer=null;
    const fill=$('results-progress-fill');fill.classList.remove('is-running');
    if(!canRotate())return;
    void fill.offsetWidth;fill.style.setProperty('--rotation-duration',duration+'ms');fill.classList.add('is-running');
    timer=setTimeout(()=>select((index+1)%keys.length),duration);
  }
  function controls(){
    tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;dots[i].setAttribute('aria-current',String(i===index));dots[i].setAttribute('aria-label',tab.textContent.trim());});
    $('results-position').textContent=String(index+1).padStart(2,'0')+' / 03';
    $('results-autoplay').textContent=autoplay?bi('Pause rotation','暂停轮播'):bi('Play rotation','自动轮播');
    $('results-autoplay').setAttribute('aria-label',autoplay?bi('Pause automatic results rotation','暂停结果自动轮播'):bi('Start automatic results rotation','开始结果自动轮播'));
    $('results-prev').setAttribute('aria-label',bi('Previous results panel','上一组结果'));$('results-next').setAttribute('aria-label',bi('Next results panel','下一组结果'));
  }
  function animate(){
    clearTimeout(startTimer);
    cancelAnimationFrame(animationFrame);
    charts[index].classList.remove('is-playing');
    void charts[index].offsetWidth;
    const selected=index;
    animationFrame=requestAnimationFrame(()=>{if(index===selected)charts[index].classList.add('is-playing');});
  }
  function select(next,replay=true){
    clearTimeout(exitTimer);clearTimeout(startTimer);tooltip.hidden=true;
    const old=index;index=(next+keys.length)%keys.length;
    panels.forEach((panel,i)=>{
      panel.classList.toggle('is-active',i===index);panel.classList.toggle('is-exiting',i===old&&i!==index);
      panel.setAttribute('aria-hidden',String(i!==index));panel.inert=i!==index;
      if(i!==index)panel.querySelector('details').open=false;
    });
    exitTimer=setTimeout(()=>panels.forEach(p=>p.classList.remove('is-exiting')),950);
    controls();
    if(replay){
      charts[index].classList.remove('is-playing');
      if(old!==index&&visible&&!motion.matches)startTimer=setTimeout(animate,900);
      else animate();
    }
    schedule();
  }
  tabs.forEach((tab,i)=>tab.addEventListener('click',()=>select(i)));
  dots.forEach((dot,i)=>dot.addEventListener('click',()=>select(i)));
  $('results-prev').addEventListener('click',()=>select(index-1));$('results-next').addEventListener('click',()=>select(index+1));
  $('results-autoplay').addEventListener('click',()=>{autoplay=!autoplay;controls();if(autoplay)animate();schedule();});
  root.addEventListener('pointerleave',()=>tooltip.hidden=true);
  root.addEventListener('focusin',event=>{focused=event.target.matches(':focus-visible');schedule();});
  root.addEventListener('keydown',()=>{focused=true;schedule();});
  root.addEventListener('focusout',event=>{if(!root.contains(event.relatedTarget)){focused=false;schedule();}});
  panels.forEach(p=>p.querySelector('details').addEventListener('toggle',schedule));
  document.addEventListener('visibilitychange',schedule);
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{const nowVisible=entries[0].isIntersecting&&entries[0].intersectionRatio>=.2;if(nowVisible&&!visible){visible=true;animate();}else visible=nowVisible;schedule();},{threshold:[0,.2]});observer.observe(stage);
  }else visible=true;
  return {render(){comparisonChart();structuredChart();ablationChart();select(index,visible);}};
};
