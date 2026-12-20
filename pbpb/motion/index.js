"use strict";
// DesignBookmark Motion references: /motion/step-progress, /motion/tab-pill, /motion/range-slider.
// Original implementation for the existing LHC rail and native range input.
const motion=(()=>{
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const timing={pan:540,enter:210,draw:420,handle:170,shift:5,ease:"cubic-bezier(.22,.65,.2,1)"};
  const springs={lead:{k:610,d:47},trail:{k:290,d:34},line:{k:360,d:36}};
  const pending=new Map(),marks=new Map();
  let halted=false;
  function cancel(el){
    const active=pending.get(el);
    if(active){active.cancel();pending.delete(el)}
  }
  function refresh(){
    if(reduced.matches||halted)for(const el of pending.keys())cancel(el);
  }
  reduced.addEventListener("change",refresh);
  function animate(el,frames,duration,easing="linear"){
    cancel(el);
    if(halted||reduced.matches||!el.animate)return;
    const anim=el.animate(frames,{duration,easing});
    pending.set(el,anim);
    anim.onfinish=()=>{if(pending.get(el)===anim)pending.delete(el)};
  }
  // Unit-mass, nearly critically damped: avoid bounce across adjacent labels.
  function response(s,t){
    const r=s.d/2, w=Math.sqrt(s.k-r*r);
    return 1-Math.exp(-r*t)*(Math.cos(w*t)+(r/w)*Math.sin(w*t));
  }
  // Camera coordinates and the leader share one clock. Retarget from the
  // currently displayed frame, including during rapid step changes.
  function camera(){
    let start,from,to,frame;
    function aim(target){
      from=frame||target;
      to=target;
      start=performance.now();
    }
    function sample(now){
      if(frame===to)return {frame,progress:1};
      const u=halted||reduced.matches||from===to?1:Math.min(1,Math.max(0,(now-start)/timing.pan));
      const f=u*u*(3-2*u);
      frame=to.map((v,i)=>from[i]+(v-from[i])*f);
      if(u===1)frame=to;
      return {frame,progress:u};
    }
    return {aim,sample};
  }
  function mark(root,selected,rail=false,snap=false){
    let el=marks.get(root);
    if(!el){
      el=document.createElement("i");
      el.className=rail?"travel":"underline";
      el.setAttribute("aria-hidden","true");root.append(el);
      marks.set(root,el);snap=true;
    }
    const box=root.getBoundingClientRect();
    if(!box.width){cancel(el);el.hidden=true;return}
    if(el.hidden)snap=true;
    el.hidden=false;
    const old=el.getBoundingClientRect(), target=selected.getBoundingClientRect();
    const prev=old.left-box.left, last=prev+old.width;
    let a=target.left-box.left, b=a+target.width;
    if(rail){
      const first=root.querySelector("u").getBoundingClientRect();
      a=first.left-box.left+first.width/2;
      b=target.left-box.left+target.width/2;
      el.style.top=(first.top-box.top+first.height/2-1)+"px";
    }
    const place=(start,end)=>"translateX("+start+"px) scaleX("+Math.max(0,end-start)+")";
    const final=place(a,b);
    el.style.transform=final;
    if(snap||reduced.matches||halted){cancel(el);return}
    if(Math.abs(a-prev)+Math.abs(b-last)<.25)return;
    const forward=a>prev;
    const left=rail?springs.line:forward?springs.trail:springs.lead;
    const right=rail?springs.line:forward?springs.lead:springs.trail;
    const frames=Array.from({length:27},(_,i)=>{
      if(i===26)return {transform:final};
      const t=i/26*timing.draw/1000;
      return {transform:place(rail?a:prev+(a-prev)*response(left,t),last+(b-last)*response(rail?springs.line:right,t))};
    });
    animate(el,frames,timing.draw);
  }
  function enter(el){
    animate(el,[{opacity:.57,transform:"translateY("+timing.shift+"px)"},{opacity:1,transform:"translateY(0)"}],timing.enter,timing.ease);
  }
  function bindRange(el){
    const release=()=>el.removeAttribute("data-grab");
    el.addEventListener("pointerdown",e=>{
      if(halted||reduced.matches)return;
      el.dataset.grab="";el.setPointerCapture(e.pointerId);
    });
    for(const ev of ["pointerup","lostpointercapture","pointercancel","blur"])el.addEventListener(ev,release);
    el.style.setProperty("--grip",timing.handle+"ms "+timing.ease);
  }
  function pause(flag){
    halted=flag;document.documentElement.toggleAttribute("data-paused",flag);refresh();
  }
  return {reduced,mark,enter,pause,bindRange,camera};
})();
