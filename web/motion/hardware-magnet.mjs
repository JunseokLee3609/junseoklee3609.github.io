// Rounded winding dimensions, not the free-bore radius or a CMS field map.
const magnetLength=12.5, magnetRadius=3.2, magnetTurns=2179;
function magnetLongField(current){
  return 4*Math.PI*1e-7*magnetTurns*current/magnetLength;
}
function magnetAxialField(current,z){
  const end=u=>u/Math.hypot(magnetRadius,u);
  return magnetLongField(current)*(end(magnetLength/2+z)+end(magnetLength/2-z))/2;
}
function magnetReveal(t,stage){
  return clamp((4*t-stage)/.9,0,1);
}
function magnetCurrentMark(kit,p,out,r){
  kit.dot(p,ink.surface,r);
  kit.ring(p,r,ink.amber,1.6);
  if(out)kit.dot(p,ink.amber,r*.35);
  else kit.cross(p,ink.amber,r*.47);
}

function magnetDrawCoil({c,w,h,t,value}){
  const kit=motionKit(c),{bar,text,path,seg,vector}=kit;
  const {white,muted,steel,rail,cyan,amber}=ink;
  const mid=w/2,k=h/310,font=w<400?12:14;
  const x=z=>mid+z*(w-60)/20;
  const left=x(-magnetLength/2),right=x(magnetLength/2),pitch=(right-left)/5;
  const cold=magnetReveal(t,0),current=magnetReveal(t,1);
  const bore=magnetReveal(t,2),ends=magnetReveal(t,3);
  const finite=magnetAxialField(value,0),long=magnetLongField(value);

  text('NbTi · 4.5 K',8,14*k,white,'left',true,font);
  if(w>=440)text('N = 2179',mid,14*k,muted,'center',false,font);
  text('I:',w-121,14*k,amber,'left',true,font);
  magnetCurrentMark(kit,[w-93,14*k],true,6);
  text('out',w-82,14*k,white,'left',false,font);
  magnetCurrentMark(kit,[w-39,14*k],false,6);
  text('in',w-28,14*k,white,'left',false,font);

  // Five axial modules; the dots and crosses indicate conventional current,
  // not individual turns. Out of the page at the top gives +z to the right.
  for(const side of [-1,1]){
    const y=(90+side*44)*k;
    bar(left-3,y-15*k,right-left+6,30*k,steel,.18);
    for(let m=0;m<5;m++){
      const a=left+m*pitch;
      for(let layer=0;layer<4;layer++){
        const cy=y+side*(layer-1.5)*6*k;
        bar(a+1.5,cy-2.4*k,pitch-3,4.8*k,steel,.3+.65*clamp(4*cold-layer,0,1));
      }
      if(value>0&&current>0){
        c.save();c.globalAlpha=current;
        magnetCurrentMark(kit,[a+pitch/2,y],side<0,6+2*value/18164);
        c.restore();
      }
    }
  }
  text('4 layers',right+7,46*k,muted,'left',false,font);
  seg([left-9,46*k],[left-9,90*k],muted,1);
  for(const y of [46,90])seg([left-13,y*k],[left-5,y*k],muted,1);
  text('R',left-16,59*k,muted,'right',false,font);
  text('3.2 m',left-16,76*k,muted,'right',false,font);
  text(`I = ${value} A`,mid,71*k,amber,'center',true,font);
  text(`Bz(0) = ${finite.toFixed(2)} T`,mid,108*k,cyan,'center',true,font);
  seg([8,90*k],[w-28,90*k],rail,1,[4,4]);
  text('+z',w-5,90*k,muted,'right',true,font);
  for(let z=-8;z<=8;z+=2){
    const length=(x(2)-x(0))*.84*bore*magnetAxialField(value,z)/magnetAxialField(18164,0);
    if(length>0)vector([x(z)-length/2,90*k],[x(z)+length/2,90*k],cyan,1,2.2,Math.min(6,length*.55));
  }

  // The graph and cutaway share a z axis. Both curves exclude the steel.
  const y=b=>(265-b*20)*k;
  text('Bz [T]',7,167*k,white,'left',true,font);
  seg([w*.25,167*k],[w*.25+16,167*k],cyan,2.5);
  text('finite',w*.25+21,167*k,cyan,'left',false,font);
  seg([w*.55,167*k],[w*.55+16,167*k],muted,1.7,[4,3]);
  text('long',w*.55+21,167*k,muted,'left',false,font);
  text('z [m]',w-7,167*k,white,'right',false,font);
  for(const b of [0,2,4]){
    seg([x(-10),y(b)],[x(10),y(b)],rail,1);
    text(b,x(-10)-8,y(b),muted,'right',false,font);
  }
  for(const z of [-10,-magnetLength/2,0,magnetLength/2,10]){
    seg([x(z),y(0)],[x(z),y(4)],rail,1,[3,3]);
    text(z,x(z),278*k,muted,'center',false,font);
  }
  const profile=Array.from({length:101},(_,i)=>{
    const z=i/5-10;
    return [x(z),y(magnetAxialField(value,z))];
  });
  path(profile,steel,1);
  if(ends>0){
    c.save();
    c.beginPath();c.rect(x(-10*ends),y(4)-3,(w-60)*ends,90*k);c.clip();
    c.beginPath();c.moveTo(x(-10),y(long));
    for(const p of profile)c.lineTo(...p);
    c.lineTo(x(10),y(long));c.closePath();
    c.fillStyle=cyan;c.globalAlpha=.12;c.fill();c.restore();
    seg([x(-10*ends),y(long)],[x(10*ends),y(long)],muted,1.7,[5,4]);
  }
  c.save();c.beginPath();c.rect(x(-10*bore),y(4)-3,(w-60)*bore,90*k);c.clip();
  path(profile,cyan,2.4);c.restore();
  text('CMS · 3.8 T at 18 164 A',mid,298*k,white,'center',true,font);
}

