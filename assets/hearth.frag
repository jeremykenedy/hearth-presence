precision highp float;
varying vec2 uv;
uniform sampler2D frame, noiseMap, diffuseMap, normalMap;
uniform float material, frameMode;
uniform vec2 resolution;
uniform vec4 opening;
uniform float time, mode, color, brightness, thickness, size;
uniform float interior, fuel, turbulence, embers, logStyle, detail, drift, modernFinish, modernShape;

float densityNoise(vec3 p) {
    vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    vec2 r=texture2D(noiseMap,(i.xy+f.xy+vec2(37.,17.)*i.z+.5)/256.).rg;
    return mix(r.r,r.g,f.z);
}
float grain(vec2 p) {return densityNoise(vec3(p,1.))*.65+densityNoise(vec3(p*3.7,7.))*.35;}
float capsule(vec3 p,vec3 a,vec3 b,float r) {
    vec3 q=p-a,v=b-a;
    float extent=length(v);
    vec3 axis=v/extent;
    float axial=dot(q,axis);
    vec2 distance=vec2(length(q-axis*axial)-r,abs(axial-extent*.5)-extent*.5);
    return min(max(distance.x,distance.y),0.)+length(max(distance,0.));
}
float logs(vec3 p) {
    if(logStyle>1.5)return capsule(p,vec3(-.63,.13,.02),vec3(.63,.18,-.04),.105);
    float d=capsule(p,vec3(-.68,.10,.10),vec3(.57,.14,-.03),.10);
    if(logStyle>.5){
        d=min(d,capsule(p,vec3(-.55,.19,-.14),vec3(.44,.28,.16),.095));
        return min(d,capsule(p,vec3(-.48,.27,.19),vec3(.52,.14,-.18),.09));
    }
    d=min(d,capsule(p,vec3(-.5,.15,-.16),vec3(.67,.11,-.16),.095));
    return min(d,capsule(p,vec3(-.45,.28,.08),vec3(.43,.25,-.10),.105));
}
vec3 fireColor(float heat) {
    vec3 cool=vec3(.85,.095,.003), warm=vec3(1.25,.50,.065), hot=vec3(1.6,1.1,.37);
    if(color>1.5){cool=vec3(.035,.09,1.);warm=vec3(.06,.5,2.);hot=vec3(.8,1.8,2.8);}
    else if(color>.5){cool=vec3(.9,.09,.002);warm=vec3(2.,.8,.035);hot=vec3(2.6,2.1,.8);}
    if(color>2.5){cool=vec3(.31,.015,.7);warm=vec3(.8,.2,1.6);hot=vec3(1.9,1.5,2.5);}
    return mix(mix(cool,warm,smoothstep(.1,.55,heat)),hot,smoothstep(.6,1.,heat));
}
vec3 firebox(vec2 f,float flicker) {
    // Perspective rays expose the back and side walls as the firebox gets wider.
    vec3 ray=normalize(vec3((f.x-.5)*2.25,(f.y-.5)*1.65,-2.7));
    vec3 origin=vec3(0.,.70,2.8);
    float depth=(origin.z+.55)/-ray.z;
    vec3 hit=origin+ray*depth;
    vec2 wall=hit.xy;
    float mortar=1.;
    if(interior>.5 && interior<2.5){
        vec2 t=wall*vec2(6.,8.);
        if(interior<1.5)t=vec2((wall.x+wall.y)*8.,(wall.y-wall.x)*8.);
        t.x+=mod(floor(t.y),2.)*.5;
        vec2 cell=fract(t);
        mortar=smoothstep(.015,.06,min(min(cell.x,1.-cell.x),min(cell.y,1.-cell.y)));
    }
    float g=grain(wall*7.);
    vec3 brick=vec3(.16,.074,.042), stone=vec3(.068,.071,.078);
    vec3 base=interior>1.5&&interior<2.5?brick:stone;
    if(interior>2.5&&interior<3.5)base=vec3(.075,.085,.092);
    if(interior>3.5&&interior<4.5)base=vec3(.055,.065,.077)*(1.+.08*sin(wall.y*160.));
    if(interior>4.5)base=vec3(.23,.22,.19);
    base*=mix(.35,1.1,g)*mix(.18,1.,mortar);
    float cavity=smoothstep(0.,.16,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));
    float soot=1.-.57*smoothstep(.15,1.,f.y);
    float light=exp(-length(vec2((f.x-.5)*1.7,f.y*.85)) *2.4)*flicker;
    return base*soot*cavity*(.38+light*1.2)+base*fireColor(.33)*light*.16;
}
vec3 architecturalWall(vec2 p, vec2 a, vec2 b, float flicker) {
    vec2 surface=vec2(p.x*3.5,p.y*2.1);
    vec3 stone=texture2D(diffuseMap,surface).rgb;
    vec3 normal=normalize(texture2D(normalMap,surface).rgb*2.-1.);
    if(material>4.5)stone=mix(vec3(.18),vec3(.25),grain(p*21.));
    vec2 delta=max(max(a-p,p-b),0.);
    float distance=max(delta.x,delta.y);
    float reveal=1.-smoothstep(.003,.023,distance);
    float bevel=smoothstep(.022,.036,distance);
    float rim=exp(-abs(distance-.027)*700.);
    float diffuse=.48+.52*max(0.,dot(normal,normalize(vec3(-.4,.7,1.))));
    vec3 result=stone*diffuse*(.40+brightness*.5);
    if(material>1.5&&material<2.5){
        float molding=.74+.26*cos(distance*500.);
        float surround=1.-smoothstep(.035,.13,distance);
        result*=mix(1.,molding,surround);
    }
    result*=mix(.33,1.,bevel);
    result=mix(result,vec3(.018,.020,.022),reveal);
    result+=rim*vec3(.10,.085,.062);
    result+=stone*fireColor(.23)*exp(-distance*17.)*.12*flicker;
    float shelf=1.-smoothstep(.001,.006,abs(p.y-b.y-.045));
    result+=stone*.12*shelf;
    return result;
}
vec3 modernWall(vec2 p,vec2 a,vec2 b,float flicker) {
    float g=grain(p*vec2(16.,11.));
    vec3 plaster=mix(vec3(.095,.105,.115),vec3(.14,.15,.16),g);
    float slab=abs(p.x-.5)<.445 && p.y>.14 && p.y<.86?1.:0.;
    vec3 stone=vec3(.28,.27,.25)*(.94+.06*g);
    if(modernFinish>.5&&modernFinish<1.5)stone=vec3(.31,.27,.21)*(.72+.28*grain(p*vec2(9.,65.)));
    if(modernFinish>1.5&&modernFinish<2.5)stone=vec3(.21,.22,.23)*(.8+.2*g);
    if(modernFinish>2.5&&modernFinish<3.5)stone=vec3(.56,.54,.50)*(.90+.10*g);
    if(modernFinish>3.5&&modernFinish<4.5)stone=vec3(.25,.14,.065)*(.65+.35*grain(p*vec2(3.,185.)));
    if(modernFinish>4.5)stone=vec3(.065,.075,.085)*(.8+.2*g);
    float joint=smoothstep(.001,.003,abs(fract(p.x*4.)-.5));
    stone*=.9+.1*joint;
    vec2 d=max(max(a-p,p-b),0.);
    float edge=max(d.x,d.y);
    float lip=1.-smoothstep(.0015,.005,edge);
    vec3 result=mix(plaster,stone,slab);
    result=mix(result,vec3(.018,.022,.026),1.-smoothstep(.004,.009,edge));
    result+=vec3(.10,.058,.021)*exp(-edge*55.)*flicker;
    result+=vec3(.07)*lip;
    return result;
}
void main() {

    vec2 p=vec2(uv.x,1.-uv.y);
    p=(p-.5)*(1.+.0025*sin(time*.027)*drift)+.5;
    p+=drift*vec2(.0025*sin(time*.017),.0018*cos(time*.021));
    bool camp=mode>3.5, linear=mode>2.5&&!camp, naked=thickness<.01;
    vec4 box=opening/vec4(1672.,941.,1672.,941.);
    vec2 k=vec2(thickness,linear?thickness*.65+.35:thickness);
    vec2 a=box.xy*k,b=1.-(1.-box.zw)*k;
    if(linear){a=vec2(.065,.36-modernShape*.04);b=vec2(.935,.68+modernShape*.04);a*=k;b=1.-(1.-b)*k;}
    if(naked){a=vec2(.025,.065);b=vec2(.975,.94);}
    if(camp){a=vec2(.31,.28);b=vec2(.69,.83);}
    vec2 f=(p-a)/(b-a);f.y=1.-f.y;
    float flicker=.83+.08*sin(time*3.47)+.055*sin(time*7.61)+.035*sin(time*13.13);
    vec2 edge=min(f,1.-f);
    vec2 safe=max(k,vec2(.02));
    vec2 plate=mix(box.xy,box.zw,clamp(vec2(f.x,1.-f.y),0.,1.))+(min(p-a,0.)+max(p-b,0.))/safe;
    vec3 result=texture2D(frame,plate).rgb;
    if(frameMode<.5&&!camp)result=architecturalWall(p,a,b,flicker);
    if(linear)result=modernWall(p,a,b,flicker);
    if(camp)result=texture2D(frame,p).rgb;
    if(naked&&!camp)result=vec3(.012,.014,.018);
    float spill=exp(-length(max(max(a-p,p-b),0.))*11.);
    if(!camp)result=result*(.75+.15*flicker)+fireColor(.24)*spill*.018*flicker;
    if(min(edge.x,edge.y)>=0.) {
        vec3 base=camp?texture2D(frame,p).rgb:firebox(f,flicker);
        vec2 v=vec2((f.x-.5)*2.,f.y*1.50);
        vec3 origin=vec3(v,1.4),rd=vec3(0.,0.,-1.);
        bool gas=fuel>1.5;
        float depthToFuel=100.;
        if(fuel<.5 && v.y<.42){
            float distance=0.;
            for(int j=0;j<18;j++){
                vec3 s=origin+rd*distance;
                float d=logs(s);
                if(d<.002){
                    depthToFuel=distance;
                    float e=.003;
                    vec3 n=normalize(vec3(logs(s+vec3(e,0,0))-logs(s-vec3(e,0,0)),logs(s+vec3(0,e,0))-logs(s-vec3(0,e,0)),logs(s+vec3(0,0,e))-logs(s-vec3(0,0,e))));
                    float bark=grain(vec2(s.x*58.,atan(s.z,s.y-.15)*7.));
                    float crack=pow(.5+.5*sin(s.x*97.+densityNoise(s*26.)*7.),24.)*pow(densityNoise(s*23.),3.);
                    float ash=pow(densityNoise(s*vec3(12.,17.,9.)),3.);
                    vec3 charred=mix(vec3(.16,.095,.045),vec3(.38,.35,.31),ash);
                    float grooves=.5+.5*sin(s.x*156.+densityNoise(s*18.)*13.);
                    charred*=.40+.60*bark;
                    charred*=.76+.24*grooves;
                    if(abs(n.x)>.7){
                        float rings=.5+.5*sin(length(vec2(s.y-.15,s.z))*240.);
                        charred=mix(vec3(.16,.095,.045),vec3(.24,.16,.09),rings);
                    }
                    base=charred*(.70+.60*max(0.,dot(n,normalize(vec3(-.3,1.,.9)))))+fireColor(.4)*crack*.32*flicker;
                    break;
                }
                distance+=max(.006,d*.8);
                if(distance>1.95)break;
            }
        }
        float bed=(1.-smoothstep(.0,.11,abs(v.y-.055)));
        float bedNoise=densityNoise(vec3(v.x*30.,v.y*30.,3.));
        if(fuel>.5&&fuel<1.5)base+=fireColor(.45)*bed*(.08+.25*pow(bedNoise,3.))*flicker;
        if(gas){
            float pattern=fuel>3.5?densityNoise(vec3(v.x*28.,v.y*46.,9.)):grain(v*60.);
            vec3 surface=fuel>3.5?vec3(.16,.15,.13):fuel>2.5?vec3(.09,.16,.19):vec3(.03,.034,.04);
            base=mix(base,surface*(.2+pattern*.8)+fireColor(.35)*pattern*.055*flicker,bed);
        }
        // Independent turbulent density samples build a translucent flame volume.
        vec4 sum=vec4(0.);
        float height=(gas?.70:1.21)*size;
        float steps=max(12.,detail);
        for(int i=0;i<24;i++){
            if(float(i)>=steps)break;
            float z=.45-float(i)*.9/steps;
            vec3 s=vec3(v.x,v.y,z);
            float h=s.y/height;
            float t=time*.7;
            vec3 advection=vec3(s.x*9.,s.y*3.2-t*3.5,s.z*.7);
            float n=densityNoise(advection);
            float fine=densityNoise(advection*2.07+vec3(8.,-t*.72,3.));
            float micro=densityNoise(advection*4.13+vec3(1.,-t*.51,9.));
            float curl=(n-.5)*(.12+.22*h)*turbulence;
            float spread=gas?.97:.78;
            float wobble=.10*sin(s.y*5.7-t*1.3)+.045*sin(s.y*13.-t*1.9);
            float body=length(vec2((s.x+curl+wobble)/(spread*max(.20,1.-h*.68)),s.z/(gas?.19:.36)));
            float mixture=n*.30+fine*.43+micro*.27;
            float density=pow(max(0.,1.0-body+(mixture-.5)*3.0*turbulence),1.1);
            density*=smoothstep(.12,.23,density);
            float coalHeight=(s.y-.26)*7.;
            density+=exp(-abs(s.x)*3.5)*exp(-coalHeight*coalHeight)*.10;
            density*=(1.-smoothstep(.68,.88,abs(s.x)))*smoothstep(.16,.27,s.y)*(1.-smoothstep(.52,1.16,h));
            if(1.4-z>depthToFuel) density=0.;
            float localHeight=h;
            if(gas){
                float lane=floor((s.x+curl)*10.+.5);
                float local=(s.x+curl)*10.-lane;
                float flameHeight=.34+.55*densityNoise(vec3(lane*9.7,t*.8,s.z*6.));
                localHeight=s.y/(height*flameHeight);
                float width=max(.02,.45*(1.-localHeight*.85));
                float jet=length(vec2(local/width,s.z/.18));
                density=max(0.,1.10-jet+(n*.65+fine*.35-.5)*1.4*turbulence);
                density*=smoothstep(.04,.15,s.y)*(1.-smoothstep(.7,1.1,localHeight));
            }
            float alpha=1.-exp(-density*17./steps);
            float heat=clamp(density*1.05+(1.-localHeight)*.26,0.,.95);
            vec3 emission=fireColor(heat)*(.7+density*.35);
            sum.rgb+=(1.-sum.a)*emission*alpha;
            sum.a+=(1.-sum.a)*alpha;
        }
        result=base*(1.-sum.a*.65)+sum.rgb;
        if(embers>.01&&!gas){
            for(int i=0;i<8;i++){
                float seed=float(i);
                float age=fract(time*(.095+seed*.008)+seed*.371);
                float ex=sin(seed*71.17)*.49+sin(time*(.6+seed*.03)+seed)*age*.18;
                vec2 delta=(v-vec2(ex,.20+age*1.3))*vec2(1.,.6);
                float spark=exp(-dot(delta,delta)*39000.);
                result+=fireColor(.85)*spark*pow(1.-age,1.7)*embers;
            }
        }
        if(!camp)result*=smoothstep(0.,.012,min(edge.x,edge.y));
    }
    result*=brightness*(1.-.12*dot(uv-.5,uv-.5));
    // Smooth highlight compression keeps flame cores detailed on bright TV panels.
    gl_FragColor=vec4(result/(1.+max(result-1.,0.)*.4),1.);
}
