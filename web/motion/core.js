// The article player and the standalone PbPb simulator load this file after
// pbpb/shared.js, which owns the canvas, typography and active theme.
const frac = x => x-Math.floor(x);
const stageDuration = .72;
function stageProgress(position){
  return clamp(frac(position)/stageDuration,0,1);
}

function ease(x){
  const t=clamp(x,0,1);
  return t*t*(3-2*t);
}

function orbit(c,x,y,a,b,color,width=1,dash=[]){
  if(dash.length)c.setLineDash(dash);
  c.beginPath();
  c.ellipse(x,y,a,b,0,0,tau);
  c.strokeStyle=color;c.lineWidth=width;c.stroke();
  if(dash.length)c.setLineDash([]);
}

function strokePath(c,points,color=ink.line,width=1,dash=[]){
  if(points.length<2)return;
  if(dash.length)c.setLineDash(dash);
  traced(c,points,color,width);
  if(dash.length)c.setLineDash([]);
}

// Interpolate along the model's path coordinate rather than along array
// indices. A change in simulation step size must not change playback speed.
function pointOnTrack(points,distance){
  let lo=0,hi=points.length-1;
  if(distance<=points[lo].s)return points[lo];
  if(distance>=points[hi].s)return points[hi];
  while(hi-lo>1){
    const i=(lo+hi)>>1;
    if(points[i].s<distance)lo=i;else hi=i;
  }
  const a=points[lo],b=points[hi],u=(distance-a.s)/(b.s-a.s);
  return {s:distance,x:mix(a.x,b.x,u),y:mix(a.y,b.y,u),z:mix(a.z,b.z,u),r:mix(a.r,b.r,u)};
}

// The same logical units, text size and backing resolution on every lab plate.
function labPlate(canvas){
  const w=Math.max(248,canvas.getBoundingClientRect().width);
  return {w,c:drawing(canvas,w,284)?.context};
}
function motionKit(c,stage=0,t=1){
  const text=(value,x,y,color=ink.muted,align='left',bold=false,size=12)=>
    label(c,String(value),x,y,{color,align,bold,size});
  const phase=i=>stage>i?1:stage===i?t:0;
  const at=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)];
  const path=(points,col,d,dash)=>strokePath(c,points,col,d,dash);
  const seg=(a,b,col,d,dash)=>path([a,b],col,d,dash);
  const dot=(p,col,d=3)=>disc(c,...p,d,col);
  const ellipse=(p,rx,ry,col,d=1,dash)=>orbit(c,...p,rx,ry,col,d,dash);
  const ring=(p,r,col,d,dash)=>ellipse(p,r,r,col,d,dash);
  function bar(x,y,w,h,col,alpha=1){
    const opacity=c.globalAlpha;
    c.globalAlpha=opacity*alpha;
    c.fillStyle=col;c.fillRect(x,y,w,h);
    c.globalAlpha=opacity;
  }
  function whisker(x,y,r,col){
    seg([x-r,y],[x+r,y],col,1.8);
    for(const edge of [x-r,x+r])seg([edge,y-5],[edge,y+5],col,1.5);
  }
  function vector(a,b,col,u=1,d=2,size=6,dash=[]){
    const p=at(a,b,u);
    seg(a,p,col,d,dash);
    const dx=p[0]-a[0],dy=p[1]-a[1];
    if(Math.hypot(dx,dy)>size*.6)arrow(c,...p,Math.atan2(dy,dx),col,size);
    return p;
  }
  function cross([x,y],col,d=4){
    seg([x-d,y-d],[x+d,y+d],col,1.6);
    seg([x-d,y+d],[x+d,y-d],col,1.6);
  }
  function sweep(points,project,col,u=1,d=2,dash=[]){
    if(!points.length||u<=0)return null;
    // A track has physical arc parameters. A chart wire has only screen
    // coordinates, so use its pixel length, never its vertex count.
    const first=points[0],last=points.at(-1);
    let line;
    if(u<1&&Number.isFinite(first.s)&&last.s>first.s){
      const s=mix(first.s,last.s,u);
      line=[];
      for(const p of points){
        if(p.s>=s)break;
        line.push(project(p));
      }
      line.push(project(pointOnTrack(points,s)));
    }else line=points.map(project);
    if(u<1&&line.length>1&&!Number.isFinite(first.s)){
      const steps=[0];
      for(let i=1;i<line.length;i++){
        const [x,y]=line[i],p=line[i-1];
        steps.push(steps[i-1]+Math.hypot(x-p[0],y-p[1]));
      }
      const length=u*steps.at(-1);
      let i=1;
      while(i<steps.length-1&&steps[i]<length)i++;
      line[i]=at(line[i-1],line[i],(length-steps[i-1])/(steps[i]-steps[i-1]||1));
      line.length=i+1;
    }
    const head=line.at(-1);
    path(line,col,d,dash);
    if(u<1)particle(c,...head,d+1.5,col);
    return head;
  }
  return {text,phase,at,path,seg,dot,ring,ellipse,vector,cross,bar,whisker,sweep};
}
