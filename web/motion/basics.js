// The calculation plate and CMS section read the same teaching event.
const drawBasics = (()=>{
  function silicon(c,w,s,stage,t){
    const {phase,text,seg,bar,dot,ring,path,cross,vector,at}=motionKit(c,stage,t);
    const {cyan:C,amber:A,ion:I,measurement:G,white:W,muted:M,line:L,rail:R,active:B}=ink;
    const edge=11,span=w-2*edge,cell=span/s.channels.length;
    const X=x=>w/2+cell*x/s.pitch,stripX=i=>X(s.channels[i].center),beam=X(s.simHit.x);
    const pass=phase(0),read=phase(1),group=phase(2),fit=ease(phase(3));
    const left=(v,y,col)=>text(v,edge,y,col,'left',true);
    const right=(v,y,col)=>text(v,w-edge,y,col,'right',true);
    left(`x = ${s.simHit.x} μm`,13,C);
    if(stage===0)right(`${s.simHit.energyKeV} keV`,13,W);
    else if(s.sharing)right('Δx = '+s.pitch+' μm',13,W);
    else right(`문턱 ${s.threshold} ADC`,13,A);

    // The sensor, channel amplitudes and reconstructed position share one x scale.
    bar(edge,37,span,58,B);
    bar(edge,34,span,4,L);
    for(let row=0;row<4;row++){
      for(let x=edge+6+row%2*6;x<w-edge-2;x+=12)dot([x,47+row*12],R,1.2);
    }
    const driftTime=s.sharing?read:pass;
    const collected=s.passage?0:ease((driftTime-.23)/.77);
    for(const ch of s.channels){
      const x=X(ch.center);
      bar(x-.34*cell,92,.68*cell,6,L);
      bar(x-.34*cell,92,.68*cell,6,I,collected*ch.share);
      seg([x,98],[x,104],L,2);
      text(ch.center,x,116,M,'center');
    }
    vector([beam,24],[beam,105],C,Math.min(1,pass/.44),1.8,5);
    for(let i=0;i<6;i++){
      const y=46+7.7*i,birth=.44*(y-24)/81;
      if(driftTime<birth)continue;
      const u=ease((driftTime-birth)/.55),spread=(i-2.5)/10;
      dot([beam,y],C,1.8);
      ring([beam+spread*48*u,mix(y,40,u)],1.7,I,1.1);
      if(s.passage){
        dot([beam-spread*48*u,mix(y,91,u)],C,2);
        continue;
      }
      for(const ch of s.channels){
        if(!ch.share)continue;
        const end=X(ch.center)+spread*cell;
        const drift=v=>[mix(beam,end,v*v),mix(y,91,v)];
        path(Array.from({length:9},(_,k)=>drift(u*k/8)),I+'40',1);
        dot(drift(u),I,3*Math.sqrt(ch.share));
      }
    }

    if(s.passage){
      const energy=s.simHit.energyKeV, pairs=s.pairs;
      const fraction=clamp((pass-.1)/.4,0,1);
      left('ΔE',149,W);
      right(energy+' keV',149,C);
      bar(edge,164,span,6,R);
      bar(edge,164,span*fraction,6,C);
      left('전자·정공',197,W);
      right(Math.round(pairs*fraction).toLocaleString('en-US')+'쌍',197,I);
      bar(edge,212,span,6,R);
      bar(edge,212,span*fraction,6,I);
      text('3.6 eV / pair',w/2,256,W,'center',true);
      return;
    }
    const base=202,Y=adc=>base-.65*adc;
    const sweep=s.sharing?0:ease((read-.22)/.78),cut=edge+span*sweep;
    const width=Math.min(.54*cell,58);
    seg([edge,base],[w-edge,base],L);
    for(const ch of s.channels){
      const x=X(ch.center),tested=x<=cut;
      const kept=s.digis.some(d=>d.strip===ch.strip);
      const value=collected*mix(ch.signal,ch.adc,ease(read/.22));
      const col=!tested?I:kept?G:R;
      if(value>0)bar(x-width/2,Y(value),width,base-Y(value),col,.8);
      if(tested&&!kept)cross([x,215],M,3.4);
      else text(Math.round(value),x,215,kept&&tested?G:W,'center',true);
    }
    if(s.sharing){
      text(s.split,w/2,256,W,'center',true);
      return;
    }
    if(sweep>0){
      const y=Y(s.threshold);
      seg([edge,y],[cut,y],A,1.7,[5,4]);
      if(sweep<1)dot([cut,y],A,3);
    }

    const cursor=edge+span*group;
    if(stage<2)seg([edge,238],[w-edge,238],R);
    if(stage===2&&group<1)seg([cursor,225],[cursor,238],L,1.4);
    if(stage===3){
      const lo=mix(beam,edge,fit),hi=mix(beam,w-edge,fit);
      seg([lo,250],[hi,250],R);
      for(const ch of s.channels){
        const x=X(ch.center);
        if(x>=lo&&x<=hi)seg([x,247],[x,253],L);
      }
      seg([beam,242],[beam,258],C,2);
    }
    for(const [i,cluster] of s.clusters.entries()){
      const a=stripX(cluster[0].strip)-cell*.34,b=stripX(cluster.at(-1).strip)+cell*.34;
      if(cursor<=a)continue;
      path([[a,226],[a,232],[Math.min(cursor,b),232]],G,1.7);
      if(cursor>=b)seg([b,232],[b,226],G,1.7);
      const target=[X(s.recHits[i].x),250];
      for(const d of cluster){
        const start=[stripX(d.strip),232];
        if(cursor<start[0])continue;
        const p=at(start,target,fit);
        if(fit>0)seg(start,p,G,1.3);
        dot(p,G,2+Math.sqrt(d.adc)/4);
      }
      if(fit===1)ring(target,6,G,1.5);
    }
    if(stage===0){
      left(`전자·정공 ${s.pairs}쌍`,268,I);
      right('신호 단위 ADC',268,W);
    }else if(stage<3){
      left(`Digi ${s.digis.length}개`,268,G);
      if(stage===1)right(`합 ${s.totalADC} ADC`,268,W);
      else right(`클러스터 ${s.clusters.length}개`,268,W);
    }else{
      left('RecHit',268,W);
      right(s.recHits.length?s.positions+' μm':'없음',268,s.recHits.length?G:M);
    }
  }

  function formats(c,w,s,stage,t){
    const {phase,text,seg,dot,bar,path,sweep,cross}=motionKit(c,stage,t);
    const {cyan:C,amber:A,measurement:G,white:W,muted:M,rail:R,line:L,active:B}=ink;
    const {source,row,index}=s,{rows,prefix}=source;
    const start=ease(phase(0)),mini=ease(phase(1)),nano=ease(phase(2)),link=ease(phase(3));
    const left=.44*w,right=w-8,span=right-left,mid=(left+right)/2;
    const color=source===s.collections[0]?C:A;
    const center=(v,x,y,col=M,b=false)=>text(v,x,y,col,'center',b);
    const end=(v,x,y,col=M,b=false)=>text(v,x,y,col,'right',b);
    text(['AOD','MiniAOD','NanoAOD','NanoAOD'][stage],9,15,W,'left',true);
    end(stage===0?source.aod:stage===1?source.mini:`n${prefix} = ${rows.length}`,right,15,W,true);

    // Array indices start over for each particle collection.
    let y=60;
    text('사건 후보',10,38,M);
    for(const collection of s.collections){
      for(const [i,p] of collection.rows.entries()){
        const active=p===row,col=active?color:M;
        if(active)bar(7,y-12,left-22,24,B);
        text(collection.name+' '+i,10,y,col,'left',active);
        end(p.pt+' GeV',left-18,y,col,active);
        if(active)sweep([[left-14,y],[left-3,y]],p=>p,color,start,2);
        y+=31;
      }
    }

    // The track moves into the selected PAT object. Only scalar cells move on to the table.
    const column=i=>left+span*(rows.length===1 ? .84 : .68+.22*i);
    if(nano<1){
      c.save();c.globalAlpha=1-ease(2*nano);
      const bottom=99+69*mini;
      for(const [x,d] of [[left,1],[right,-1]]){
        path([[x+6*d,32],[x,32],[x,bottom],[x+6*d,bottom]],row?color:L,1.5);
      }
      center(stage?`pat::${prefix}`:source.type,mid,46,W,true);
      if(row){
        const y=142-7*mini;
        center(source.track,mid,115-4*mini,color);
        seg([left+9,96],[left+9,y],L,1,[2,3]);
        for(const side of [-1,1,0]){
          if(side&&mini===1)continue;
          const track=Array.from({length:17},(_,i)=>{
            const u=i/16*(side?1-mini:1);
            return [left+9+u*(span-18),y-5*Math.sin(u*Math.PI)+side*(4+6*u)];
          });
          if(side)path(track,R,1.3);
          else{
            sweep(track,p=>p,color,start,2);
            for(let i=0;i<=16*start;i+=4)dot(track[i],color,2.3);
          }
        }
        center(mini<.5?source.tracks:'보존한 트랙',mid,161-7*mini,M);
      }else center(index+'번 없음',mid,76,A,true);
      c.restore();
    }
    if(nano>.5){
      c.save();c.globalAlpha=ease(2*nano-1);
      for(const [i,p] of rows.entries()){
        const x=column(i);
        if(p===row)bar(x-13,33,26,106,B);
        center(`[${i}]`,x,45,p===row?color:M,p===row);
      }
      for(const y of [56,81,107,139])seg([left,y],[right,y],R);
      if(stage===3&&row){
        center('pₜ ≥ '+s.cut+' · '+(s.pass?'통과':'탈락'),mid,158,s.pass?G:A,true);
      }else center('트랙 객체 없음',mid,158,M);
      c.restore();
    }
    for(const [field,y] of [['pt',68],['charge',92],['jetIdx',123]]){
      const jet=field==='jetIdx';
      if((jet||!row)&&nano<=.5)continue;
      const name=span>=184?prefix+'_'+field:field;
      text(nano<.5?field+'()':name,left+5,y,jet&&stage===3?G:M);
      for(const [i,p] of rows.entries()){
        if(p!==row&&nano<=.5)continue;
        const x=p===row&&!jet?mix(right-18,column(i),nano):column(i);
        center(p[field],x,y,p===row?(jet&&stage===3?G:color):M,p===row);
      }
    }

    seg([8,179],[right,179],R);
    if(!row){
      text(`${source.name} ${index}번 없음`,10,204,A,'left',true);
      text('먼저 후보 수를 확인한다.',10,231,W);
      text('읽을 수 있는 번호: '+rows.map((p,i)=>i).join(', '),10,258,M);
    }else if(stage<3){
      const key=stage===2?`${prefix}_pt[${index}]`:'pt()';
      text(`${key} = ${row.pt} GeV`,10,199,W,'left',true);
      end(s.pass?'통과':'탈락',right,199,s.pass?G:A,true);
      const x=v=>13+(w-26)*v/50;
      bar(13,222,w-26,7,R);
      bar(13,222,x(row.pt*start)-13,7,color);
      seg([x(s.cut),214],[x(s.cut),237],W,1.8);
      text('0',10,246);end('50',right,246);
      center(`pₜ ≥ ${s.cut} GeV`,clamp(x(s.cut),55,w-55),265,W,true);
    }else{
      const j=row.jetIdx,valid=s.jetPt!==null;
      text(`${prefix}_jetIdx[${index}]`,10,198,W,'left',true);
      end(j,right-5,198,valid?G:A,true);
      const x=i=>60+(w-66)*(i+.5)/s.jets.length;
      text('Jet_pt',10,256,W,'left',true);
      for(const [i,pt] of s.jets.entries()){
        const hit=i===j&&valid;
        if(hit)bar(x(i)-32,235,64,42,B,link);
        center(`[${i}]`,x(i),246,hit?G:M,hit);
        center(pt+' GeV',x(i),266,hit?G:M,hit);
      }
      const origin=[right-10,209],turn=[right-10,221];
      if(valid)sweep([origin,turn,[x(j),221],[x(j),236]],p=>p,G,link,2);
      else{
        seg(origin,turn,A);cross(turn,A,5*link);
        text('연결 없음',10,220,A);
      }
    }
  }

  function provenance(c,w,s,stage,t){
    const {phase,text,seg,path,vector,dot,ring,ellipse,cross,sweep}=motionKit(c,stage,t);
    const {cyan:C,measurement:G,ion:I,amber:A,white:W,muted:M,line:L,rail:R,surface:S}=ink;
    const left=w*.18,mid=w/2,right=w-left,xs=[left,mid,right];
    const half=Math.min(88,w*.112),radius=Math.min(54,w*.09);
    const beam=s.products.refit.parents.includes('spot');
    const build=phase(1),trace=phase(3),scan=phase(2)*s.checked.length;
    const identity=p=>p;

    // The upper rail orders processes, not products. A search visits only the
    // processes allowed by the tag and stops on the first matching branch.
    const rail=xs.map(x=>[x,32]);
    path(rail,L,1,[3,4]);
    sweep(rail,identity,stage===0?C:M,ease(phase(0)),1.6);
    for(const [i,name] of s.history.entries()){
      const x=xs[i],index=s.checked.indexOf(name);
      const u=index<0?0:clamp(scan-index,0,1);
      const match=s.selected&&name===s.checked.at(-1);
      const col=stage<2?(phase(0)*2>=i?C:M):u?(match?G:A):M;
      text(name,x,13,col,'center',true);
      dot(rail[i],S,6);ring(rail[i],4.5,col,1.5);dot(rail[i],col,2);
      if(!u)continue;
      const stop=i===1?119:215;
      if(u<1){
        const y=mix(43,stop,ease(u)),d=Math.max(42,half+4);
        for(const side of [-1,1]){
          const edge=x+side*d;
          path([[edge,y-6],[edge,y],[edge-side*5,y]],col,1.8);
        }
      }else if(match)seg([x-35,stop],[x+35,stop],G,2);
      else cross([x,stop],A,3.5);
    }

    function color(key){
      if(stage<2)return key==='spot'?I:C;
      if(key===s.selected)return G;
      if(stage===3&&s.parents.includes(key))return C;
      if(stage===3&&s.indirect.includes(key))return I;
      return M;
    }
    function name(key,x,y){
      const [module,instance]=s.products[key].tag.split(':');
      text(instance?module+':'+instance:module,x,y,color(key),'center',key===s.selected||stage<2);
    }
    // Arrowheads always point downstream. In the last step the moving point
    // runs upstream from the selected collection through its recorded inputs.
    function link(key,a,b,start){
      vector(a,b,L,1,1.2,5);
      const indirect=s.indirect.includes(key);
      if(stage===1){
        const u=ease((build-start)/.21);
        sweep([a,b],identity,color(key),u,2);
        if(u===1)vector(a,b,color(key),1,2,5);
      }else if(stage===3&&(s.parents.includes(key)||indirect)){
        const u=s.indirect.length?ease(trace*2-(indirect?1:0)):ease(trace);
        const dash=indirect?[4,3]:[];
        sweep([b,a],identity,color(key),u,2.3,dash);
        if(u===1)vector(a,b,color(key),1,2.3,5,dash);
      }
    }
    // A schematic projection of the same track, not a numerical refit. Only
    // RECO reads hits. The optional beam constraint shifts the fitted origin.
    const shift=beam ? .38 : 0;
    const offset=(v,delta)=>half*(-.6+2*v-.88*v*v+delta*(1-v)**2);
    const inlet=y=>[right+offset((186-y)/127,shift)-6,y];
    link('hits',[left,113],[left,140],0);
    link('reco',[left+half+4,168],inlet(168),.44);
    if(beam)link('spot',[mid+radius+4,86],inlet(86),.44);

    function track(key,x,base,height,u){
      const col=color(key),refit=key==='refit';
      const point=(v,delta=0)=>[x+offset(v,delta),base-height*v];
      if(!refit){
        for(const [i,residual] of [1,-2,1.5,-1,1].entries()){
          const [px,y]=point(.1+i*.2);
          seg([x-half,y],[x+half,y],R,2);
          dot([px+residual,y],u*5>=i?col:L,2.6);
        }
      }
      if(key==='hits')return;
      const curve=Array.from({length:31},(_,i)=>point(i/30,refit?shift:0));
      path(curve,L,1.3,[3,4]);
      if(refit&&beam){
        ellipse(curve[0],9,4,color('spot'),1.3);dot(curve[0],color('spot'),2);
      }
      sweep(curve,identity,col,u,2.2);
    }
    track('hits',left,108,44,ease(phase(0)*2));
    track('reco',left,190,44,ease((build-.21)/.23));
    track('refit',right,186,127,ease((build-.65)/.35));
    name('hits',left,54);name('reco',left,204);name('refit',right,204);

    const spot=[mid,86],spotColor=color('spot'),focus=ease(phase(0)*2-.5);
    for(const scale of [1,.65,.32])ellipse(spot,radius*scale,17*scale,scale===1?spotColor:L,1.2);
    for(const [dx,dy] of [[-.7,.3],[-.35,-.56],[-.21,.17],[.33,.33],[.57,-.42],[.19,-.26]]){
      dot([mid+radius*dx,86+17*dy],spotColor,1.8*focus);
    }
    cross(spot,spotColor,3+3*focus);name('spot',mid,54);

    seg([8,224],[w-8,224],R);
    text('InputTag',10,241,M);text(s.tag,w-10,241,W,'right',true);
    text('조회 결과',10,266,M);text(s.result??'일치 없음',w-10,266,s.result?G:A,'right',true);
    if(!s.result&&trace>0)cross([w-79,266],A,5*trace);
  }

  function trigmatch(c,w,s,stage,t){
    const {phase,text,at,seg,path,dot,ring,cross,bar}=motionKit(c,stage,t);
    const {cyan:C,amber:A,measurement:G,muted:M,white:W,line:L,rail:R,surface:S}=ink;
    const mid=w/2,span=Math.min(w-16,432),left=mid-span/2,right=mid+span/2;
    const center=(v,x,y,col=M,bold=false)=>text(v,x,y,col,'center',bold);
    // One scale on both axes. Unroll the seam just above the common muon azimuth.
    const k=Math.min(390,(span-36)/.61),y=114,r=k*s.radius;
    const x=eta=>mid+(eta-.105)*k,point=o=>[x(o.eta),y-k*o.dphi];
    const seam=y-k*(Math.PI-s.muons[0].phi);
    const scan=phase(0),filter=phase(1),cone=phase(2),link=phase(3);
    text(s.hlt?'HLT 1':'HLT 0 제외',left,14,s.hlt?G:A,'left',true);
    center(s.requirement,mid,14,W,true);
    text('ΔR < '+s.radius.toFixed(2),right,14,C,'right',true);

    for(let i=-5;i<=7;i++){
      const xx=x(i/10);
      if(xx<left||xx>right)continue;
      seg([xx,30],[xx,198],R);
      if(xx>left+15&&xx<right-36)center(i/10,xx,210);
    }
    for(let i=-2;i<=2;i++)seg([left,y+i*k/10],[right,y+i*k/10],R);
    seg([left,198],[right,198],L);
    seg([left+19,seam],[right,seam],L,1.1,[4,4]);
    const cursor=left+scan*span;
    if(scan>0&&scan<1){
      const tail=Math.min(18,cursor-left);
      bar(cursor-tail,30,tail,168,C,.07);
      seg([cursor,30],[cursor,198],C,1.4);
    }
    bar(left-1,29,26,14,S);bar(left-1,seam-7,19,14,S);
    text('φ ↑',left,36,W,'left',true);
    text('η →',right,210,W,'right',true);
    text('±π',left,seam,M);

    for(const m of s.muons){
      const p=[x(m.eta),y];
      ring(p,r,L,1,[3,4]);
      if(cone>0){
        const radius=r*cone;
        dot(p,C+'10',radius);
        ring(p,radius,link===1&&m.matched?G:C,1.6);
        if(cone<1){
          const a=2*Math.PI*cone;
          const end=[p[0]+radius*Math.cos(a),y+radius*Math.sin(a)];
          seg(p,end,C,1.2);dot(end,C,2.8);
        }
      }
    }
    for(const [i,m] of s.muons.entries()){
      const p=[x(m.eta),y],q=point(m.object);
      const u=clamp(link*2-i,0,1),col=m.matched?G:A;
      if(!u)continue;
      const tip=at(p,q,u),edge=Math.min(u,s.radius/m.dr);
      seg(p,at(p,q,edge),col,2.2);
      if(u>edge)seg(at(p,q,edge),tip,M,1.4,[3,3]);
      if(u<1)dot(tip,col,3.5);
      else if(m.matched)ring(q,8,G,1.4);
    }

    function tag(name,x,y,col){
      const width=name.length===1?11:18;
      bar(x-width/2,y-7,width,14,S);center(name,x,y,col,true);
    }
    function diamond([x,y],col,d){
      path([[x,y-d],[x+d,y],[x,y+d],[x-d,y],[x,y-d]],col,1.9);
    }
    seg([left,222],[right,222],R);
    for(const [i,o] of s.objects.entries()){
      const p=point(o),u=clamp(filter*3-i,0,1);
      const rejected=u===1&&!o.eligible,col=rejected||p[0]>cursor?M:A;
      if(u>0&&u<1)ring(p,15-8*u,A,1.5);
      dot(p,S,5.8);
      if(rejected)cross(p,col,3.8);
      else diamond(p,col,5);
      tag(o.name,p[0],p[1]+(o.dphi<0?15:-14),col);
      const xx=left+span*(i+.5)/3;
      if(o.eligible)diamond([xx-31,238],A,3.5);
      else cross([xx-31,238],M,3);
      center(o.name+' '+o.id+'·'+o.code,xx+6,238,o.eligible?A:M,o.eligible);
    }
    for(const [i,m] of s.muons.entries()){
      const xx=x(m.eta),p=[xx,y],col=xx<=cursor?C:M;
      dot(p,S,6);dot(p,col,4.6);
      tag(m.name,xx+(i?20:-20),y-2,col);
      // Results stay visible when a control change pauses playback mid-lesson.
      const cx=mid+(i?1:-1)*span/4;
      center(m.name+'–'+m.object.name+' '+m.dr.toFixed(2),cx-7,264,W,true);
      if(m.matched)path([[cx+30,264],[cx+34,268],[cx+41,259]],G,2);
      else cross([cx+35,264],A,4);
    }
  }

  function genmatch(c,w,s,stage,t){
    const {phase,text,at,seg,path,dot,ring,bar,cross}=motionKit(c,stage,t);
    const {cyan:C,amber:A,measurement:G,ion:I,muted:M,white:W,line:L,rail:R,surface:S}=ink;
    const mid=w/2,span=Math.min(w-16,504),left=mid-span/2,right=left+span;
    const center=(v,x,y,col=M,bold=false)=>text(v,x,y,col,'center',bold);
    const square=([x,y],d,col)=>path([[x-d,y-d],[x+d,y-d],[x+d,y+d],[x-d,y+d],[x-d,y-d]],col,1.8);
    dot([left+5,14],C,4.4);
    text('Gen '+s.total,left+16,14,C,'left',true);
    center('ΔR < '+s.radius.toFixed(2),mid,14,W,true);
    text('Reco '+s.reco.length,right-16,14,A,'right',true);
    square([right-5,14],4,A);

    // Unroll the azimuth at ±π, then move the same points into two ordered rows.
    const scan=phase(0),spread=ease((phase(1)-.08)/.34),choose=phase(2),count=phase(3);
    const k=Math.min((span-6)/.94,460),y=125,X=eta=>mid+k*(eta-.30);
    const gen=s.gen.map((g,i)=>at([X(g.eta),y],[left+span*[.2,.5,.7,.9][i],184],spread));
    const reco=s.reco.map((r,j)=>at([X(r.eta),y-k*r.dphi],[left+span*(j+.5)/5,64],spread));
    if(!spread){
      c.save();c.globalAlpha=1-ease(phase(1)/.08);
      for(let i=-1;i<=7;i++)seg([X(i/10),34],[X(i/10),203],R);
      for(let i=-1;i<=1;i++)seg([left,y+k*i/10],[right,y+k*i/10],R);
      const seam=y-k*(Math.PI-s.gen[0].phi);
      seg([left+20,seam],[right,seam],L,1.2,[4,4]);
      text('±π',left,seam,W);text('φ ↑',left,37,M);
      text('η →',right,215,M,'right');
      for(const [i,g] of s.gen.entries()){
        const p=gen[i],r=s.radius*k;
        center(g.eta,p[0],215);
        if(!g.selected)continue;
        ring(p,r,L,1,[3,4]);
        const u=ease(scan),angle=2*Math.PI*scan;
        const tip=[p[0]+r*u*Math.cos(angle),p[1]+r*u*Math.sin(angle)];
        dot(p,C+'12',r*u);ring(p,r*u,C,1.4);
        if(scan<1){seg(p,tip,C,1.2);dot(tip,C,2.5);}
      }
      for(const e of s.edges){
        const u=ease((s.radius*ease(scan)-e.dr)/(s.radius-e.dr));
        if(u)seg(gen[e.i],at(gen[e.i],reco[e.j],u),G,2);
      }
      function tag(name,x,yy,col){
        bar(x-5,yy-7,10,14,S);center(name,x,yy,col,true);
      }
      for(const [i,g] of s.gen.entries())tag(g.name,gen[i][0],y+15,g.selected?C:M);
      for(const [j,r] of s.reco.entries()){
        const [x,yy]=reco[j];
        tag(r.name,x-(j===0?12:0),yy+(j===2?15:j===0?-7:-13),A);
      }
      c.restore();
    }

    if(spread===1){
      const n=s.edges.length;
      for(const [i,e] of s.edges.entries()){
        const a=reco[e.j],b=gen[e.i];
        const u=clamp((phase(1)-.42)/.58*n-i,0,1),v=clamp(choose*n-i,0,1);
        if(!u)continue;
        const tip=at(a,b,u);
        seg(a,tip,v===1?R:L,1.5,[4,4]);
        if(u<1)dot(tip,C,3.5);
        if(v>0){
          const col=e.chosen?G:I,head=at(a,b,v);
          if(e.chosen)seg(a,head,G,2.6);
          if(v<1){ring(a,18-4*v,A,1.4);dot(head,col,4);}
          else if(!e.chosen)cross(at(a,b,.5),M,3.5);
        }
        if(u===1){
          const [x,yy]=at(a,b,e.i===0 ? .27 : e.i===1 ? .72 : .5);
          bar(x-16,yy-8,32,16,S);
          center(e.dr.toFixed(2),x,yy,v===1?e.chosen?G:M:W,e.chosen&&v===1);
        }
      }
      for(const [j,r] of s.reco.entries()){
        const p=reco[j],u=clamp(choose*s.reco.length-j,0,1);
        if(!n&&u>0&&u<1)ring(p,19-5*u,A,1.4);
        if(choose===1)center(r.kind,p[0],36,r.kind==='대표'?G:r.kind==='중복'?I:A,true);
        else center(s.edges.filter(e=>e.j===j).length+'쌍',p[0],36);
      }
      for(const [i,g] of s.gen.entries()){
        const [x,yy]=gen[i],u=clamp(count*s.total-i,0,1);
        center(g.selected?g.pt+' GeV':'제외',x,211,g.selected?C:M);
        if(!g.selected||!u)continue;
        const col=g.matched?G:M;
        ring([x,yy],15+6*Math.sin(Math.PI*u),col,1.6);
        if(!g.matched)cross([x+16,yy-12],M,3.5);
        else path([[x+10,yy-13],[x+14,yy-9],[x+21,yy-17]],G,2);
      }
    }
    const d=4+6*spread;
    for(const [i,g] of s.gen.entries()){
      const p=gen[i],col=g.selected?C:M;
      dot(p,S,d+1);
      if(!spread&&!g.selected)cross(p,M,4);
      else if(spread<.8)dot(p,col,d);
      else {ring(p,d,col,2);center(g.name,...p,col,true);}
    }
    for(const [j,r] of s.reco.entries()){
      const [x,yy]=reco[j];
      bar(x-d,yy-d,2*d,2*d,S);square([x,yy],d,A);
      if(spread>=.8)center(r.name,x,yy,A,true);
    }

    // Keep both denominators visible when the player pauses on a control change.
    seg([left,228],[right,228],R);
    const metrics=[['효율',s.matched,s.total,G],['중복 후보',s.duplicates,s.reco.length,I],['가짜',s.fakes,s.reco.length,A]];
    for(const [i,[label,n,total,col]] of metrics.entries()){
      const x=left+span*(i+.5)/3,width=span/3-14,cell=width/total;
      center(label,x,241,col,true);
      center(n+'/'+total+(i?'':' '+Math.round(100*s.efficiency)+'%'),x,259,W,true);
      for(let j=0;j<total;j++){
        const xx=x-width/2+j*cell;
        bar(xx,273,cell-2,4,R);
        if(j<n)bar(xx,273,(cell-2)*(stage===3?clamp(count*total-j,0,1):1),4,col);
      }
    }
  }

  const views={silicon,formats,provenance,trigmatch,genmatch};
  return (canvas,id,state,stage,t)=>{
    const {w,c}=labPlate(canvas);
    if(c)views[id](c,w,state,stage,t);
  };
})();