// Trace the direction of a static field, without moving particle markers.
function magnetEndTurn(kit,x,from,to,reach,progress){
  if(progress<=0)return;
  const points=Array.from({length:25},(_,i)=>{
    const a=Math.PI*progress*i/24;
    return [x+reach*Math.sin(a),mix(from,to,(1-Math.cos(a))/2)];
  });
  kit.path(points,ink.cyan,1.8);
}
function magnetDrawYoke({c,w,h,t,value}){
  const kit=motionKit(c),{bar,text,seg,vector}=kit;
  const {white,muted,amber,cyan,steel,rail}=ink;
  const mid=w/2,k=h/310,font=w<400?12:14;
  const pitch=clamp(w*.045,11,25),left=10+3*pitch,right=w-left;
  const wheel=(right-left)/5,thickness=10*value*k;
  const bore=magnetReveal(t,0),bend=magnetReveal(t,1),back=magnetReveal(t,2);
  const barrel=clamp(back/.7,0,1),close=clamp((back-.7)/.3,0,1);
  const saturation=magnetReveal(t,3);
  text('Endcap discs',8,13*k,white,'left',true,font);
  text('Barrel · 5 wheels',w*.64,13*k,white,'center',true,font);
  seg([left/2,21*k],[left/2,32*k],steel,1.2);
  seg([w*.64,21*k],[w*.64,30*k],steel,1.2);
  text('Bore  +z',mid,105*k,white,'center',true,font);
  for(const side of [-1,1]){
    const y=r=>(105+side*r)*k;
    bar(left+4,y(28)-3,right-left-8,6,amber,.86);
    for(let layer=0;layer<3;layer++){
      const inside=y(20-layer*5),outside=y(39+18*layer);
      const reach=3+pitch*(layer+.5);
      for(let m=0;m<5;m++){
        bar(left+m*wheel+1.5,outside-thickness/2,wheel-3,thickness,steel,.48);
      }
      for(const dx of [left-reach,right+reach]){
        bar(dx-pitch*.36,Math.min(y(7),y(80)),pitch*.72,73*k,steel,.48);
      }
      if(bore>0)seg([left,inside],[mix(left,right,bore),inside],cyan,1.8);
      if(bore>.56)vector([mid-5,inside],[mid+5,inside],cyan,1,1.8,4.5);
      magnetEndTurn(kit,right,inside,outside,reach,bend);
      if(barrel>0)seg([right,outside],[mix(right,left,barrel),outside],cyan,1.8);
      if(barrel>.56)vector([mid+5,outside],[mid-5,outside],cyan,1,1.8,5);
      magnetEndTurn(kit,left,outside,inside,-reach,close);
    }
  }
  bar(w*.09,195*k,16,6,amber,.86);
  text('Coil',w*.09+21,198*k,white,'left',false,font);
  bar(w*.39,194*k,16,8,steel,.55);
  text('Steel',w*.39+21,198*k,white,'left',false,font);
  vector([w*.71,198*k],[w*.71+18,198*k],cyan,1,2,5);
  text('B',w*.71+24,198*k,cyan,'left',true,font);
  seg([8,211*k],[w-8,211*k],rail,1);
  seg([mid,220*k],[mid,300*k],rail,1);
  text('Mean return Bz',mid/2,226*k,white,'center',true,font);
  text(`A = ${value.toFixed(2)} m²`,mid/2,247*k,muted,'center',false,font);
  const arrowLength=(mid-30)*.4/value;
  vector([mid-15,268*k],[mid-15-arrowLength,268*k],cyan,1,2.6,7);
  text(`−${(1/value).toFixed(2)} T`,mid/2,290*k,cyan,'center',true,font+1);

  // Qualitative magnetization only; the area slider does not fit a B–H curve.
  const x0=mid+28,x1=w-21,y0=293*k,ys=248*k;
  text('M(H) · sketch',mid*1.5,226*k,white,'center',true,font);
  text('Ms',x0-6,ys,muted,'right',false,font);
  text('H',w-6,y0,muted,'right',false,font);
  vector([x0,y0],[x0,ys-9],muted,1,1.1,4);
  vector([x0,y0],[x1,y0],muted,1,1.1,4);
  seg([x0,ys],[x1,ys],steel,1.3,[3,3]);
  c.save();c.beginPath();c.moveTo(x0,y0);
  c.bezierCurveTo(mix(x0,x1,.14),ys+3,mix(x0,x1,.31),ys+1,x1,ys+1);
  c.strokeStyle=steel;c.lineWidth=1;c.stroke();
  c.save();c.beginPath();c.rect(x0-1,ys-2,(x1-x0+2)*saturation,y0-ys+4);c.clip();
  c.beginPath();c.moveTo(x0,y0);
  c.bezierCurveTo(mix(x0,x1,.14),ys+3,mix(x0,x1,.31),ys+1,x1,ys+1);
  c.strokeStyle=amber;c.lineWidth=2.5;c.stroke();c.restore();c.restore();
}

