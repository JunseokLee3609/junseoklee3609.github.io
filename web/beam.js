// One instrument, one map and one simulation clock for the selected beam stage.
function beamController(keys, activate, redraw) {
  const tabs=Array.from(document.querySelectorAll('.beam-nav [role=tab]'));
  const panel=byId('beam-panel'), canvas=byId('ionMap'), toggle=byId('overview');
  const title=panel.querySelector('.experiment strong');
  const notes=Array.from(panel.querySelectorAll('[data-step]'));
  const journey=[...ions,leadDump];
  const extras=Array.from(panel.querySelectorAll('[data-beam-extra]'));
  const photos=new Map(Array.from(panel.querySelectorAll('[data-beam-photo]'),
    node=>[node.dataset.beamPhoto,node]));
  const preview=panel.querySelector('.beam-map-preview');
  const beamCharts=panel.querySelectorAll('[data-beam-chart]');
  const picker=panel.querySelector('.beam-photo-picker');
  const site=picker.querySelector('[data-map-site]');
  const selectedPhoto=picker.querySelector('[data-map-site-photo]');
  for(const [key,figure] of photos){
    site.add(new Option(figure.querySelector('img').alt,key));
  }
  function choosePhoto(key){
    const photo=photos.get(key);
    site.value=photo ? key : '';
    selectedPhoto.replaceChildren();
    if(!photo)return;
    const view=photo.cloneNode(true);
    view.removeAttribute('data-beam-photo');
    view.hidden=false;
    selectedPhoto.append(view);
  }
  site.onchange=()=>choosePhoto(site.value);
  picker.hidden=false;
  const experimentPhotos={1:'ATLAS',2:'ALICE',5:'CMS',8:'LHCb'};
  const sitePhotos={
    key(i,p,point){
      if(point?.id)return experimentPhotos[point.id] ?? 'p'+point.id;
      if(point?.name==='TI2'||point?.name==='TI8')return point.name.toLowerCase();
      const id=journey[i].id;
      if(id==='foil')return 'linac';
      return id==='ip'?ports[p][0]:id;
    }
  };
  function showStagePhoto(i){
    if(i<0)return;
    const selected=sitePhotos.key(i,port);
    for(const [key,figure] of photos)figure.hidden=key!==selected;
    for(const chart of beamCharts)chart.hidden=!chart.dataset.beamChart.split(' ').includes(journey[i].id);
  }
  function showMapPhoto(key,e){
    const photo=photos.get(key);
    preview.hidden=!photo;
    if(!photo)return;
    if(preview.dataset.key!==key){
      preview.dataset.key=key;
      const img=photo.querySelector('img');
      preview.replaceChildren(img.cloneNode(),document.createTextNode(img.alt+' · © CERN'));
    }
    const box=canvas.getBoundingClientRect();
    preview.classList.toggle('at-bottom',e.clientY<box.top+box.height/2);
  }
  let stage=-1, overview=false, diagramState, mapPoint=null, frozen;

  // The standalone map registers a destination for each painted label and orbit.
  // Capture the drawing transform, so the hit areas follow the animated camera.
  const hits=[];
  const inspect={
    begin(){hits.length=0;}, finish(){},
    region(c,path,label,body,action,photo){
      const shape=new Path2D();
      shape.addPath(path,c.getTransform());
      hits.push({shape,label,action,photo});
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
    showMapPhoto(item?.photo,e);
    canvas.title=item&&!photos.has(item.photo)?item.label:'';
  };
  canvas.onpointerleave=()=>showMapPhoto(null);
  canvas.onclick=e=>{
    const item=hit(e);
    // The wiki has a CMS collision lesson only. Other IPs are photo stops.
    if(!['ATLAS','ALICE','LHCb'].includes(item?.photo))item?.action(e);
    choosePhoto(item?.photo);
    showMapPhoto(e.pointerType==='touch' ? null : item?.photo,e);
  };
  const stepNumber=i=>String(i+1).padStart(2,'0');
  const experimentStep=()=>8, detail=false;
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
    choosePhoto(null);
    showStagePhoto(i);
    showMapPhoto(null);
    tabs.forEach((tab,j)=>{
      tab.setAttribute('aria-selected',String(i===j));
      tab.tabIndex=i===j?0:-1;
      notes[j].hidden=i!==j;
      extras[j].hidden=i!==j;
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
    tab.onpointerenter=tab.onfocus=()=>showStagePhoto(i);
    tab.onpointerleave=tab.onblur=()=>showStagePhoto(stage);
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