// Only the selected layer or particle changes emphasis. Filtering a stored
// candidate does not remove the detector response from the original event.
function drawBasicsEvent(c,w,id,s,stage,t){
  if(id==='trigmatch'||id==='genmatch'){
    drawMatchingSection(c,w,id,s,stage,t);
    return;
  }
  const {phase,text,ring,ellipse,cross,sweep}=motionKit(c,stage,t);
  const {cyan:blue,amber:orange,measurement:green,ion:purple,white:fg,muted}=ink;
  const formats=id==='formats';
  const {ray,project,mark,origin,scale}=cmsEventView(c,w,{
    radius:formats?(s.source.prefix==='Muon'?7.6:1.84):1.2,
    selected:formats?(s.source.prefix==='Muon'?['strip','dt']:['strip','ecal']):['pixel','strip']
  });
  const title=value=>text(value,w/2,13,fg,'center',true);
  const result=(value,col=fg)=>text(value,w/2,270,col,'center',true);
  const flight=ease(phase(0));

  if(id==='silicon'){
    const trace=ray({pt:3,q:1,phi:.97},blue,flight,{hits:false});
    // Micrometre offsets belong on the strip plate, not on a metre-scale ray.
    const hit=trace.hits.at(-1),p=project(hit);
    title('트래커 · 바깥쪽 스트립 센서');
    ring(p,9,fg,1.4,[3,2]);
    if(flight*trace.path.at(-1).s>=hit.s){
      const color=stage===0?blue:stage===3?green:orange;
      if(stage&&!s.sharing&&!s.digis.length)cross(p,orange,5);
      else mark(p,color,3+2*ease(t));
    }
    if(s.sharing){
      result(s.split,purple);
      return;
    }
    const rec=s.recHits.length?s.positions+' μm':'없음';
    result(['SimHit · '+s.simHit.x+' μm','Digi · '+s.digis.length+'개 / '+s.totalADC+' ADC',
      '클러스터 · '+s.clusters.length+'개','RecHit · '+rec][stage]);
    return;
  }

  if(formats){
    const muon=s.source.prefix==='Muon';
    const color=muon?blue:orange;
    title(s.source.name+' '+s.index+'번 · '+(s.row?s.row.pt+' GeV':'후보 없음'));
    for(const collection of s.collections){
      const electron=collection.prefix==='Electron';
      for(const p of collection.rows){
        const active=p===s.row,col=active?color:muted;
        const {ecal,chambers}=ray({pt:p.pt,q:p.charge,phi:p.phi,stop:electron?'ecal':'muon'},
          col,flight,{hits:active,width:active?2.4:1.3,alpha:active?1:.58});
        if(!active||flight<1)continue;
        if(electron){
          c.save();c.translate(...origin);c.scale(scale,-scale);
          cmsSection.shower(c,ecal,h=>[h.x,h.y],false,1/scale,p.pt,null,1,0);
          c.restore();
        }
        const point=project(electron?ecal:chambers.at(-1));
        ring(point,7+2*ease(t),col,1.6);
      }
    }
    if(!s.row)result('선택할 배열 원소 없음',muted);
    else if(stage===3)result(s.jetPt===null?'jetIdx = −1 · 연결 없음':
      'Jet['+s.row.jetIdx+'] · '+s.jetPt+' GeV',s.jetPt===null?muted:green);
    else if(stage===2)result('pₜ ≥ '+s.cut+' GeV · '+(s.pass?'통과':'탈락'),s.pass?green:orange);
    else if(stage===1)result('MiniAOD · '+s.source.mini,color);
    else result(muon?'트래커 → 뮤온 검출기':'트래커 → ECAL',color);
    return;
  }

  // Provenance is a relation between collections, shown on a single
  // illustrative trajectory. A failed lookup still leaves the hits intact.
  const beam=s.products.refit.parents.includes('spot');
  const trace=ray({pt:2.3,q:-1,phi:.39},muted,flight,{hits:false,width:1.2,dash:[3,3]});
  const chosen=stage>=2?s.selected:'reco';
  const build=ease(phase(1)),traceBack=ease(phase(3));
  if(chosen)sweep(trace.path,project,stage>=2?green:blue,build,2.3);
  for(const [i,hit] of trace.hits.entries()){
    if(hit.s>flight*trace.path.at(-1).s)break;
    const parent=traceBack>1-(i+1)/trace.hits.length;
    let color=stage<2?blue:muted;
    if(parent&&chosen)color=s.indirect.length?purple:blue;
    mark(project(hit),color,2.1);
  }
  if(beam&&stage>=1&&(stage===1||chosen==='refit')){
    ellipse(origin,9+3*build,6,purple,1.8);
    mark(origin,purple,2.4);
  }
  title(stage<2?'트래커 히트 · 트랙 모음 예시':s.result??'일치하는 트랙 모음 없음');
  if(stage===0)result(s.history.join(' → '));
  if(stage===1)result(beam?'REFIT 입력 · 트랙 + 빔 위치':'REFIT 입력 · 트랙');
  if(stage===2)result('조회 · '+s.tag);
  if(stage===3)result(!chosen?'부모 조회 불가':chosen==='reco'?'히트 · 직접 입력':
    beam?'트랙과 빔 위치 · 직접 입력':'트랙 · 직접 입력',chosen?green:muted);
}