export const magnet = {
  coil:{
    name:'Superconducting solenoid',
    stages:['Cold winding','Current direction','Axial field','End effects'],
    control:{label:'Coil current I',unit:'A',min:0,max:18164,step:1,value:18164},
    model:'Vacuum · uniform thin winding · no yoke',
    formula:String.raw`\begin{aligned}
      B_\infty &= \mu_0 NI/L \\
      u_\pm &= L/2\pm z \\
      B_z(z) &= \frac{B_\infty}{2}\sum_{\pm}\frac{u_\pm}{\sqrt{R^2+u_\pm^2}} \\
      B_z(0) &= \frac{\mu_0 NI}{\sqrt{L^2+4R^2}}
    \end{aligned}`,
    symbols:'N 감은 수/turns 2179 · I 전류/current [A] · L 길이/length ≈ 12.5 m · R 평균 반지름/mean radius ≈ 3.2 m · z 축 좌표/axial position [m] · u± 끝면 거리/signed offsets [m] · μ₀ 진공 투자율/vacuum permeability [H/m] · Bz 축 자기장/axial field [T] · B∞ 긴 코일/long-coil limit [T]',
    sources:[
      ['CMS design · §2, superconducting magnet','https://doi.org/10.1088/1748-0221/3/08/S08004'],
      ['CMS magnetic model · coil geometry (2201.10478)','https://arxiv.org/abs/2201.10478'],
      ['CMS Run 3 · 3.8 T solenoid (2309.05466)','https://arxiv.org/html/2309.05466v2']
    ],
    lesson(value) {
      const field = magnetAxialField(value, 0);
      return { axial: z => magnetAxialField(value, z), text: value
        ? `철을 제외한 코일 중심의 자기장은 ${field.toFixed(2)} T다. 전류를 두 배로 키우면 각 고리의 기여도 두 배가 된다.`
        : '코일에 전류가 흐르지 않아 이 모형에서 코일이 만드는 자기장은 0 T다.' };
    },
    worked(value) {
      if (!value) return '전류가 0 A이면 모든 고리의 자기장 기여가 사라진다. 철을 제외한 이 모형의 중심 자기장은 0 T이다.';
      const long = magnetLongField(value), center = magnetAxialField(value, 0);
      return `전류 ${value.toLocaleString('en-US')} A가 2,179회 감긴 코일에 흐르면 긴 코일 근사에서는 ${long.toPrecision(3)} T가 나온다. 여기에 길이와 반지름으로 정해지는 계수 ${(center/long).toFixed(3)}을 곱하면 중심장은 ${center.toPrecision(3)} T로 줄어든다.`;
    },
    readout(value){
      return `Vacuum Bz(0) = ${magnetAxialField(value,0).toFixed(2)} T · B∞ = ${magnetLongField(value).toFixed(2)} T`;
    },
    draw:magnetDrawCoil
  },
  iron:{
    name:'Steel flux-return yoke',
    stages:['Bore flux','Endcap turn','Barrel return','Steel saturation'],
    control:{label:'Return area A',unit:'m²',min:.4,max:1.3,step:.05,value:.65},
    model:'Ideal example · bore flux 1 Wb · no leakage',
    formula:String.raw`\begin{aligned}
      \nabla\!\cdot\!\mathbf B &= 0 \\
      \Phi_i &= \int_{A_i} B_z\,dA \\
      \Phi_{\rm bore}+\Phi_{\rm Fe} &= 0 \\
      \bar B_{z,\rm Fe} &= -\Phi_{\rm bore}/A \\
      B &= \mu_0(H+M) \\
      M &\to M_s\quad(H\to\infty)
    \end{aligned}`,
    symbols:'Φ 보어·철 선속/bore, steel flux [Wb] · A 철 단면적/steel area [m²] · Bz 축 자기장/axial field [T] · B 자속 밀도/flux density [T] · H 자기장 세기/field strength [A/m] · M 자화/magnetization [A/m] · Ms 포화 자화/saturation magnetization [A/m] · μ₀ 진공 투자율/vacuum permeability [H/m]',
    sources:[
      ['CMS magnetic system · yoke steel B–H curves (Symmetry 13, 1052)','https://www.mdpi.com/2073-8994/13/6/1052'],
      ['CMS return yoke · flux loops (1605.08778)','https://arxiv.org/abs/1605.08778']
    ],
    lesson(value) {
      return { text: `되돌아가는 자기장 크기는 평균 ${(1 / value).toFixed(2)} T다. 코일 안과 방향이 반대여서 같은 축을 따라 잰 성분에는 음의 부호가 붙는다.` };
    },
    worked(value) {
      return `철의 단면적이 ${value.toFixed(2)} m²이면 −1 Wb를 이 면적으로 나눈 평균장은 −${(1/value).toFixed(2)} T다. 음의 부호는 코일 내부와 반대 방향으로 선속이 돌아온다는 뜻이다. 면적을 바꿔도 이 모형에서 돌아오는 총선속은 같다.`;
    },
    readout(value){
      return `Ideal ΦFe = −1 Wb · mean Bz = −${(1/value).toFixed(2)} T`;
    },
    draw:magnetDrawYoke
  }
};
