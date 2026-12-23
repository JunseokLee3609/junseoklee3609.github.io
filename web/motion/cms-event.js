// The same compact transverse section accompanies a plot, a local fit or a
// selection table. Only the viewport radius and highlighted systems vary.
const eventTraces=new WeakMap();
function cmsEventView(c,w,{radius,selected}){
  const origin=[w/2,142],scale=110/radius;
  const {dot,ring,sweep}=motionKit(c);
  const project=p=>[origin[0]+p.x*scale,origin[1]-p.y*scale];
  function clip(ctx){
    ctx.beginPath();
    ctx.arc(...origin,116,0,tau);
    ctx.clip();
  }
  cmsSection.backdrop(c,[w,radius,selected],bg=>{
    bg.save();
    clip(bg);
    cmsSection.paint(bg,'xy',{origin,scale,selected,context:true});
    bg.restore();
  });
  function mark(point,color,r=3,filled=true){
    dot(point,ink.surface,r+1.3);
    if(filled)dot(point,color,r);
    else ring(point,r,color,1.6);
  }
  // Keep only rays used on the previous frame. Playback changes the distance
  // along the trajectory, not the propagation itself. Sliders can replace it.
  const previous=eventTraces.get(c),current=new Map();
  eventTraces.set(c,current);
  function ray(input,color,u=1,{dash=[],hits=true,width=2,alpha=1}={}){
    const key=JSON.stringify(input);
    const trace=current.get(key)??previous?.get(key)??cmsGeometry.trace(input);
    current.set(key,trace);
    if(u<=0||alpha<=0)return trace;
    const {path,chambers}=trace;
    const distance=mix(path[0].s,path.at(-1).s,clamp(u,0,1));
    c.save();
    clip(c);
    c.globalAlpha*=alpha;
    sweep(path,project,color,u,width,dash);
    if(hits){
      for(const hit of trace.hits){
        if(hit.s>distance)break;
        mark(project(hit),color,clamp(scale*.021,1.1,2.1));
      }
      for(const hit of chambers){
        if(hit.s>distance)break;
        mark(project(hit),color,3.1);
      }
    }
    c.restore();
    return trace;
  }
  mark(origin,ink.white,2);
  return {origin,scale,project,mark,ray};
}