// Direction-only projection in the barrel. Neither the trigger objects nor
// the reco rows supply momentum or charge for a helix. The model uses both
// eta and wrapped phi for the distance; z at a given R shows only eta.
function drawMatchingSection(c,w,id,s,stage,t){
  const {phase,text,seg,bar,dot,ring,cross,sweep}=motionKit(c,stage,t);
  const {cyan:blue,amber:orange,measurement:green,ion:purple,white:fg,muted,surface}=ink;
  const trigger=id==='trigmatch';
  const scale=Math.min(24,(w-28)/11.6),x0=w/2-1.9*scale,y0=231;
  const clip=[x0-3.9*scale,y0-7.95*scale,11.6*scale,7.95*scale];
  const point=(eta,r)=>[x0+r*Math.sinh(eta)*scale,y0-r*scale];
  const origin=[x0,y0],outer=cmsGeometry.mb.at(-1);
  cmsSection.backdrop(c,[w,'match-rz'],bg=>{
    cmsSection.paint(bg,'rz',{origin,scale,clip,selected:['strip','dt'],context:true});
  });
  const center=(value,x,y,col)=>text(value,x,y,col,'center',true);
  center(trigger?'뮤온 방향 · HLT '+s.hlt:'생성 방향(점선) · 재구성(실선)',w/2,13,fg);
  const [left,top,width]=clip;
  seg([left,y0],[left+width,y0],muted,1);
  text('R ↑',left,top-10,muted);
  text('z →',left+width,y0+10,muted,'right');
  text('0',x0,y0+10,muted,'center');
  const incoming=trigger?s.muons:s.gen;
  const progress=ease(phase(0));
  for(const obj of incoming){
    const p=point(obj.eta,outer);
    const included=trigger||obj.selected;
    const matched=trigger&&stage===3?s.selected.includes(obj.name):obj.matched;
    const resolved=stage>=2&&phase(2)>0;
    const color=!included?muted:!resolved?blue:matched?green:muted;
    sweep([origin,p],p=>p,color,progress,2,trigger?[]:[4,3]);
    if(progress<1)continue;
    dot(p,surface,5);
    if(!included)cross(p,muted,4);
    else ring(p,4,color,2);
    center(obj.name,p[0],top-10,color);
    if(resolved&&included&&matched)ring(p,5+3*ease(t),green,1.4);
  }
  if(trigger){
    // Keep HLT points distinct from physical chamber hits.
    const r=cmsGeometry.mb[1];
    for(const o of s.objects){
      if(!o.eligible||phase(1)===0)continue;
      const p=point(o.eta,r);
      dot(p,surface,5);dot(p,orange,3.5*ease(phase(1)));
      if(stage>=2)for(const m of s.muons){
        if(m.object===o&&m.matched)sweep([p,point(m.eta,outer)],p=>p,orange,ease(phase(2)),1.4,[3,3]);
      }
    }
  }else{
    for(const [i,r] of s.reco.entries()){
      // Stagger the glyphs for nearby directions without changing their slopes.
      const target=point(r.eta,outer-.7-(i%3)*.6);
      const color=stage<2?orange:r.kind==='대표'?green:r.kind==='중복'?purple:muted;
      sweep([origin,target],p=>p,color,progress,1.4);
      if(progress===1){
        bar(target[0]-3.5,target[1]-3.5,7,7,surface);
        bar(target[0]-2.5,target[1]-2.5,5,5,color);
      }
    }
  }
  dot(origin,fg,3);
  const details=trigger?['오프라인 뮤온 · μ₁, μ₂',
    '필터 통과 · '+s.objects.filter(o=>o.eligible).map(o=>o.name).join(', '),
    '거리 통과 · '+(s.matches.join(', ')||'없음'),s.captions[3][0]]:
    ['생성 표본 · '+s.total+'개',s.captions[1][0],s.captions[2][0],s.captions[3][0]];
  center(details[stage],w/2,268,fg);
}
