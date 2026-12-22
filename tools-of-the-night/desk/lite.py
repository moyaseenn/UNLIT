p='src/gfx/uber.ts'; s=open(p).read()
def cut(a,b,new):
    global s
    i=s.index(a); j=s.index(b,i)+len(b); s=s[:i]+new+s[j:]
def rep(a,b):
    global s
    assert a in s, a[:80]
    s=s.replace(a,b,1)
cut("#ifdef LITE\n  // The short version for weak machines: no grain","  vec3 N2=N;\n#else\n","")
rep("  vec3 N2=normalize(N+T*nn.x+B*nn.y);\n#endif\n","  vec3 N2=normalize(N+T*nn.x+B*nn.y);\n")
cut("#ifdef LITE\n#define FRAY","#endif\n","#define FRAY (m.a-.5)*1.6+(vn(vW.xy*.9+vW.zy)-.5)*2.4\n")
rep("#ifndef LITE\n  float wash=","  float wash="); rep("alb*=.74+.52*wash;\n#endif\n","alb*=.74+.52*wash;\n")
cut("\n#ifdef LITE\n  if(nm>.002) ms=moonShadow(vW,N)*.85;","#endif\n","if(nm>.002) ms=moonShadow(vW,N)*gobo(vW);\n")
rep("#ifdef LITE\n  vec3 spec=vec3(0);\n#else\n",""); rep("*gloss*1.6*ms;\n#endif\n","*gloss*1.6*ms;\n")
rep("#ifdef LITE\n      vec3 vt=vec3(0.,0.,1.);\n#else\n",""); rep("vec3 vt=vec3(dot(V,T),dot(V,B),dot(V,N));\n#endif\n","vec3 vt=vec3(dot(V,T),dot(V,B),dot(V,N));\n")
k=s[s.index("void main(){\n  if(vW.y<uClipY) discard;"):s.index("export const glow")]
assert "LITE" not in k, k.count("LITE")
lite='''
#ifdef LITE
// The short version, for machines without a real graphics chip. Those run every
// branch for every pixel, so this one is written to be short, not clever: one
// layer of paint, two lamps, no gloss.
void main(){
  float kind=vP.y, seed=vP.z; vec3 N=normalize(vN)*(gl_FrontFacing?1.:-1.);
  vec4 m=texture(uMat,vec3(vU*.25+vec2(seed*5.3,seed*9.7),vL));
  float lz=waveAt(vP.x,vS,m.a); vec3 L=uLamp.xyz-vW; float d2=dot(L,L); float d1=sqrt(d2);
  float lr=1.-smoothstep(uReveal*.62,uReveal,d1+(m.a-.5)*1.3); if(vP.x<=uWing.x) lr*=.12; float lit=max(lz,lr);
  vec3 base=vC; float thin=(kind==3.||kind==4.)?1.:0.;
  float band=kind==4.?step(.5,fract(vU.x/.62)):kind==8.?mod(floor(vU.y/.40),2.):0.; base=mix(base,CREAM,band);
  if(kind==7.){ vec2 f=fract(vU/.46)-.5; base=mix(vec3(.80,.77,.66),vC,step(abs(eight(f,.27)),.06)); }
  if(kind==11.) base=.10+.45*fract(vec3(3.1,5.7,7.3)*fract(sin(floor(vU.x/.15)*12.9+seed*78.)*43758.5));
  if(kind==6.) base=mix(vec3(.75,.30,.12),vec3(.85,.62,.30),step(.5,fract(vU.y*2.)));
  float e=1.; if(vE.x>0.){ vec2 q=min(vU,vE-vU); e=min(q.x,q.y); }
  vec3 alb=base*(1.+(m.b-.5)*1.2)*(1.-.3*clamp(1.-e*4.,0.,1.)*step(.7,min(vE.x,vE.y))); alb=mix(alb,vec3(.62,.50,.36),(1.-smoothstep(.012,.05,e))*.55);
  float lum=dot(alb,vec3(.30,.58,.12)); vec3 A=mix(mix(vec3(.030,.048,.105),vec3(.250,.375,.640),sqrt(lum)*sqrt(sqrt(lum))),alb,lit);
  vec3 d=(mix(uGroundCol,uSkyCol,N.y*.5+.5)+uFillCol*max(dot(N,uFillDir)*.6+.4,0.))*vAO*mix(vec3(1.),vec3(1.09,.88,.68),lz);
  float ndm=dot(N,uMoonDir); d+=uMoonCol*mix(max(ndm,0.),.30+.55*abs(ndm),thin)*moonShadow(vW,N)*.82;
  float rd=max(dot(N,uRimDir),0.); d+=uRimCol*rd*rd*(.35+.65*vAO);
  vec3 bo=bounceAt(vS); d+=bo*(.35+.65*vAO);
  ivec2 c=ivec2(clamp(floor(vS.x/CELLX),0.,CELLN.x),clamp(floor((vS.y-CELLO)/CELLH),0.,CELLN.y)); vec4 ids=texelFetch(uCells,ivec2(c.x,c.y*2),0);
  for(int i=0;i<2;i++){ if(ids[i]<0.||bo.r<2e-6) break; int k=int(ids[i]+.5); vec4 col=texelFetch(uLights,ivec2(k,1),0),p=texelFetch(uLights,ivec2(k,0),0); vec3 l=p.xyz-vW; float q2=dot(l,l); float w=max(0.,1.-q2/(p.w*p.w));
    d+=col.rgb*(w*w/(q2+.18)*mix(max((dot(N,l)/sqrt(q2)+.12)/1.12,0.),.6,thin)*(col.a>-.99?.6:1.)); }
  { float w=max(0.,1.-d2/81.); d+=uLampCol*(uLamp.w*w*w/(d2+.55)*mix(max((dot(N,L)/d1+.10)/1.10,0.),.6,thin)); }
#ifdef BONES
  { float mx=max(d.r,max(d.g,d.b)); d/=1.+max(0.,mx-1.5)*.60; }
#endif
  float on=step(.13,fract(seed*23.7)),pop=clamp(lz*1.6-.6*fract(seed*5.1),0.,1.); vec3 emi=vec3(0.);
  if(kind==1.||kind==9.){ vec2 q=vU/max(vE,vec2(.2))-vec2(.5,.62); float hot=exp(-dot(q,q)*5.5); vec2 f=abs(fract(vU/.21)-.5); float wood=kind==9.?step(min(f.x,f.y),.08):0.; A=mix(vC*.25,A,wood); emi=vC*(.45+.95*hot)*on*pop*(1.-wood)*2.2*uGlow; }
  if(kind==2.) emi=vC*(.75+1.2*max(N.y*.3+.5,0.))*pop*1.5*uGlow;
  if(kind==5.) emi=vec3(1.,.62,.24)*(.05+1.3*lz)*step(.38,fract(vU.x/.52));
  vec3 cc=A*d*(1.-uWing.y*mix(1.12,.80,lit)*step(vP.x,uWing.x))+emi;
  cc+=vec3(1.,.50,.16)*lz*(1.-lz)*4.*(.15+1.1*m.a)*.85;
  o=vec4(haze(cc,vW,distance(cameraPosition,vW),bo),1.);
}
#else
void main(){
  if(vW.y<uClipY) discard;'''
rep("\nvoid main(){\n  if(vW.y<uClipY) discard;",lite)
rep("  c=haze(c,vW,dist,bo);\n  o=vec4(c,1.);\n}`\n","  c=haze(c,vW,dist,bo);\n  o=vec4(c,1.);\n}\n#endif`\n")
open(p,'w').write(s)
p='src/gfx/world.ts'; s=open(p).read()
rep("struct Lit { vec3 d; vec3 s; };","#define CELLX ${CELL_S}.\n#define CELLH ${CELL_Y}.\n#define CELLO (${Y0}.)\n#define CELLN vec2(${COLS - 1}.,${ROWS - 1}.)\nstruct Lit { vec3 d; vec3 s; };")
rep("#ifdef LITE\n  float s=1.;\n#else\n",""); rep("float s=lampShadow(P,N)*cage;\n#endif\n","float s=lampShadow(P,N)*cage;\n")
open(p,'w').write(s)
