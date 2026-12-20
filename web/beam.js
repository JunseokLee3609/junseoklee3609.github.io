// One instrument, one map and one simulation clock for the selected beam stage.
function beamController(keys, activate, redraw) {
  const tabs=Array.from(document.querySelectorAll('.beam-nav [role=tab]'));
  const panel=byId('beam-panel'), canvas=byId('ionMap'), toggle=byId('overview');
  const title=panel.querySelector('.experiment strong');
  const notes=Array.from(panel.querySelectorAll('[data-step]'));
  const journey=[...ions,leadDump];
  let stage=-1, overview=false, diagramState, mapPoint=null, frozen;

  // The standalone map registers a destination for each painted label and orbit.
  // Capture the drawing transform, so the hit areas follow the animated camera.
  const hits=[];
  const inspect={
    begin(){hits.length=0;}, finish(){},
    region(c,path,label,body,action){
      const shape=new Path2D();
      shape.addPath(path,c.getTransform());
      hits.push({shape,label,action});
    },
    circle(c,x,y,r,...target){
      const path=new Path2D(); path.arc(x,y,r,0,tau);
      inspect.region(c,path,...target);
    },
    box(c,x,y,w,h,...target){
      const path=new Path2D(); path.rect(x,y,w,h);
      inspect.region(c,path,...target);
    }
  };
  function hit(e){
    const box=canvas.getBoundingClientRect();
    const x=(e.clientX-box.left)*canvas.width/box.width;
    const y=(e.clientY-box.top)*canvas.height/box.height;
    const c=canvas.getContext('2d');
    c.save(); c.resetTransform();
    const result=hits.findLast(item=>c.isPointInPath(item.shape,x,y));
    c.restore();
    return result;
  }
  canvas.onpointermove=e=>{
    const item=hit(e);
    canvas.style.cursor=item?'pointer':'';
    canvas.title=item?.label||'';
  };
  canvas.onclick=e=>hit(e)?.action(e);
  const stepNumber=i=>String(i+1).padStart(2,'0');
  const experimentStep=()=>8, detail=false, sitePhotos={key:()=>null};
  function go(i){navigate(i);}

  /* PbPb map */

  function focus(){
    leadMap.resetZoom();
    const map=leadMap.focus(stage,stage===9?6:5,overview,mapPoint);
    const name=overview?'CERN · LHC':stage<6?'Meyrin · 주입기':stage===8?'CMS · IP5':stage===9?'P6 · 빔 추출':map.title;
    byId('location').textContent=name;
    canvas.setAttribute('aria-label',title.textContent+' · '+name);
    byId('mapNote').textContent=stage===9?'P6는 남은 빔을 링 밖으로 꺼내는 지점이다. 흡수체까지의 경로는 실제 축척과 다르다.':map.note;
    toggle.textContent=overview?'선택 확대':'LHC 전체 지도';
    toggle.setAttribute('aria-pressed',String(overview));
  }
  function select(i){
    stage=i;
    tabs.forEach((tab,j)=>{
      tab.setAttribute('aria-selected',String(i===j));
      tab.tabIndex=i===j?0:-1;
      notes[j].hidden=i!==j;
    });
    panel.setAttribute('aria-labelledby',keys[i]);
    title.textContent=notes[i].dataset.title;
    title.closest('figure').setAttribute('aria-label',title.textContent);
    overview=false;
    focus();
  }
  function navigate(i){
    if(stage===i){
      if(overview){overview=false;focus();redraw();}
      return;
    }
    history.pushState(null,'','#'+keys[i]);
    activate(keys[i]);
  }
  function restore(){
    const i=keys.indexOf(location.hash.slice(1));
    const next=i<0?0:i;
    if(next!==stage)activate(keys[next]);
  }
  window.addEventListener('hashchange',restore);
  window.addEventListener('popstate',restore);
  tabs.forEach((tab,i)=>{
    tab.onclick=e=>{
      if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
      e.preventDefault();
      navigate(i);
    };
    tab.onkeydown=e=>{
      const n=tabs.length;
      const next={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1,' ':i}[e.key];
      if(next===undefined)return;
      e.preventDefault();
      tabs[next].focus({preventScroll:true});
      navigate(next);
    };
  });
  toggle.onclick=()=>{overview=!overview;focus();redraw();};
  for(const button of panel.querySelectorAll('[data-zoom]')){
    button.onclick=()=>{leadMap.zoomBy(Number(button.dataset.zoom));redraw();};
  }
  function draw(time,state,running){
    if(frozen!==!running){frozen=!running;motion.pause(frozen);}
    diagramState=state;
    leadMap.draw(time,performance.now());
  }
  return {select,draw};
}
