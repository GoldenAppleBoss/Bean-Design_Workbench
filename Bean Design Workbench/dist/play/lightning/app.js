(()=>{var wa,Aa,Ra,Ca,Ui,Pa;var Fi={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Bi={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},qu=0,Kl=1,Yu=2,wn=1,Zu=2,Da=3,Si=0,Qt=1,Sr=2,Gr=0,Oa=1,Ql=2,eh=3,th=4,$u=5,ki=100,Ju=101,Ku=102,Qu=103,ed=104,td=200,rd=201,id=202,ad=203,rh=204,ih=205,nd=206,sd=207,od=208,ld=209,hd=210,cd=211,ud=212,dd=213,pd=214,Bs=0,ks=1,zs=2,Fa=3,Vs=4,Hs=5,Gs=6,Ws=7,ah=0,fd=1,md=2,Lr=0,nh=1,sh=2,oh=3,lh=4,hh=5,ch=6,uh=7,dh=300,Mi=301,zi=302,js=303,Xs=304,An=306,qs=1e3,Wr=1001,Ys=1002,It=1003,gd=1004,Rn=1005,Ht=1006,Zs=1007,Ei=1008,dr=1009,ph=1010,fh=1011,Ba=1012,$s=1013,Ir=1014,pr=1015,Nr=1016,Js=1017,Ks=1018,ka=1020,mh=35902,gh=35899,_h=1021,vh=1022,or=1023,jr=1026,bi=1027,xh=1028,Qs=1029,Ti=1030,eo=1031,to=1033,Cn=33776,Pn=33777,Ln=33778,In=33779,ro=35840,io=35841,ao=35842,no=35843,so=36196,oo=37492,lo=37496,ho=37488,co=37489,Nn=37490,uo=37491,po=37808,fo=37809,mo=37810,go=37811,_o=37812,vo=37813,xo=37814,yo=37815,So=37816,Mo=37817,Eo=37818,bo=37819,To=37820,wo=37821,Ao=36492,Ro=36494,Co=36495,Po=36283,Lo=36284,Un=36285,Io=36286,Dn=2300,No=2301,Uo=2302,yh=2303,Sh=2400,Mh=2401,Eh=2402,_d=3200,bh=0,vd=1,ni="",fr="srgb",Vi="srgb-linear",On="linear",ct="srgb",Do=7680,xd=519,yd=512,Sd=513,Md=514,Oo=515,Ed=516,bd=517,Fo=518,Td=519,wd=35044,Th=35048,Fn="300 es",Ur=2e3,Bn=2001;function Ad(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function Rd(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function kn(e){return document.createElementNS("http://www.w3.org/1999/xhtml",e)}function Cd(){let e=kn("canvas");return e.style.display="block",e}var wh={},Hi=null;function Ah(...e){let t="THREE."+e.shift();Hi?Hi("log",t,...e):console.log(t,...e)}function Rh(e){let t=e[0];if(typeof t=="string"&&t.startsWith("TSL:")){let r=e[1];r&&r.isStackTrace?e[0]+=" "+r.getLocation():e[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return e}function je(...e){e=Rh(e);let t="THREE."+e.shift();if(Hi)Hi("warn",t,...e);else{let r=e[0];r&&r.isStackTrace?console.warn(r.getError(t)):console.warn(t,...e)}}function Ye(...e){e=Rh(e);let t="THREE."+e.shift();if(Hi)Hi("error",t,...e);else{let r=e[0];r&&r.isStackTrace?console.error(r.getError(t)):console.error(t,...e)}}function Gi(...e){let t=e.join(" ");t in wh||(wh[t]=!0,je(...e))}function Pd(e,t,r){return new Promise(function(i,a){function n(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:a();break;case e.TIMEOUT_EXPIRED:setTimeout(n,r);break;default:i()}}setTimeout(n,r)})}var Ld={[Bs]:ks,[zs]:Gs,[Vs]:Ws,[Fa]:Hs,[ks]:Bs,[Gs]:zs,[Ws]:Vs,[Hs]:Fa},si=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let r=this._listeners;r[e]===void 0&&(r[e]=[]),r[e].indexOf(t)===-1&&r[e].push(t)}hasEventListener(e,t){let r=this._listeners;return r===void 0?!1:r[e]!==void 0&&r[e].indexOf(t)!==-1}removeEventListener(e,t){let r=this._listeners;if(r===void 0)return;let i=r[e];if(i!==void 0){let a=i.indexOf(t);a!==-1&&i.splice(a,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let r=t[e.type];if(r!==void 0){e.target=this;let i=r.slice(0);for(let a=0,n=i.length;a<n;a++)i[a].call(this,e);e.target=null}}},Gt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Ch=1234567,za=Math.PI/180,Va=180/Math.PI;function Wi(){let e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,r=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Gt[e&255]+Gt[e>>8&255]+Gt[e>>16&255]+Gt[e>>24&255]+"-"+Gt[t&255]+Gt[t>>8&255]+"-"+Gt[t>>16&15|64]+Gt[t>>24&255]+"-"+Gt[r&63|128]+Gt[r>>8&255]+"-"+Gt[r>>16&255]+Gt[r>>24&255]+Gt[i&255]+Gt[i>>8&255]+Gt[i>>16&255]+Gt[i>>24&255]).toLowerCase()}function tt(e,t,r){return Math.max(t,Math.min(r,e))}function Bo(e,t){return(e%t+t)%t}function Id(e,t,r,i,a){return i+(e-t)*(a-i)/(r-t)}function Nd(e,t,r){return e!==t?(r-e)/(t-e):0}function Ha(e,t,r){return(1-r)*e+r*t}function Ud(e,t,r,i){return Ha(e,t,1-Math.exp(-r*i))}function Dd(e,t=1){return t-Math.abs(Bo(e,t*2)-t)}function Od(e,t,r){return e<=t?0:e>=r?1:(e=(e-t)/(r-t),e*e*(3-2*e))}function Fd(e,t,r){return e<=t?0:e>=r?1:(e=(e-t)/(r-t),e*e*e*(e*(e*6-15)+10))}function Bd(e,t){return e+Math.floor(Math.random()*(t-e+1))}function kd(e,t){return e+Math.random()*(t-e)}function zd(e){return e*(.5-Math.random())}function Vd(e){e!==void 0&&(Ch=e);let t=Ch+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Hd(e){return e*za}function Gd(e){return e*Va}function Wd(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e}function jd(e){return Math.pow(2,Math.ceil(Math.log(e)/Math.LN2))}function Xd(e){return Math.pow(2,Math.floor(Math.log(e)/Math.LN2))}function qd(e,t,r,i,a){let n=Math.cos,s=Math.sin,o=n(r/2),l=s(r/2),h=n((t+i)/2),u=s((t+i)/2),d=n((t-i)/2),c=s((t-i)/2),f=n((i-t)/2),x=s((i-t)/2);switch(a){case"XYX":e.set(o*u,l*d,l*c,o*h);break;case"YZY":e.set(l*c,o*u,l*d,o*h);break;case"ZXZ":e.set(l*d,l*c,o*u,o*h);break;case"XZX":e.set(o*u,l*x,l*f,o*h);break;case"YXY":e.set(l*f,o*u,l*x,o*h);break;case"ZYZ":e.set(l*x,l*f,o*u,o*h);break;default:je("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+a)}}function ji(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return e/4294967295;case Uint16Array:return e/65535;case Uint8Array:case Uint8ClampedArray:return e/255;case Int32Array:return Math.max(e/2147483647,-1);case Int16Array:return Math.max(e/32767,-1);case Int8Array:return Math.max(e/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function Yt(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return Math.round(e*4294967295);case Uint16Array:return Math.round(e*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(e*255);case Int32Array:return Math.round(e*2147483647);case Int16Array:return Math.round(e*32767);case Int8Array:return Math.round(e*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}var ko={DEG2RAD:za,RAD2DEG:Va,generateUUID:Wi,clamp:tt,euclideanModulo:Bo,mapLinear:Id,inverseLerp:Nd,lerp:Ha,damp:Ud,pingpong:Dd,smoothstep:Od,smootherstep:Fd,randInt:Bd,randFloat:kd,randFloatSpread:zd,seededRandom:Vd,degToRad:Hd,radToDeg:Gd,isPowerOfTwo:Wd,ceilPowerOfTwo:jd,floorPowerOfTwo:Xd,setQuaternionFromProperEuler:qd,normalize:Yt,denormalize:ji},Ze=(wa=class{constructor(t=0,r=0){this.x=t,this.y=r}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,r){return this.x=t,this.y=r,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,r){switch(t){case 0:this.x=r;break;case 1:this.y=r;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,r){return this.x=t.x+r.x,this.y=t.y+r.y,this}addScaledVector(t,r){return this.x+=t.x*r,this.y+=t.y*r,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,r){return this.x=t.x-r.x,this.y=t.y-r.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let r=this.x,i=this.y,a=t.elements;return this.x=a[0]*r+a[3]*i+a[6],this.y=a[1]*r+a[4]*i+a[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,r){return this.x=tt(this.x,t.x,r.x),this.y=tt(this.y,t.y,r.y),this}clampScalar(t,r){return this.x=tt(this.x,t,r),this.y=tt(this.y,t,r),this}clampLength(t,r){let i=this.length();return this.divideScalar(i||1).multiplyScalar(tt(i,t,r))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let r=Math.sqrt(this.lengthSq()*t.lengthSq());if(r===0)return Math.PI/2;let i=this.dot(t)/r;return Math.acos(tt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let r=this.x-t.x,i=this.y-t.y;return r*r+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,r){return this.x+=(t.x-this.x)*r,this.y+=(t.y-this.y)*r,this}lerpVectors(t,r,i){return this.x=t.x+(r.x-t.x)*i,this.y=t.y+(r.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,r=0){return this.x=t[r],this.y=t[r+1],this}toArray(t=[],r=0){return t[r]=this.x,t[r+1]=this.y,t}fromBufferAttribute(t,r){return this.x=t.getX(r),this.y=t.getY(r),this}rotateAround(t,r){let i=Math.cos(r),a=Math.sin(r),n=this.x-t.x,s=this.y-t.y;return this.x=n*i-s*a+t.x,this.y=n*a+s*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},wa.prototype.isVector2=!0,wa),er=class{constructor(e=0,t=0,r=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=r,this._w=i}static slerpFlat(e,t,r,i,a,n,s){let o=r[i+0],l=r[i+1],h=r[i+2],u=r[i+3],d=a[n+0],c=a[n+1],f=a[n+2],x=a[n+3];if(u!==x||o!==d||l!==c||h!==f){let v=o*d+l*c+h*f+u*x;v<0&&(d=-d,c=-c,f=-f,x=-x,v=-v);let g=1-s;if(v<.9995){let p=Math.acos(v),y=Math.sin(p);g=Math.sin(g*p)/y,s=Math.sin(s*p)/y,o=o*g+d*s,l=l*g+c*s,h=h*g+f*s,u=u*g+x*s}else{o=o*g+d*s,l=l*g+c*s,h=h*g+f*s,u=u*g+x*s;let p=1/Math.sqrt(o*o+l*l+h*h+u*u);o*=p,l*=p,h*=p,u*=p}}e[t]=o,e[t+1]=l,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,r,i,a,n){let s=r[i],o=r[i+1],l=r[i+2],h=r[i+3],u=a[n],d=a[n+1],c=a[n+2],f=a[n+3];return e[t]=s*f+h*u+o*c-l*d,e[t+1]=o*f+h*d+l*u-s*c,e[t+2]=l*f+h*c+s*d-o*u,e[t+3]=h*f-s*u-o*d-l*c,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,r,i){return this._x=e,this._y=t,this._z=r,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let r=e._x,i=e._y,a=e._z,n=e._order,s=Math.cos,o=Math.sin,l=s(r/2),h=s(i/2),u=s(a/2),d=o(r/2),c=o(i/2),f=o(a/2);switch(n){case"XYZ":this._x=d*h*u+l*c*f,this._y=l*c*u-d*h*f,this._z=l*h*f+d*c*u,this._w=l*h*u-d*c*f;break;case"YXZ":this._x=d*h*u+l*c*f,this._y=l*c*u-d*h*f,this._z=l*h*f-d*c*u,this._w=l*h*u+d*c*f;break;case"ZXY":this._x=d*h*u-l*c*f,this._y=l*c*u+d*h*f,this._z=l*h*f+d*c*u,this._w=l*h*u-d*c*f;break;case"ZYX":this._x=d*h*u-l*c*f,this._y=l*c*u+d*h*f,this._z=l*h*f-d*c*u,this._w=l*h*u+d*c*f;break;case"YZX":this._x=d*h*u+l*c*f,this._y=l*c*u+d*h*f,this._z=l*h*f-d*c*u,this._w=l*h*u-d*c*f;break;case"XZY":this._x=d*h*u-l*c*f,this._y=l*c*u-d*h*f,this._z=l*h*f+d*c*u,this._w=l*h*u+d*c*f;break;default:je("Quaternion: .setFromEuler() encountered an unknown order: "+n)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let r=t/2,i=Math.sin(r);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(r),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,r=t[0],i=t[4],a=t[8],n=t[1],s=t[5],o=t[9],l=t[2],h=t[6],u=t[10],d=r+s+u;if(d>0){let c=.5/Math.sqrt(d+1);this._w=.25/c,this._x=(h-o)*c,this._y=(a-l)*c,this._z=(n-i)*c}else if(r>s&&r>u){let c=2*Math.sqrt(1+r-s-u);this._w=(h-o)/c,this._x=.25*c,this._y=(i+n)/c,this._z=(a+l)/c}else if(s>u){let c=2*Math.sqrt(1+s-r-u);this._w=(a-l)/c,this._x=(i+n)/c,this._y=.25*c,this._z=(o+h)/c}else{let c=2*Math.sqrt(1+u-r-s);this._w=(n-i)/c,this._x=(a+l)/c,this._y=(o+h)/c,this._z=.25*c}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let r=e.dot(t)+1;return r<1e-8?(r=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=r):(this._x=0,this._y=-e.z,this._z=e.y,this._w=r)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=r),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(tt(this.dot(e),-1,1)))}rotateTowards(e,t){let r=this.angleTo(e);if(r===0)return this;let i=Math.min(1,t/r);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let r=e._x,i=e._y,a=e._z,n=e._w,s=t._x,o=t._y,l=t._z,h=t._w;return this._x=r*h+n*s+i*l-a*o,this._y=i*h+n*o+a*s-r*l,this._z=a*h+n*l+r*o-i*s,this._w=n*h-r*s-i*o-a*l,this._onChangeCallback(),this}slerp(e,t){let r=e._x,i=e._y,a=e._z,n=e._w,s=this.dot(e);s<0&&(r=-r,i=-i,a=-a,n=-n,s=-s);let o=1-t;if(s<.9995){let l=Math.acos(s),h=Math.sin(l);o=Math.sin(o*l)/h,t=Math.sin(t*l)/h,this._x=this._x*o+r*t,this._y=this._y*o+i*t,this._z=this._z*o+a*t,this._w=this._w*o+n*t,this._onChangeCallback()}else this._x=this._x*o+r*t,this._y=this._y*o+i*t,this._z=this._z*o+a*t,this._w=this._w*o+n*t,this.normalize();return this}slerpQuaternions(e,t,r){return this.copy(e).slerp(t,r)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),r=Math.random(),i=Math.sqrt(1-r),a=Math.sqrt(r);return this.set(i*Math.sin(e),i*Math.cos(e),a*Math.sin(t),a*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},O=(Aa=class{constructor(t=0,r=0,i=0){this.x=t,this.y=r,this.z=i}set(t,r,i){return i===void 0&&(i=this.z),this.x=t,this.y=r,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,r){switch(t){case 0:this.x=r;break;case 1:this.y=r;break;case 2:this.z=r;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,r){return this.x=t.x+r.x,this.y=t.y+r.y,this.z=t.z+r.z,this}addScaledVector(t,r){return this.x+=t.x*r,this.y+=t.y*r,this.z+=t.z*r,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,r){return this.x=t.x-r.x,this.y=t.y-r.y,this.z=t.z-r.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,r){return this.x=t.x*r.x,this.y=t.y*r.y,this.z=t.z*r.z,this}applyEuler(t){return this.applyQuaternion(Ph.setFromEuler(t))}applyAxisAngle(t,r){return this.applyQuaternion(Ph.setFromAxisAngle(t,r))}applyMatrix3(t){let r=this.x,i=this.y,a=this.z,n=t.elements;return this.x=n[0]*r+n[3]*i+n[6]*a,this.y=n[1]*r+n[4]*i+n[7]*a,this.z=n[2]*r+n[5]*i+n[8]*a,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let r=this.x,i=this.y,a=this.z,n=t.elements,s=1/(n[3]*r+n[7]*i+n[11]*a+n[15]);return this.x=(n[0]*r+n[4]*i+n[8]*a+n[12])*s,this.y=(n[1]*r+n[5]*i+n[9]*a+n[13])*s,this.z=(n[2]*r+n[6]*i+n[10]*a+n[14])*s,this}applyQuaternion(t){let r=this.x,i=this.y,a=this.z,n=t.x,s=t.y,o=t.z,l=t.w,h=2*(s*a-o*i),u=2*(o*r-n*a),d=2*(n*i-s*r);return this.x=r+l*h+s*d-o*u,this.y=i+l*u+o*h-n*d,this.z=a+l*d+n*u-s*h,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let r=this.x,i=this.y,a=this.z,n=t.elements;return this.x=n[0]*r+n[4]*i+n[8]*a,this.y=n[1]*r+n[5]*i+n[9]*a,this.z=n[2]*r+n[6]*i+n[10]*a,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,r){return this.x=tt(this.x,t.x,r.x),this.y=tt(this.y,t.y,r.y),this.z=tt(this.z,t.z,r.z),this}clampScalar(t,r){return this.x=tt(this.x,t,r),this.y=tt(this.y,t,r),this.z=tt(this.z,t,r),this}clampLength(t,r){let i=this.length();return this.divideScalar(i||1).multiplyScalar(tt(i,t,r))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,r){return this.x+=(t.x-this.x)*r,this.y+=(t.y-this.y)*r,this.z+=(t.z-this.z)*r,this}lerpVectors(t,r,i){return this.x=t.x+(r.x-t.x)*i,this.y=t.y+(r.y-t.y)*i,this.z=t.z+(r.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,r){let i=t.x,a=t.y,n=t.z,s=r.x,o=r.y,l=r.z;return this.x=a*l-n*o,this.y=n*s-i*l,this.z=i*o-a*s,this}projectOnVector(t){let r=t.lengthSq();if(r===0)return this.set(0,0,0);let i=t.dot(this)/r;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return zo.copy(this).projectOnVector(t),this.sub(zo)}reflect(t){return this.sub(zo.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let r=Math.sqrt(this.lengthSq()*t.lengthSq());if(r===0)return Math.PI/2;let i=this.dot(t)/r;return Math.acos(tt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let r=this.x-t.x,i=this.y-t.y,a=this.z-t.z;return r*r+i*i+a*a}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,r,i){let a=Math.sin(r)*t;return this.x=a*Math.sin(i),this.y=Math.cos(r)*t,this.z=a*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,r,i){return this.x=t*Math.sin(r),this.y=i,this.z=t*Math.cos(r),this}setFromMatrixPosition(t){let r=t.elements;return this.x=r[12],this.y=r[13],this.z=r[14],this}setFromMatrixScale(t){let r=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),a=this.setFromMatrixColumn(t,2).length();return this.x=r,this.y=i,this.z=a,this}setFromMatrixColumn(t,r){return this.fromArray(t.elements,r*4)}setFromMatrix3Column(t,r){return this.fromArray(t.elements,r*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,r=0){return this.x=t[r],this.y=t[r+1],this.z=t[r+2],this}toArray(t=[],r=0){return t[r]=this.x,t[r+1]=this.y,t[r+2]=this.z,t}fromBufferAttribute(t,r){return this.x=t.getX(r),this.y=t.getY(r),this.z=t.getZ(r),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,r=Math.random()*2-1,i=Math.sqrt(1-r*r);return this.x=i*Math.cos(t),this.y=r,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Aa.prototype.isVector3=!0,Aa),zo=new O,Ph=new er,Je=(Ra=class{constructor(t,r,i,a,n,s,o,l,h){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,r,i,a,n,s,o,l,h)}set(t,r,i,a,n,s,o,l,h){let u=this.elements;return u[0]=t,u[1]=a,u[2]=o,u[3]=r,u[4]=n,u[5]=l,u[6]=i,u[7]=s,u[8]=h,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let r=this.elements,i=t.elements;return r[0]=i[0],r[1]=i[1],r[2]=i[2],r[3]=i[3],r[4]=i[4],r[5]=i[5],r[6]=i[6],r[7]=i[7],r[8]=i[8],this}extractBasis(t,r,i){return t.setFromMatrix3Column(this,0),r.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let r=t.elements;return this.set(r[0],r[4],r[8],r[1],r[5],r[9],r[2],r[6],r[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,r){let i=t.elements,a=r.elements,n=this.elements,s=i[0],o=i[3],l=i[6],h=i[1],u=i[4],d=i[7],c=i[2],f=i[5],x=i[8],v=a[0],g=a[3],p=a[6],y=a[1],I=a[4],E=a[7],b=a[2],w=a[5],R=a[8];return n[0]=s*v+o*y+l*b,n[3]=s*g+o*I+l*w,n[6]=s*p+o*E+l*R,n[1]=h*v+u*y+d*b,n[4]=h*g+u*I+d*w,n[7]=h*p+u*E+d*R,n[2]=c*v+f*y+x*b,n[5]=c*g+f*I+x*w,n[8]=c*p+f*E+x*R,this}multiplyScalar(t){let r=this.elements;return r[0]*=t,r[3]*=t,r[6]*=t,r[1]*=t,r[4]*=t,r[7]*=t,r[2]*=t,r[5]*=t,r[8]*=t,this}determinant(){let t=this.elements,r=t[0],i=t[1],a=t[2],n=t[3],s=t[4],o=t[5],l=t[6],h=t[7],u=t[8];return r*s*u-r*o*h-i*n*u+i*o*l+a*n*h-a*s*l}invert(){let t=this.elements,r=t[0],i=t[1],a=t[2],n=t[3],s=t[4],o=t[5],l=t[6],h=t[7],u=t[8],d=u*s-o*h,c=o*l-u*n,f=h*n-s*l,x=r*d+i*c+a*f;if(x===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/x;return t[0]=d*v,t[1]=(a*h-u*i)*v,t[2]=(o*i-a*s)*v,t[3]=c*v,t[4]=(u*r-a*l)*v,t[5]=(a*n-o*r)*v,t[6]=f*v,t[7]=(i*l-h*r)*v,t[8]=(s*r-i*n)*v,this}transpose(){let t,r=this.elements;return t=r[1],r[1]=r[3],r[3]=t,t=r[2],r[2]=r[6],r[6]=t,t=r[5],r[5]=r[7],r[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let r=this.elements;return t[0]=r[0],t[1]=r[3],t[2]=r[6],t[3]=r[1],t[4]=r[4],t[5]=r[7],t[6]=r[2],t[7]=r[5],t[8]=r[8],this}setUvTransform(t,r,i,a,n,s,o){let l=Math.cos(n),h=Math.sin(n);return this.set(i*l,i*h,-i*(l*s+h*o)+s+t,-a*h,a*l,-a*(-h*s+l*o)+o+r,0,0,1),this}scale(t,r){return Gi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Vo.makeScale(t,r)),this}rotate(t){return Gi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Vo.makeRotation(-t)),this}translate(t,r){return Gi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Vo.makeTranslation(t,r)),this}makeTranslation(t,r){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,r,0,0,1),this}makeRotation(t){let r=Math.cos(t),i=Math.sin(t);return this.set(r,-i,0,i,r,0,0,0,1),this}makeScale(t,r){return this.set(t,0,0,0,r,0,0,0,1),this}equals(t){let r=this.elements,i=t.elements;for(let a=0;a<9;a++)if(r[a]!==i[a])return!1;return!0}fromArray(t,r=0){for(let i=0;i<9;i++)this.elements[i]=t[i+r];return this}toArray(t=[],r=0){let i=this.elements;return t[r]=i[0],t[r+1]=i[1],t[r+2]=i[2],t[r+3]=i[3],t[r+4]=i[4],t[r+5]=i[5],t[r+6]=i[6],t[r+7]=i[7],t[r+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Ra.prototype.isMatrix3=!0,Ra),Vo=new Je,Lh=new Je().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Ih=new Je().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Yd(){let e={enabled:!0,workingColorSpace:Vi,spaces:{},convert:function(a,n,s){return this.enabled===!1||n===s||!n||!s||(this.spaces[n].transfer===ct&&(a.r=Xr(a.r),a.g=Xr(a.g),a.b=Xr(a.b)),this.spaces[n].primaries!==this.spaces[s].primaries&&(a.applyMatrix3(this.spaces[n].toXYZ),a.applyMatrix3(this.spaces[s].fromXYZ)),this.spaces[s].transfer===ct&&(a.r=Xi(a.r),a.g=Xi(a.g),a.b=Xi(a.b))),a},workingToColorSpace:function(a,n){return this.convert(a,this.workingColorSpace,n)},colorSpaceToWorking:function(a,n){return this.convert(a,n,this.workingColorSpace)},getPrimaries:function(a){return this.spaces[a].primaries},getTransfer:function(a){return a===ni?On:this.spaces[a].transfer},getToneMappingMode:function(a){return this.spaces[a].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(a,n=this.workingColorSpace){return a.fromArray(this.spaces[n].luminanceCoefficients)},define:function(a){Object.assign(this.spaces,a)},_getMatrix:function(a,n,s){return a.copy(this.spaces[n].toXYZ).multiply(this.spaces[s].fromXYZ)},_getDrawingBufferColorSpace:function(a){return this.spaces[a].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(a=this.workingColorSpace){return this.spaces[a].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(a,n){return Gi("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),e.workingToColorSpace(a,n)},toWorkingColorSpace:function(a,n){return Gi("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),e.colorSpaceToWorking(a,n)}},t=[.64,.33,.3,.6,.15,.06],r=[.2126,.7152,.0722],i=[.3127,.329];return e.define({[Vi]:{primaries:t,whitePoint:i,transfer:On,toXYZ:Lh,fromXYZ:Ih,luminanceCoefficients:r,workingColorSpaceConfig:{unpackColorSpace:fr},outputColorSpaceConfig:{drawingBufferColorSpace:fr}},[fr]:{primaries:t,whitePoint:i,transfer:ct,toXYZ:Lh,fromXYZ:Ih,luminanceCoefficients:r,outputColorSpaceConfig:{drawingBufferColorSpace:fr}}}),e}var nt=Yd();function Xr(e){return e<.04045?e*.0773993808:Math.pow(e*.9478672986+.0521327014,2.4)}function Xi(e){return e<.0031308?e*12.92:1.055*Math.pow(e,.41666)-.055}var qi,Zd=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let r;if(e instanceof HTMLCanvasElement)r=e;else{qi===void 0&&(qi=kn("canvas")),qi.width=e.width,qi.height=e.height;let i=qi.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),r=qi}return r.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=kn("canvas");t.width=e.width,t.height=e.height;let r=t.getContext("2d");r.drawImage(e,0,0,e.width,e.height);let i=r.getImageData(0,0,e.width,e.height),a=i.data;for(let n=0;n<a.length;n++)a[n]=Xr(a[n]/255)*255;return r.putImageData(i,0,0),t}else if(e.data){let t=e.data.slice(0);for(let r=0;r<t.length;r++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[r]=Math.floor(Xr(t[r]/255)*255):t[r]=Xr(t[r]);return{data:t,width:e.width,height:e.height}}else return je("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},$d=0,Ho=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:$d++}),this.uuid=Wi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let r={uuid:this.uuid,url:""},i=this.data;if(i!==null){let a;if(Array.isArray(i)){a=[];for(let n=0,s=i.length;n<s;n++)i[n].isDataTexture?a.push(Go(i[n].image)):a.push(Go(i[n]))}else a=Go(i);r.url=a}return t||(e.images[this.uuid]=r),r}};function Go(e){return typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap?Zd.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(je("Texture: Unable to serialize Texture."),{})}var Jd=0,Wo=new O,Mr=class Os extends si{constructor(t=Os.DEFAULT_IMAGE,r=Os.DEFAULT_MAPPING,i=Wr,a=Wr,n=Ht,s=Ei,o=or,l=dr,h=Os.DEFAULT_ANISOTROPY,u=ni){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Jd++}),this.uuid=Wi(),this.name="",this.source=new Ho(t),this.mipmaps=[],this.mapping=r,this.channel=0,this.wrapS=i,this.wrapT=a,this.magFilter=n,this.minFilter=s,this.anisotropy=h,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Ze(0,0),this.repeat=new Ze(1,1),this.center=new Ze(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Je,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(Wo).x}get height(){return this.source.getSize(Wo).y}get depth(){return this.source.getSize(Wo).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,r){this.updateRanges.push({start:t,count:r})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let r in t){let i=t[r];if(i===void 0){je(`Texture.setValues(): parameter '${r}' has value of undefined.`);continue}let a=this[r];if(a===void 0){je(`Texture.setValues(): property '${r}' does not exist.`);continue}a&&i&&a.isVector2&&i.isVector2||a&&i&&a.isVector3&&i.isVector3||a&&i&&a.isMatrix3&&i.isMatrix3?a.copy(i):this[r]=i}}toJSON(t){let r=t===void 0||typeof t=="string";if(!r&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),r||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==dh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case qs:t.x=t.x-Math.floor(t.x);break;case Wr:t.x=t.x<0?0:1;break;case Ys:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case qs:t.y=t.y-Math.floor(t.y);break;case Wr:t.y=t.y<0?0:1;break;case Ys:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Mr.DEFAULT_IMAGE=null,Mr.DEFAULT_MAPPING=dh,Mr.DEFAULT_ANISOTROPY=1;var bt=(Ca=class{constructor(t=0,r=0,i=0,a=1){this.x=t,this.y=r,this.z=i,this.w=a}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,r,i,a){return this.x=t,this.y=r,this.z=i,this.w=a,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,r){switch(t){case 0:this.x=r;break;case 1:this.y=r;break;case 2:this.z=r;break;case 3:this.w=r;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,r){return this.x=t.x+r.x,this.y=t.y+r.y,this.z=t.z+r.z,this.w=t.w+r.w,this}addScaledVector(t,r){return this.x+=t.x*r,this.y+=t.y*r,this.z+=t.z*r,this.w+=t.w*r,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,r){return this.x=t.x-r.x,this.y=t.y-r.y,this.z=t.z-r.z,this.w=t.w-r.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let r=this.x,i=this.y,a=this.z,n=this.w,s=t.elements;return this.x=s[0]*r+s[4]*i+s[8]*a+s[12]*n,this.y=s[1]*r+s[5]*i+s[9]*a+s[13]*n,this.z=s[2]*r+s[6]*i+s[10]*a+s[14]*n,this.w=s[3]*r+s[7]*i+s[11]*a+s[15]*n,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let r=Math.sqrt(1-t.w*t.w);return r<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/r,this.y=t.y/r,this.z=t.z/r),this}setAxisAngleFromRotationMatrix(t){let r,i,a,n,s=t.elements,o=s[0],l=s[4],h=s[8],u=s[1],d=s[5],c=s[9],f=s[2],x=s[6],v=s[10];if(Math.abs(l-u)<.01&&Math.abs(h-f)<.01&&Math.abs(c-x)<.01){if(Math.abs(l+u)<.1&&Math.abs(h+f)<.1&&Math.abs(c+x)<.1&&Math.abs(o+d+v-3)<.1)return this.set(1,0,0,0),this;r=Math.PI;let p=(o+1)/2,y=(d+1)/2,I=(v+1)/2,E=(l+u)/4,b=(h+f)/4,w=(c+x)/4;return p>y&&p>I?p<.01?(i=0,a=.707106781,n=.707106781):(i=Math.sqrt(p),a=E/i,n=b/i):y>I?y<.01?(i=.707106781,a=0,n=.707106781):(a=Math.sqrt(y),i=E/a,n=w/a):I<.01?(i=.707106781,a=.707106781,n=0):(n=Math.sqrt(I),i=b/n,a=w/n),this.set(i,a,n,r),this}let g=Math.sqrt((x-c)*(x-c)+(h-f)*(h-f)+(u-l)*(u-l));return Math.abs(g)<.001&&(g=1),this.x=(x-c)/g,this.y=(h-f)/g,this.z=(u-l)/g,this.w=Math.acos((o+d+v-1)/2),this}setFromMatrixPosition(t){let r=t.elements;return this.x=r[12],this.y=r[13],this.z=r[14],this.w=r[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,r){return this.x=tt(this.x,t.x,r.x),this.y=tt(this.y,t.y,r.y),this.z=tt(this.z,t.z,r.z),this.w=tt(this.w,t.w,r.w),this}clampScalar(t,r){return this.x=tt(this.x,t,r),this.y=tt(this.y,t,r),this.z=tt(this.z,t,r),this.w=tt(this.w,t,r),this}clampLength(t,r){let i=this.length();return this.divideScalar(i||1).multiplyScalar(tt(i,t,r))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,r){return this.x+=(t.x-this.x)*r,this.y+=(t.y-this.y)*r,this.z+=(t.z-this.z)*r,this.w+=(t.w-this.w)*r,this}lerpVectors(t,r,i){return this.x=t.x+(r.x-t.x)*i,this.y=t.y+(r.y-t.y)*i,this.z=t.z+(r.z-t.z)*i,this.w=t.w+(r.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,r=0){return this.x=t[r],this.y=t[r+1],this.z=t[r+2],this.w=t[r+3],this}toArray(t=[],r=0){return t[r]=this.x,t[r+1]=this.y,t[r+2]=this.z,t[r+3]=this.w,t}fromBufferAttribute(t,r){return this.x=t.getX(r),this.y=t.getY(r),this.z=t.getZ(r),this.w=t.getW(r),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Ca.prototype.isVector4=!0,Ca),Kd=class extends si{constructor(e=1,t=1,r={}){super(),r=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ht,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},r),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=r.depth,this.scissor=new bt(0,0,e,t),this.scissorTest=!1,this.viewport=new bt(0,0,e,t),this.textures=[];let i={width:e,height:t,depth:r.depth},a=new Mr(i),n=r.count;for(let s=0;s<n;s++)this.textures[s]=a.clone(),this.textures[s].isRenderTargetTexture=!0,this.textures[s].renderTarget=this;this._setTextureOptions(r),this.depthBuffer=r.depthBuffer,this.stencilBuffer=r.stencilBuffer,this.resolveColorBuffer=r.resolveColorBuffer,this.resolveDepthBuffer=r.resolveDepthBuffer,this.resolveStencilBuffer=r.resolveStencilBuffer,this.storeMultisampledColorBuffer=r.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=r.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=r.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=r.depthTexture,this.samples=r.samples,this.multiview=r.multiview,this.useArrayDepthTexture=r.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Ht,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let r=0;r<this.textures.length;r++)this.textures[r].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,r=1){if(this.width!==e||this.height!==t||this.depth!==r){this.width=e,this.height=t,this.depth=r;for(let i=0,a=this.textures.length;i<a;i++)this.textures[i].image.width=e,this.textures[i].image.height=t,this.textures[i].image.depth=r,this.textures[i].isData3DTexture!==!0&&(this.textures[i].isArrayTexture=this.textures[i].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,r=e.textures.length;t<r;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let i=Object.assign({},e.textures[t].image);this.textures[t].source=new Ho(i)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},mr=class extends Kd{constructor(e=1,t=1,r={}){super(e,t,r),this.isWebGLRenderTarget=!0}},Nh=class extends Mr{constructor(e=null,t=1,r=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:r,depth:i},this.magFilter=It,this.minFilter=It,this.wrapR=Wr,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},Qd=class extends Mr{constructor(e=null,t=1,r=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:r,depth:i},this.magFilter=It,this.minFilter=It,this.wrapR=Wr,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},We=(Ui=class{constructor(t,r,i,a,n,s,o,l,h,u,d,c,f,x,v,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,r,i,a,n,s,o,l,h,u,d,c,f,x,v,g)}set(t,r,i,a,n,s,o,l,h,u,d,c,f,x,v,g){let p=this.elements;return p[0]=t,p[4]=r,p[8]=i,p[12]=a,p[1]=n,p[5]=s,p[9]=o,p[13]=l,p[2]=h,p[6]=u,p[10]=d,p[14]=c,p[3]=f,p[7]=x,p[11]=v,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ui().fromArray(this.elements)}copy(t){let r=this.elements,i=t.elements;return r[0]=i[0],r[1]=i[1],r[2]=i[2],r[3]=i[3],r[4]=i[4],r[5]=i[5],r[6]=i[6],r[7]=i[7],r[8]=i[8],r[9]=i[9],r[10]=i[10],r[11]=i[11],r[12]=i[12],r[13]=i[13],r[14]=i[14],r[15]=i[15],this}copyPosition(t){let r=this.elements,i=t.elements;return r[12]=i[12],r[13]=i[13],r[14]=i[14],this}setFromMatrix3(t){let r=t.elements;return this.set(r[0],r[3],r[6],0,r[1],r[4],r[7],0,r[2],r[5],r[8],0,0,0,0,1),this}extractBasis(t,r,i){return this.determinantAffine()===0?(t.set(1,0,0),r.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),r.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,r,i){return this.set(t.x,r.x,i.x,0,t.y,r.y,i.y,0,t.z,r.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let r=this.elements,i=t.elements,a=1/Yi.setFromMatrixColumn(t,0).length(),n=1/Yi.setFromMatrixColumn(t,1).length(),s=1/Yi.setFromMatrixColumn(t,2).length();return r[0]=i[0]*a,r[1]=i[1]*a,r[2]=i[2]*a,r[3]=0,r[4]=i[4]*n,r[5]=i[5]*n,r[6]=i[6]*n,r[7]=0,r[8]=i[8]*s,r[9]=i[9]*s,r[10]=i[10]*s,r[11]=0,r[12]=0,r[13]=0,r[14]=0,r[15]=1,this}makeRotationFromEuler(t){let r=this.elements,i=t.x,a=t.y,n=t.z,s=Math.cos(i),o=Math.sin(i),l=Math.cos(a),h=Math.sin(a),u=Math.cos(n),d=Math.sin(n);if(t.order==="XYZ"){let c=s*u,f=s*d,x=o*u,v=o*d;r[0]=l*u,r[4]=-l*d,r[8]=h,r[1]=f+x*h,r[5]=c-v*h,r[9]=-o*l,r[2]=v-c*h,r[6]=x+f*h,r[10]=s*l}else if(t.order==="YXZ"){let c=l*u,f=l*d,x=h*u,v=h*d;r[0]=c+v*o,r[4]=x*o-f,r[8]=s*h,r[1]=s*d,r[5]=s*u,r[9]=-o,r[2]=f*o-x,r[6]=v+c*o,r[10]=s*l}else if(t.order==="ZXY"){let c=l*u,f=l*d,x=h*u,v=h*d;r[0]=c-v*o,r[4]=-s*d,r[8]=x+f*o,r[1]=f+x*o,r[5]=s*u,r[9]=v-c*o,r[2]=-s*h,r[6]=o,r[10]=s*l}else if(t.order==="ZYX"){let c=s*u,f=s*d,x=o*u,v=o*d;r[0]=l*u,r[4]=x*h-f,r[8]=c*h+v,r[1]=l*d,r[5]=v*h+c,r[9]=f*h-x,r[2]=-h,r[6]=o*l,r[10]=s*l}else if(t.order==="YZX"){let c=s*l,f=s*h,x=o*l,v=o*h;r[0]=l*u,r[4]=v-c*d,r[8]=x*d+f,r[1]=d,r[5]=s*u,r[9]=-o*u,r[2]=-h*u,r[6]=f*d+x,r[10]=c-v*d}else if(t.order==="XZY"){let c=s*l,f=s*h,x=o*l,v=o*h;r[0]=l*u,r[4]=-d,r[8]=h*u,r[1]=c*d+v,r[5]=s*u,r[9]=f*d-x,r[2]=x*d-f,r[6]=o*u,r[10]=v*d+c}return r[3]=0,r[7]=0,r[11]=0,r[12]=0,r[13]=0,r[14]=0,r[15]=1,this}makeRotationFromQuaternion(t){return this.compose(ep,t,tp)}lookAt(t,r,i){let a=this.elements;return lr.subVectors(t,r),lr.lengthSq()===0&&(lr.z=1),lr.normalize(),oi.crossVectors(i,lr),oi.lengthSq()===0&&(Math.abs(i.z)===1?lr.x+=1e-4:lr.z+=1e-4,lr.normalize(),oi.crossVectors(i,lr)),oi.normalize(),zn.crossVectors(lr,oi),a[0]=oi.x,a[4]=zn.x,a[8]=lr.x,a[1]=oi.y,a[5]=zn.y,a[9]=lr.y,a[2]=oi.z,a[6]=zn.z,a[10]=lr.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,r){let i=t.elements,a=r.elements,n=this.elements,s=i[0],o=i[4],l=i[8],h=i[12],u=i[1],d=i[5],c=i[9],f=i[13],x=i[2],v=i[6],g=i[10],p=i[14],y=i[3],I=i[7],E=i[11],b=i[15],w=a[0],R=a[4],S=a[8],T=a[12],H=a[1],N=a[5],B=a[9],$=a[13],C=a[2],k=a[6],ae=a[10],z=a[14],ge=a[3],Z=a[7],ee=a[11],ce=a[15];return n[0]=s*w+o*H+l*C+h*ge,n[4]=s*R+o*N+l*k+h*Z,n[8]=s*S+o*B+l*ae+h*ee,n[12]=s*T+o*$+l*z+h*ce,n[1]=u*w+d*H+c*C+f*ge,n[5]=u*R+d*N+c*k+f*Z,n[9]=u*S+d*B+c*ae+f*ee,n[13]=u*T+d*$+c*z+f*ce,n[2]=x*w+v*H+g*C+p*ge,n[6]=x*R+v*N+g*k+p*Z,n[10]=x*S+v*B+g*ae+p*ee,n[14]=x*T+v*$+g*z+p*ce,n[3]=y*w+I*H+E*C+b*ge,n[7]=y*R+I*N+E*k+b*Z,n[11]=y*S+I*B+E*ae+b*ee,n[15]=y*T+I*$+E*z+b*ce,this}multiplyScalar(t){let r=this.elements;return r[0]*=t,r[4]*=t,r[8]*=t,r[12]*=t,r[1]*=t,r[5]*=t,r[9]*=t,r[13]*=t,r[2]*=t,r[6]*=t,r[10]*=t,r[14]*=t,r[3]*=t,r[7]*=t,r[11]*=t,r[15]*=t,this}determinant(){let t=this.elements,r=t[0],i=t[4],a=t[8],n=t[12],s=t[1],o=t[5],l=t[9],h=t[13],u=t[2],d=t[6],c=t[10],f=t[14],x=t[3],v=t[7],g=t[11],p=t[15],y=l*f-h*c,I=o*f-h*d,E=o*c-l*d,b=s*f-h*u,w=s*c-l*u,R=s*d-o*u;return r*(v*y-g*I+p*E)-i*(x*y-g*b+p*w)+a*(x*I-v*b+p*R)-n*(x*E-v*w+g*R)}determinantAffine(){let t=this.elements,r=t[0],i=t[4],a=t[8],n=t[1],s=t[5],o=t[9],l=t[2],h=t[6],u=t[10];return r*(s*u-o*h)-i*(n*u-o*l)+a*(n*h-s*l)}transpose(){let t=this.elements,r;return r=t[1],t[1]=t[4],t[4]=r,r=t[2],t[2]=t[8],t[8]=r,r=t[6],t[6]=t[9],t[9]=r,r=t[3],t[3]=t[12],t[12]=r,r=t[7],t[7]=t[13],t[13]=r,r=t[11],t[11]=t[14],t[14]=r,this}setPosition(t,r,i){let a=this.elements;return t.isVector3?(a[12]=t.x,a[13]=t.y,a[14]=t.z):(a[12]=t,a[13]=r,a[14]=i),this}invert(){let t=this.elements,r=t[0],i=t[1],a=t[2],n=t[3],s=t[4],o=t[5],l=t[6],h=t[7],u=t[8],d=t[9],c=t[10],f=t[11],x=t[12],v=t[13],g=t[14],p=t[15],y=r*o-i*s,I=r*l-a*s,E=r*h-n*s,b=i*l-a*o,w=i*h-n*o,R=a*h-n*l,S=u*v-d*x,T=u*g-c*x,H=u*p-f*x,N=d*g-c*v,B=d*p-f*v,$=c*p-f*g,C=y*$-I*B+E*N+b*H-w*T+R*S;if(C===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let k=1/C;return t[0]=(o*$-l*B+h*N)*k,t[1]=(a*B-i*$-n*N)*k,t[2]=(v*R-g*w+p*b)*k,t[3]=(c*w-d*R-f*b)*k,t[4]=(l*H-s*$-h*T)*k,t[5]=(r*$-a*H+n*T)*k,t[6]=(g*E-x*R-p*I)*k,t[7]=(u*R-c*E+f*I)*k,t[8]=(s*B-o*H+h*S)*k,t[9]=(i*H-r*B-n*S)*k,t[10]=(x*w-v*E+p*y)*k,t[11]=(d*E-u*w-f*y)*k,t[12]=(o*T-s*N-l*S)*k,t[13]=(r*N-i*T+a*S)*k,t[14]=(v*I-x*b-g*y)*k,t[15]=(u*b-d*I+c*y)*k,this}scale(t){let r=this.elements,i=t.x,a=t.y,n=t.z;return r[0]*=i,r[4]*=a,r[8]*=n,r[1]*=i,r[5]*=a,r[9]*=n,r[2]*=i,r[6]*=a,r[10]*=n,r[3]*=i,r[7]*=a,r[11]*=n,this}getMaxScaleOnAxis(){let t=this.elements,r=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],a=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(r,i,a))}makeTranslation(t,r,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,r,0,0,1,i,0,0,0,1),this}makeRotationX(t){let r=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,r,-i,0,0,i,r,0,0,0,0,1),this}makeRotationY(t){let r=Math.cos(t),i=Math.sin(t);return this.set(r,0,i,0,0,1,0,0,-i,0,r,0,0,0,0,1),this}makeRotationZ(t){let r=Math.cos(t),i=Math.sin(t);return this.set(r,-i,0,0,i,r,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,r){let i=Math.cos(r),a=Math.sin(r),n=1-i,s=t.x,o=t.y,l=t.z,h=n*s,u=n*o;return this.set(h*s+i,h*o-a*l,h*l+a*o,0,h*o+a*l,u*o+i,u*l-a*s,0,h*l-a*o,u*l+a*s,n*l*l+i,0,0,0,0,1),this}makeScale(t,r,i){return this.set(t,0,0,0,0,r,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,r,i,a,n,s){return this.set(1,i,n,0,t,1,s,0,r,a,1,0,0,0,0,1),this}compose(t,r,i){let a=this.elements,n=r._x,s=r._y,o=r._z,l=r._w,h=n+n,u=s+s,d=o+o,c=n*h,f=n*u,x=n*d,v=s*u,g=s*d,p=o*d,y=l*h,I=l*u,E=l*d,b=i.x,w=i.y,R=i.z;return a[0]=(1-(v+p))*b,a[1]=(f+E)*b,a[2]=(x-I)*b,a[3]=0,a[4]=(f-E)*w,a[5]=(1-(c+p))*w,a[6]=(g+y)*w,a[7]=0,a[8]=(x+I)*R,a[9]=(g-y)*R,a[10]=(1-(c+v))*R,a[11]=0,a[12]=t.x,a[13]=t.y,a[14]=t.z,a[15]=1,this}decompose(t,r,i){let a=this.elements;t.x=a[12],t.y=a[13],t.z=a[14];let n=this.determinantAffine();if(n===0)return i.set(1,1,1),r.identity(),this;let s=Yi.set(a[0],a[1],a[2]).length(),o=Yi.set(a[4],a[5],a[6]).length(),l=Yi.set(a[8],a[9],a[10]).length();n<0&&(s=-s),Er.copy(this);let h=1/s,u=1/o,d=1/l;return Er.elements[0]*=h,Er.elements[1]*=h,Er.elements[2]*=h,Er.elements[4]*=u,Er.elements[5]*=u,Er.elements[6]*=u,Er.elements[8]*=d,Er.elements[9]*=d,Er.elements[10]*=d,r.setFromRotationMatrix(Er),i.x=s,i.y=o,i.z=l,this}makePerspective(t,r,i,a,n,s,o=Ur,l=!1){let h=this.elements,u=2*n/(r-t),d=2*n/(i-a),c=(r+t)/(r-t),f=(i+a)/(i-a),x,v;if(l)x=n/(s-n),v=s*n/(s-n);else if(o===Ur)x=-(s+n)/(s-n),v=-2*s*n/(s-n);else if(o===Bn)x=-s/(s-n),v=-s*n/(s-n);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return h[0]=u,h[4]=0,h[8]=c,h[12]=0,h[1]=0,h[5]=d,h[9]=f,h[13]=0,h[2]=0,h[6]=0,h[10]=x,h[14]=v,h[3]=0,h[7]=0,h[11]=-1,h[15]=0,this}makeOrthographic(t,r,i,a,n,s,o=Ur,l=!1){let h=this.elements,u=2/(r-t),d=2/(i-a),c=-(r+t)/(r-t),f=-(i+a)/(i-a),x,v;if(l)x=1/(s-n),v=s/(s-n);else if(o===Ur)x=-2/(s-n),v=-(s+n)/(s-n);else if(o===Bn)x=-1/(s-n),v=-n/(s-n);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return h[0]=u,h[4]=0,h[8]=0,h[12]=c,h[1]=0,h[5]=d,h[9]=0,h[13]=f,h[2]=0,h[6]=0,h[10]=x,h[14]=v,h[3]=0,h[7]=0,h[11]=0,h[15]=1,this}equals(t){let r=this.elements,i=t.elements;for(let a=0;a<16;a++)if(r[a]!==i[a])return!1;return!0}fromArray(t,r=0){for(let i=0;i<16;i++)this.elements[i]=t[i+r];return this}toArray(t=[],r=0){let i=this.elements;return t[r]=i[0],t[r+1]=i[1],t[r+2]=i[2],t[r+3]=i[3],t[r+4]=i[4],t[r+5]=i[5],t[r+6]=i[6],t[r+7]=i[7],t[r+8]=i[8],t[r+9]=i[9],t[r+10]=i[10],t[r+11]=i[11],t[r+12]=i[12],t[r+13]=i[13],t[r+14]=i[14],t[r+15]=i[15],t}},Ui.prototype.isMatrix4=!0,Ui),Yi=new O,Er=new We,ep=new O(0,0,0),tp=new O(1,1,1),oi=new O,zn=new O,lr=new O,Uh=new We,Dh=new er,Ga=class Gu{constructor(t=0,r=0,i=0,a=Gu.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=r,this._z=i,this._order=a}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,r,i,a=this._order){return this._x=t,this._y=r,this._z=i,this._order=a,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,r=this._order,i=!0){let a=t.elements,n=a[0],s=a[4],o=a[8],l=a[1],h=a[5],u=a[9],d=a[2],c=a[6],f=a[10];switch(r){case"XYZ":this._y=Math.asin(tt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-s,n)):(this._x=Math.atan2(c,h),this._z=0);break;case"YXZ":this._x=Math.asin(-tt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,h)):(this._y=Math.atan2(-d,n),this._z=0);break;case"ZXY":this._x=Math.asin(tt(c,-1,1)),Math.abs(c)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-s,h)):(this._y=0,this._z=Math.atan2(l,n));break;case"ZYX":this._y=Math.asin(-tt(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(c,f),this._z=Math.atan2(l,n)):(this._x=0,this._z=Math.atan2(-s,h));break;case"YZX":this._z=Math.asin(tt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,h),this._y=Math.atan2(-d,n)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-tt(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(c,h),this._y=Math.atan2(o,n)):(this._x=Math.atan2(-u,f),this._y=0);break;default:je("Euler: .setFromRotationMatrix() encountered an unknown order: "+r)}return this._order=r,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,r,i){return Uh.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Uh,r,i)}setFromVector3(t,r=this._order){return this.set(t.x,t.y,t.z,r)}reorder(t){return Dh.setFromEuler(this),this.setFromQuaternion(Dh,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],r=0){return t[r]=this._x,t[r+1]=this._y,t[r+2]=this._z,t[r+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ga.DEFAULT_ORDER="XYZ";var jo=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},rp=0,Oh=new O,Zi=new er,qr=new We,Vn=new O,Wa=new O,ip=new O,ap=new er,Fh=new O(1,0,0),Bh=new O(0,1,0),kh=new O(0,0,1),zh={type:"added"},np={type:"removed"},$i={type:"childadded",child:null},Xo={type:"childremoved",child:null},br=class Fs extends si{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:rp++}),this.uuid=Wi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Fs.DEFAULT_UP.clone();let t=new O,r=new Ga,i=new er,a=new O(1,1,1);function n(){i.setFromEuler(r,!1)}function s(){r.setFromQuaternion(i,void 0,!1)}r._onChange(n),i._onChange(s),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:r},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:a},modelViewMatrix:{value:new We},normalMatrix:{value:new Je}}),this.matrix=new We,this.matrixWorld=new We,this.matrixAutoUpdate=Fs.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Fs.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new jo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,r){this.quaternion.setFromAxisAngle(t,r)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,r){return Zi.setFromAxisAngle(t,r),this.quaternion.multiply(Zi),this}rotateOnWorldAxis(t,r){return Zi.setFromAxisAngle(t,r),this.quaternion.premultiply(Zi),this}rotateX(t){return this.rotateOnAxis(Fh,t)}rotateY(t){return this.rotateOnAxis(Bh,t)}rotateZ(t){return this.rotateOnAxis(kh,t)}translateOnAxis(t,r){return Oh.copy(t).applyQuaternion(this.quaternion),this.position.add(Oh.multiplyScalar(r)),this}translateX(t){return this.translateOnAxis(Fh,t)}translateY(t){return this.translateOnAxis(Bh,t)}translateZ(t){return this.translateOnAxis(kh,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(qr.copy(this.matrixWorld).invert())}lookAt(t,r,i){t.isVector3?Vn.copy(t):Vn.set(t,r,i);let a=this.parent;this.updateWorldMatrix(!0,!1),Wa.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?qr.lookAt(Wa,Vn,this.up):qr.lookAt(Vn,Wa,this.up),this.quaternion.setFromRotationMatrix(qr),a&&(qr.extractRotation(a.matrixWorld),Zi.setFromRotationMatrix(qr),this.quaternion.premultiply(Zi.invert()))}add(t){if(arguments.length>1){for(let r=0;r<arguments.length;r++)this.add(arguments[r]);return this}return t===this?(Ye("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(zh),$i.child=t,this.dispatchEvent($i),$i.child=null):Ye("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let r=this.children.indexOf(t);return r!==-1&&(t.parent=null,this.children.splice(r,1),t.dispatchEvent(np),Xo.child=t,this.dispatchEvent(Xo),Xo.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),qr.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),qr.multiply(t.parent.matrixWorld)),t.applyMatrix4(qr),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(zh),$i.child=t,this.dispatchEvent($i),$i.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,r){if(this[t]===r)return this;for(let i=0,a=this.children.length;i<a;i++){let n=this.children[i].getObjectByProperty(t,r);if(n!==void 0)return n}}getObjectsByProperty(t,r,i=[]){this[t]===r&&i.push(this);let a=this.children;for(let n=0,s=a.length;n<s;n++)a[n].getObjectsByProperty(t,r,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Wa,t,ip),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Wa,ap,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let r=this.matrixWorld.elements;return t.set(r[8],r[9],r[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(t){t(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].traverseVisible(t)}traverseAncestors(t){let r=this.parent;r!==null&&(t(r),r.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let r=t.x,i=t.y,a=t.z,n=this.matrix.elements;n[12]+=r-n[0]*r-n[4]*i-n[8]*a,n[13]+=i-n[1]*r-n[5]*i-n[9]*a,n[14]+=a-n[2]*r-n[6]*i-n[10]*a}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].updateMatrixWorld(t)}updateWorldMatrix(t,r,i=!1){let a=this.parent;if(t===!0&&a!==null&&a.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),r===!0){let n=this.children;for(let s=0,o=n.length;s<o;s++)n[s].updateWorldMatrix(!1,!0,i)}}toJSON(t){let r=t===void 0||typeof t=="string",i={};r&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let a={};a.uuid=this.uuid,a.type=this.type,a.name=this.name,a.castShadow=this.castShadow,a.receiveShadow=this.receiveShadow,a.visible=this.visible,a.frustumCulled=this.frustumCulled,a.renderOrder=this.renderOrder,a.static=this.static,a.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(a.userData=this.userData),a.layers=this.layers.mask,a.matrix=this.matrix.toArray(),a.up=this.up.toArray(),this.pivot!==null&&(a.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(a.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(a.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(a.type="InstancedMesh",a.count=this.count,a.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(a.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(a.type="BatchedMesh",a.perObjectFrustumCulled=this.perObjectFrustumCulled,a.sortObjects=this.sortObjects,a.drawRanges=this._drawRanges,a.reservedRanges=this._reservedRanges,a.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),a.instanceInfo=this._instanceInfo.map(o=>({...o})),a.availableInstanceIds=this._availableInstanceIds.slice(),a.availableGeometryIds=this._availableGeometryIds.slice(),a.nextIndexStart=this._nextIndexStart,a.nextVertexStart=this._nextVertexStart,a.geometryCount=this._geometryCount,a.maxInstanceCount=this._maxInstanceCount,a.maxVertexCount=this._maxVertexCount,a.maxIndexCount=this._maxIndexCount,a.geometryInitialized=this._geometryInitialized,a.matricesTexture=this._matricesTexture.toJSON(t),a.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(a.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(a.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(a.boundingBox=this.boundingBox.toJSON()));function n(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?a.background=this.background.toJSON():this.background.isTexture&&(a.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(a.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){a.geometry=n(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let h=0,u=l.length;h<u;h++){let d=l[h];n(t.shapes,d)}else n(t.shapes,l)}}if(this.isSkinnedMesh&&(a.bindMode=this.bindMode,a.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(n(t.skeletons,this.skeleton),a.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,h=this.material.length;l<h;l++)o.push(n(t.materials,this.material[l]));a.material=o}else a.material=n(t.materials,this.material);if(this.children.length>0){a.children=[];for(let o=0;o<this.children.length;o++)a.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){a.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];a.animations.push(n(t.animations,l))}}if(r){let o=s(t.geometries),l=s(t.materials),h=s(t.textures),u=s(t.images),d=s(t.shapes),c=s(t.skeletons),f=s(t.animations),x=s(t.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),h.length>0&&(i.textures=h),u.length>0&&(i.images=u),d.length>0&&(i.shapes=d),c.length>0&&(i.skeletons=c),f.length>0&&(i.animations=f),x.length>0&&(i.nodes=x)}return i.object=a,i;function s(o){let l=[];for(let h in o){let u=o[h];delete u.metadata,l.push(u)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,r=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),r===!0)for(let i=0;i<t.children.length;i++){let a=t.children[i];this.add(a.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};br.DEFAULT_UP=new O(0,1,0),br.DEFAULT_MATRIX_AUTO_UPDATE=!0,br.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Hn=class extends br{constructor(){super(),this.isGroup=!0,this.type="Group"}},sp={type:"move"},qo=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Hn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Hn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new O,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new O),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Hn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new O,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new O,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let r of e.hand.values())this._getHandJoint(t,r)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,r){let i=null,a=null,n=null,s=this._targetRay,o=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){n=!0;for(let x of e.hand.values()){let v=t.getJointPose(x,r),g=this._getHandJoint(l,x);v!==null&&(g.matrix.fromArray(v.transform.matrix),g.matrix.decompose(g.position,g.rotation,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=v.radius),g.visible=v!==null}let h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],d=h.position.distanceTo(u.position),c=.02,f=.005;l.inputState.pinching&&d>c+f?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&d<=c-f&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else o!==null&&e.gripSpace&&(a=t.getPose(e.gripSpace,r),a!==null&&(o.matrix.fromArray(a.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,a.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(a.linearVelocity)):o.hasLinearVelocity=!1,a.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(a.angularVelocity)):o.hasAngularVelocity=!1,o.eventsEnabled&&o.dispatchEvent({type:"gripUpdated",data:e,target:this})));s!==null&&(i=t.getPose(e.targetRaySpace,r),i===null&&a!==null&&(i=a),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.rotation,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,this.dispatchEvent(sp)))}return s!==null&&(s.visible=i!==null),o!==null&&(o.visible=a!==null),l!==null&&(l.visible=n!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let r=new Hn;r.matrixAutoUpdate=!1,r.visible=!1,e.joints[t.jointName]=r,e.add(r)}return e.joints[t.jointName]}},Vh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},li={h:0,s:0,l:0},Gn={h:0,s:0,l:0};function Yo(e,t,r){return r<0&&(r+=1),r>1&&(r-=1),r<1/6?e+(t-e)*6*r:r<1/2?t:r<2/3?e+(t-e)*6*(2/3-r):e}var ot=class{constructor(e,t,r){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,r)}set(e,t,r){if(t===void 0&&r===void 0){let i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,r);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=fr){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,nt.colorSpaceToWorking(this,t),this}setRGB(e,t,r,i=nt.workingColorSpace){return this.r=e,this.g=t,this.b=r,nt.colorSpaceToWorking(this,i),this}setHSL(e,t,r,i=nt.workingColorSpace){if(e=Bo(e,1),t=tt(t,0,1),r=tt(r,0,1),t===0)this.r=this.g=this.b=r;else{let a=r<=.5?r*(1+t):r+t-r*t,n=2*r-a;this.r=Yo(n,a,e+1/3),this.g=Yo(n,a,e),this.b=Yo(n,a,e-1/3)}return nt.colorSpaceToWorking(this,i),this}setStyle(e,t=fr){function r(a){a!==void 0&&parseFloat(a)<1&&je("Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let a,n=i[1],s=i[2];switch(n){case"rgb":case"rgba":if(a=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(s))return r(a[4]),this.setRGB(Math.min(255,parseInt(a[1],10))/255,Math.min(255,parseInt(a[2],10))/255,Math.min(255,parseInt(a[3],10))/255,t);if(a=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(s))return r(a[4]),this.setRGB(Math.min(100,parseInt(a[1],10))/100,Math.min(100,parseInt(a[2],10))/100,Math.min(100,parseInt(a[3],10))/100,t);break;case"hsl":case"hsla":if(a=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(s))return r(a[4]),this.setHSL(parseFloat(a[1])/360,parseFloat(a[2])/100,parseFloat(a[3])/100,t);break;default:je("Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){let a=i[1],n=a.length;if(n===3)return this.setRGB(parseInt(a.charAt(0),16)/15,parseInt(a.charAt(1),16)/15,parseInt(a.charAt(2),16)/15,t);if(n===6)return this.setHex(parseInt(a,16),t);je("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=fr){let r=Vh[e.toLowerCase()];return r!==void 0?this.setHex(r,t):je("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Xr(e.r),this.g=Xr(e.g),this.b=Xr(e.b),this}copyLinearToSRGB(e){return this.r=Xi(e.r),this.g=Xi(e.g),this.b=Xi(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=fr){return nt.workingToColorSpace(Wt.copy(this),e),Math.round(tt(Wt.r*255,0,255))*65536+Math.round(tt(Wt.g*255,0,255))*256+Math.round(tt(Wt.b*255,0,255))}getHexString(e=fr){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=nt.workingColorSpace){nt.workingToColorSpace(Wt.copy(this),t);let r=Wt.r,i=Wt.g,a=Wt.b,n=Math.max(r,i,a),s=Math.min(r,i,a),o,l,h=(s+n)/2;if(s===n)o=0,l=0;else{let u=n-s;switch(l=h<=.5?u/(n+s):u/(2-n-s),n){case r:o=(i-a)/u+(i<a?6:0);break;case i:o=(a-r)/u+2;break;case a:o=(r-i)/u+4;break}o/=6}return e.h=o,e.s=l,e.l=h,e}getRGB(e,t=nt.workingColorSpace){return nt.workingToColorSpace(Wt.copy(this),t),e.r=Wt.r,e.g=Wt.g,e.b=Wt.b,e}getStyle(e=fr){nt.workingToColorSpace(Wt.copy(this),e);let t=Wt.r,r=Wt.g,i=Wt.b;return e!==fr?`color(${e} ${t.toFixed(3)} ${r.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(r*255)},${Math.round(i*255)})`}offsetHSL(e,t,r){return this.getHSL(li),this.setHSL(li.h+e,li.s+t,li.l+r)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,r){return this.r=e.r+(t.r-e.r)*r,this.g=e.g+(t.g-e.g)*r,this.b=e.b+(t.b-e.b)*r,this}lerpHSL(e,t){this.getHSL(li),e.getHSL(Gn);let r=Ha(li.h,Gn.h,t),i=Ha(li.s,Gn.s,t),a=Ha(li.l,Gn.l,t);return this.setHSL(r,i,a),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,r=this.g,i=this.b,a=e.elements;return this.r=a[0]*t+a[3]*r+a[6]*i,this.g=a[1]*t+a[4]*r+a[7]*i,this.b=a[2]*t+a[5]*r+a[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Wt=new ot;ot.NAMES=Vh;var Hh=class extends br{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ga,this.environmentIntensity=1,this.environmentRotation=new Ga,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Tr=new O,Yr=new O,Zo=new O,Zr=new O,Ji=new O,Ki=new O,Gh=new O,$o=new O,Jo=new O,Ko=new O,Qo=new bt,el=new bt,tl=new bt,ja=class Na{constructor(t=new O,r=new O,i=new O){this.a=t,this.b=r,this.c=i}static getNormal(t,r,i,a){a.subVectors(i,r),Tr.subVectors(t,r),a.cross(Tr);let n=a.lengthSq();return n>0?a.multiplyScalar(1/Math.sqrt(n)):a.set(0,0,0)}static getBarycoord(t,r,i,a,n){Tr.subVectors(a,r),Yr.subVectors(i,r),Zo.subVectors(t,r);let s=Tr.dot(Tr),o=Tr.dot(Yr),l=Tr.dot(Zo),h=Yr.dot(Yr),u=Yr.dot(Zo),d=s*h-o*o;if(d===0)return n.set(0,0,0),null;let c=1/d,f=(h*l-o*u)*c,x=(s*u-o*l)*c;return n.set(1-f-x,x,f)}static containsPoint(t,r,i,a){return this.getBarycoord(t,r,i,a,Zr)===null?!1:Zr.x>=0&&Zr.y>=0&&Zr.x+Zr.y<=1}static getInterpolation(t,r,i,a,n,s,o,l){return this.getBarycoord(t,r,i,a,Zr)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(n,Zr.x),l.addScaledVector(s,Zr.y),l.addScaledVector(o,Zr.z),l)}static getInterpolatedAttribute(t,r,i,a,n,s){return Qo.setScalar(0),el.setScalar(0),tl.setScalar(0),Qo.fromBufferAttribute(t,r),el.fromBufferAttribute(t,i),tl.fromBufferAttribute(t,a),s.setScalar(0),s.addScaledVector(Qo,n.x),s.addScaledVector(el,n.y),s.addScaledVector(tl,n.z),s}static isFrontFacing(t,r,i,a){return Tr.subVectors(i,r),Yr.subVectors(t,r),Tr.cross(Yr).dot(a)<0}set(t,r,i){return this.a.copy(t),this.b.copy(r),this.c.copy(i),this}setFromPointsAndIndices(t,r,i,a){return this.a.copy(t[r]),this.b.copy(t[i]),this.c.copy(t[a]),this}setFromAttributeAndIndices(t,r,i,a){return this.a.fromBufferAttribute(t,r),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,a),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Tr.subVectors(this.c,this.b),Yr.subVectors(this.a,this.b),Tr.cross(Yr).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Na.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,r){return Na.getBarycoord(t,this.a,this.b,this.c,r)}getInterpolation(t,r,i,a,n){return Na.getInterpolation(t,this.a,this.b,this.c,r,i,a,n)}containsPoint(t){return Na.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Na.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,r){let i=this.a,a=this.b,n=this.c,s,o;Ji.subVectors(a,i),Ki.subVectors(n,i),$o.subVectors(t,i);let l=Ji.dot($o),h=Ki.dot($o);if(l<=0&&h<=0)return r.copy(i);Jo.subVectors(t,a);let u=Ji.dot(Jo),d=Ki.dot(Jo);if(u>=0&&d<=u)return r.copy(a);let c=l*d-u*h;if(c<=0&&l>=0&&u<=0)return s=l/(l-u),r.copy(i).addScaledVector(Ji,s);Ko.subVectors(t,n);let f=Ji.dot(Ko),x=Ki.dot(Ko);if(x>=0&&f<=x)return r.copy(n);let v=f*h-l*x;if(v<=0&&h>=0&&x<=0)return o=h/(h-x),r.copy(i).addScaledVector(Ki,o);let g=u*x-f*d;if(g<=0&&d-u>=0&&f-x>=0)return Gh.subVectors(n,a),o=(d-u)/(d-u+(f-x)),r.copy(a).addScaledVector(Gh,o);let p=1/(g+v+c);return s=v*p,o=c*p,r.copy(i).addScaledVector(Ji,s).addScaledVector(Ki,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},wr=class{constructor(e=new O(1/0,1/0,1/0),t=new O(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,r=e.length;t<r;t+=3)this.expandByPoint(Ar.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,r=e.count;t<r;t++)this.expandByPoint(Ar.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,r=e.length;t<r;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let r=Ar.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(r),this.max.copy(e).add(r),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let r=e.geometry;if(r!==void 0){let a=r.getAttribute("position");if(t===!0&&a!==void 0&&e.isInstancedMesh!==!0)for(let n=0,s=a.count;n<s;n++)e.isMesh===!0?e.getVertexPosition(n,Ar):Ar.fromBufferAttribute(a,n),Ar.applyMatrix4(e.matrixWorld),this.expandByPoint(Ar);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Wn.copy(e.boundingBox)):(r.boundingBox===null&&r.computeBoundingBox(),Wn.copy(r.boundingBox)),Wn.applyMatrix4(e.matrixWorld),this.union(Wn)}let i=e.children;for(let a=0,n=i.length;a<n;a++)this.expandByObject(i[a],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Ar),Ar.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,r;return e.normal.x>0?(t=e.normal.x*this.min.x,r=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,r=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,r+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,r+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,r+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,r+=e.normal.z*this.min.z),t<=-e.constant&&r>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Xa),jn.subVectors(this.max,Xa),Qi.subVectors(e.a,Xa),ea.subVectors(e.b,Xa),ta.subVectors(e.c,Xa),hi.subVectors(ea,Qi),ci.subVectors(ta,ea),wi.subVectors(Qi,ta);let t=[0,-hi.z,hi.y,0,-ci.z,ci.y,0,-wi.z,wi.y,hi.z,0,-hi.x,ci.z,0,-ci.x,wi.z,0,-wi.x,-hi.y,hi.x,0,-ci.y,ci.x,0,-wi.y,wi.x,0];return!rl(t,Qi,ea,ta,jn)||(t=[1,0,0,0,1,0,0,0,1],!rl(t,Qi,ea,ta,jn))?!1:(Xn.crossVectors(hi,ci),t=[Xn.x,Xn.y,Xn.z],rl(t,Qi,ea,ta,jn))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Ar).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Ar).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:($r[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),$r[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),$r[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),$r[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),$r[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),$r[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),$r[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),$r[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints($r),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},$r=[new O,new O,new O,new O,new O,new O,new O,new O],Ar=new O,Wn=new wr,Qi=new O,ea=new O,ta=new O,hi=new O,ci=new O,wi=new O,Xa=new O,jn=new O,Xn=new O,Ai=new O;function rl(e,t,r,i,a){for(let n=0,s=e.length-3;n<=s;n+=3){Ai.fromArray(e,n);let o=a.x*Math.abs(Ai.x)+a.y*Math.abs(Ai.y)+a.z*Math.abs(Ai.z),l=t.dot(Ai),h=r.dot(Ai),u=i.dot(Ai);if(Math.max(-Math.max(l,h,u),Math.min(l,h,u))>o)return!1}return!0}var Rt=new O,qn=new Ze,op=0,vt=class extends si{constructor(e,t,r=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:op++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=r,this.usage=wd,this.updateRanges=[],this.gpuType=pr,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,r){e*=this.itemSize,r*=t.itemSize;for(let i=0,a=this.itemSize;i<a;i++)this.array[e+i]=t.array[r+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,r=this.count;t<r;t++)qn.fromBufferAttribute(this,t),qn.applyMatrix3(e),this.setXY(t,qn.x,qn.y);else if(this.itemSize===3)for(let t=0,r=this.count;t<r;t++)Rt.fromBufferAttribute(this,t),Rt.applyMatrix3(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}applyMatrix4(e){for(let t=0,r=this.count;t<r;t++)Rt.fromBufferAttribute(this,t),Rt.applyMatrix4(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}applyNormalMatrix(e){for(let t=0,r=this.count;t<r;t++)Rt.fromBufferAttribute(this,t),Rt.applyNormalMatrix(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}transformDirection(e){for(let t=0,r=this.count;t<r;t++)Rt.fromBufferAttribute(this,t),Rt.transformDirection(e),this.setXYZ(t,Rt.x,Rt.y,Rt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let r=this.array[e*this.itemSize+t];return this.normalized&&(r=ji(r,this.array)),r}setComponent(e,t,r){return this.normalized&&(r=Yt(r,this.array)),this.array[e*this.itemSize+t]=r,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=ji(t,this.array)),t}setX(e,t){return this.normalized&&(t=Yt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=ji(t,this.array)),t}setY(e,t){return this.normalized&&(t=Yt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=ji(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Yt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=ji(t,this.array)),t}setW(e,t){return this.normalized&&(t=Yt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,r){return e*=this.itemSize,this.normalized&&(t=Yt(t,this.array),r=Yt(r,this.array)),this.array[e+0]=t,this.array[e+1]=r,this}setXYZ(e,t,r,i){return e*=this.itemSize,this.normalized&&(t=Yt(t,this.array),r=Yt(r,this.array),i=Yt(i,this.array)),this.array[e+0]=t,this.array[e+1]=r,this.array[e+2]=i,this}setXYZW(e,t,r,i,a){return e*=this.itemSize,this.normalized&&(t=Yt(t,this.array),r=Yt(r,this.array),i=Yt(i,this.array),a=Yt(a,this.array)),this.array[e+0]=t,this.array[e+1]=r,this.array[e+2]=i,this.array[e+3]=a,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}},Wh=class extends vt{constructor(e,t,r){super(new Uint16Array(e),t,r)}},jh=class extends vt{constructor(e,t,r){super(new Uint32Array(e),t,r)}},tr=class extends vt{constructor(e,t,r){super(new Float32Array(e),t,r)}},lp=new wr,qa=new O,il=new O,Ya=class{constructor(e=new O,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let r=this.center;t!==void 0?r.copy(t):lp.setFromPoints(e).getCenter(r);let i=0;for(let a=0,n=e.length;a<n;a++)i=Math.max(i,r.distanceToSquared(e[a]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let r=this.center.distanceToSquared(e);return t.copy(e),r>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;qa.subVectors(e,this.center);let t=qa.lengthSq();if(t>this.radius*this.radius){let r=Math.sqrt(t),i=(r-this.radius)*.5;this.center.addScaledVector(qa,i/r),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(il.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(qa.copy(e.center).add(il)),this.expandByPoint(qa.copy(e.center).sub(il))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},hp=0,gr=new We,al=new br,ra=new O,hr=new wr,Za=new wr,zt=new O,rr=class Wu extends si{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:hp++}),this.uuid=Wi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Ad(t)?jh:Wh)(t,1):this.index=t,this}setIndirect(t,r=0){return this.indirect=t,this.indirectOffset=r,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,r){return this.attributes[t]=r,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,r,i=0){this.groups.push({start:t,count:r,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,r){this.drawRange.start=t,this.drawRange.count=r}applyMatrix4(t){let r=this.attributes.position;r!==void 0&&(r.applyMatrix4(t),r.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let n=new Je().getNormalMatrix(t);i.applyNormalMatrix(n),i.needsUpdate=!0}let a=this.attributes.tangent;return a!==void 0&&(a.transformDirection(t),a.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return gr.makeRotationFromQuaternion(t),this.applyMatrix4(gr),this}rotateX(t){return gr.makeRotationX(t),this.applyMatrix4(gr),this}rotateY(t){return gr.makeRotationY(t),this.applyMatrix4(gr),this}rotateZ(t){return gr.makeRotationZ(t),this.applyMatrix4(gr),this}translate(t,r,i){return gr.makeTranslation(t,r,i),this.applyMatrix4(gr),this}scale(t,r,i){return gr.makeScale(t,r,i),this.applyMatrix4(gr),this}lookAt(t){return al.lookAt(t),al.updateMatrix(),this.applyMatrix4(al.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ra).negate(),this.translate(ra.x,ra.y,ra.z),this}setFromPoints(t){let r=this.getAttribute("position");if(r===void 0){let i=[];for(let a=0,n=t.length;a<n;a++){let s=t[a];i.push(s.x,s.y,s.z||0)}this.setAttribute("position",new tr(i,3))}else{let i=Math.min(t.length,r.count);for(let a=0;a<i;a++){let n=t[a];r.setXYZ(a,n.x,n.y,n.z||0)}t.length>r.count&&je("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),r.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new wr);let t=this.attributes.position,r=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ye("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new O(-1/0,-1/0,-1/0),new O(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),r)for(let i=0,a=r.length;i<a;i++){let n=r[i];hr.setFromBufferAttribute(n),this.morphTargetsRelative?(zt.addVectors(this.boundingBox.min,hr.min),this.boundingBox.expandByPoint(zt),zt.addVectors(this.boundingBox.max,hr.max),this.boundingBox.expandByPoint(zt)):(this.boundingBox.expandByPoint(hr.min),this.boundingBox.expandByPoint(hr.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ye('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ya);let t=this.attributes.position,r=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ye("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new O,1/0);return}if(t){let i=this.boundingSphere.center;if(hr.setFromBufferAttribute(t),r)for(let n=0,s=r.length;n<s;n++){let o=r[n];Za.setFromBufferAttribute(o),this.morphTargetsRelative?(zt.addVectors(hr.min,Za.min),hr.expandByPoint(zt),zt.addVectors(hr.max,Za.max),hr.expandByPoint(zt)):(hr.expandByPoint(Za.min),hr.expandByPoint(Za.max))}hr.getCenter(i);let a=0;for(let n=0,s=t.count;n<s;n++)zt.fromBufferAttribute(t,n),a=Math.max(a,i.distanceToSquared(zt));if(r)for(let n=0,s=r.length;n<s;n++){let o=r[n],l=this.morphTargetsRelative;for(let h=0,u=o.count;h<u;h++)zt.fromBufferAttribute(o,h),l&&(ra.fromBufferAttribute(t,h),zt.add(ra)),a=Math.max(a,i.distanceToSquared(zt))}this.boundingSphere.radius=Math.sqrt(a),isNaN(this.boundingSphere.radius)&&Ye('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,r=this.attributes;if(t===null||r.position===void 0||r.normal===void 0||r.uv===void 0){Ye("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=r.position,a=r.normal,n=r.uv,s=this.getAttribute("tangent");(s===void 0||s.count!==i.count)&&(s=new vt(new Float32Array(4*i.count),4),this.setAttribute("tangent",s));let o=[],l=[];for(let S=0;S<i.count;S++)o[S]=new O,l[S]=new O;let h=new O,u=new O,d=new O,c=new Ze,f=new Ze,x=new Ze,v=new O,g=new O;function p(S,T,H){h.fromBufferAttribute(i,S),u.fromBufferAttribute(i,T),d.fromBufferAttribute(i,H),c.fromBufferAttribute(n,S),f.fromBufferAttribute(n,T),x.fromBufferAttribute(n,H),u.sub(h),d.sub(h),f.sub(c),x.sub(c);let N=1/(f.x*x.y-x.x*f.y);isFinite(N)&&(v.copy(u).multiplyScalar(x.y).addScaledVector(d,-f.y).multiplyScalar(N),g.copy(d).multiplyScalar(f.x).addScaledVector(u,-x.x).multiplyScalar(N),o[S].add(v),o[T].add(v),o[H].add(v),l[S].add(g),l[T].add(g),l[H].add(g))}let y=this.groups;y.length===0&&(y=[{start:0,count:t.count}]);for(let S=0,T=y.length;S<T;++S){let H=y[S],N=H.start,B=H.count;for(let $=N,C=N+B;$<C;$+=3)p(t.getX($+0),t.getX($+1),t.getX($+2))}let I=new O,E=new O,b=new O,w=new O;function R(S){b.fromBufferAttribute(a,S),w.copy(b);let T=o[S];I.copy(T),I.sub(b.multiplyScalar(b.dot(T))).normalize(),E.crossVectors(w,T);let H=E.dot(l[S])<0?-1:1;s.setXYZW(S,I.x,I.y,I.z,H)}for(let S=0,T=y.length;S<T;++S){let H=y[S],N=H.start,B=H.count;for(let $=N,C=N+B;$<C;$+=3)R(t.getX($+0)),R(t.getX($+1)),R(t.getX($+2))}this._transformed=!0}computeVertexNormals(){let t=this.index,r=this.getAttribute("position");if(r!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==r.count)i=new vt(new Float32Array(r.count*3),3),this.setAttribute("normal",i);else for(let c=0,f=i.count;c<f;c++)i.setXYZ(c,0,0,0);let a=new O,n=new O,s=new O,o=new O,l=new O,h=new O,u=new O,d=new O;if(t)for(let c=0,f=t.count;c<f;c+=3){let x=t.getX(c+0),v=t.getX(c+1),g=t.getX(c+2);a.fromBufferAttribute(r,x),n.fromBufferAttribute(r,v),s.fromBufferAttribute(r,g),u.subVectors(s,n),d.subVectors(a,n),u.cross(d),o.fromBufferAttribute(i,x),l.fromBufferAttribute(i,v),h.fromBufferAttribute(i,g),o.add(u),l.add(u),h.add(u),i.setXYZ(x,o.x,o.y,o.z),i.setXYZ(v,l.x,l.y,l.z),i.setXYZ(g,h.x,h.y,h.z)}else for(let c=0,f=r.count;c<f;c+=3)a.fromBufferAttribute(r,c+0),n.fromBufferAttribute(r,c+1),s.fromBufferAttribute(r,c+2),u.subVectors(s,n),d.subVectors(a,n),u.cross(d),i.setXYZ(c+0,u.x,u.y,u.z),i.setXYZ(c+1,u.x,u.y,u.z),i.setXYZ(c+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let r=0,i=t.count;r<i;r++)zt.fromBufferAttribute(t,r),zt.normalize(),t.setXYZ(r,zt.x,zt.y,zt.z)}toNonIndexed(){function t(o,l){let h=o.array,u=o.itemSize,d=o.normalized,c=new h.constructor(l.length*u),f=0,x=0;for(let v=0,g=l.length;v<g;v++){o.isInterleavedBufferAttribute?f=l[v]*o.data.stride+o.offset:f=l[v]*u;for(let p=0;p<u;p++)c[x++]=h[f++]}return new vt(c,u,d)}if(this.index===null)return je("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let r=new Wu,i=this.index.array,a=this.attributes;for(let o in a){let l=a[o],h=t(l,i);r.setAttribute(o,h)}let n=this.morphAttributes;for(let o in n){let l=[],h=n[o];for(let u=0,d=h.length;u<d;u++){let c=h[u],f=t(c,i);l.push(f)}r.morphAttributes[o]=l}r.morphTargetsRelative=this.morphTargetsRelative;let s=this.groups;for(let o=0,l=s.length;o<l;o++){let h=s[o];r.addGroup(h.start,h.count,h.materialIndex)}return r}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let h in l)l[h]!==void 0&&(t[h]=l[h]);return t}t.data={attributes:{}};let r=this.index;r!==null&&(t.data.index={type:r.array.constructor.name,array:Array.prototype.slice.call(r.array)});let i=this.attributes;for(let l in i){let h=i[l];t.data.attributes[l]=h.toJSON(t.data)}let a={},n=!1;for(let l in this.morphAttributes){let h=this.morphAttributes[l],u=[];for(let d=0,c=h.length;d<c;d++){let f=h[d];u.push(f.toJSON(t.data))}u.length>0&&(a[l]=u,n=!0)}n&&(t.data.morphAttributes=a,t.data.morphTargetsRelative=this.morphTargetsRelative);let s=this.groups;s.length>0&&(t.data.groups=JSON.parse(JSON.stringify(s)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let r={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let a=t.attributes;for(let h in a){let u=a[h];this.setAttribute(h,u.clone(r))}let n=t.morphAttributes;for(let h in n){let u=[],d=n[h];for(let c=0,f=d.length;c<f;c++)u.push(d[c].clone(r));this.morphAttributes[h]=u}this.morphTargetsRelative=t.morphTargetsRelative;let s=t.groups;for(let h=0,u=s.length;h<u;h++){let d=s[h];this.addGroup(d.start,d.count,d.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},nl=new O,cp=new O,up=new Je,Jr=class{constructor(e=new O(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,r,i){return this.normal.set(e,t,r),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,r){let i=nl.subVectors(r,t).cross(cp.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,r=!0){let i=e.delta(nl),a=this.normal.dot(i);if(a===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let n=-(e.start.dot(this.normal)+this.constant)/a;return r===!0&&(n<0||n>1)?null:t.copy(e.start).addScaledVector(i,n)}intersectsLine(e){let t=this.distanceToPoint(e.start),r=this.distanceToPoint(e.end);return t<0&&r>0||r<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let r=t||up.getNormalMatrix(e),i=this.coplanarPoint(nl).applyMatrix4(e),a=this.normal.applyMatrix3(r).normalize();return this.constant=-i.dot(a),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},dp=0,ia=class extends si{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:dp++}),this.uuid=Wi(),this.name="",this.type="Material",this.blending=Oa,this.side=Si,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=rh,this.blendDst=ih,this.blendEquation=ki,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ot(0,0,0),this.blendAlpha=0,this.depthFunc=Fa,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=xd,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Do,this.stencilZFail=Do,this.stencilZPass=Do,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let r=e[t];if(r===void 0){je(`Material: parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){je(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(r):i&&i.isVector2&&r&&r.isVector2||i&&i.isEuler&&r&&r.isEuler||i&&i.isVector3&&r&&r.isVector3?i.copy(r):this[t]=r}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let r={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};r.uuid=this.uuid,r.type=this.type,r.blending=this.blending,r.side=this.side,r.shadowSide=this.shadowSide,r.vertexColors=this.vertexColors,r.opacity=this.opacity,r.transparent=this.transparent,r.blendSrc=this.blendSrc,r.blendDst=this.blendDst,r.blendEquation=this.blendEquation,r.blendSrcAlpha=this.blendSrcAlpha,r.blendDstAlpha=this.blendDstAlpha,r.blendEquationAlpha=this.blendEquationAlpha,r.blendColor=this.blendColor.getHex(),r.blendAlpha=this.blendAlpha,r.depthFunc=this.depthFunc,r.depthTest=this.depthTest,r.depthWrite=this.depthWrite,r.colorWrite=this.colorWrite,r.clipIntersection=this.clipIntersection,r.clipShadows=this.clipShadows,r.stencilWriteMask=this.stencilWriteMask,r.stencilFunc=this.stencilFunc,r.stencilRef=this.stencilRef,r.stencilFuncMask=this.stencilFuncMask,r.stencilFail=this.stencilFail,r.stencilZFail=this.stencilZFail,r.stencilZPass=this.stencilZPass,r.stencilWrite=this.stencilWrite,r.polygonOffset=this.polygonOffset,r.polygonOffsetFactor=this.polygonOffsetFactor,r.polygonOffsetUnits=this.polygonOffsetUnits,r.dithering=this.dithering,r.alphaTest=this.alphaTest,r.alphaHash=this.alphaHash,r.alphaToCoverage=this.alphaToCoverage,r.premultipliedAlpha=this.premultipliedAlpha,r.forceSinglePass=this.forceSinglePass,r.allowOverride=this.allowOverride,r.visible=this.visible,r.toneMapped=this.toneMapped,r.name=this.name,this.color&&this.color.isColor&&(r.color=this.color.getHex()),this.roughness!==void 0&&(r.roughness=this.roughness),this.metalness!==void 0&&(r.metalness=this.metalness),this.sheen!==void 0&&(r.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(r.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(r.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(r.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(r.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(r.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(r.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(r.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(r.shininess=this.shininess),this.clearcoat!==void 0&&(r.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(r.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(r.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(r.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(r.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,r.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(r.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(r.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(r.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(r.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(r.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(r.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(r.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(r.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(r.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(r.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(r.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(r.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(r.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(r.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(r.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(r.lightMap=this.lightMap.toJSON(e).uuid,r.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(r.aoMap=this.aoMap.toJSON(e).uuid,r.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(r.bumpMap=this.bumpMap.toJSON(e).uuid,r.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(r.normalMap=this.normalMap.toJSON(e).uuid,r.normalMapType=this.normalMapType,r.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(r.displacementMap=this.displacementMap.toJSON(e).uuid,r.displacementScale=this.displacementScale,r.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(r.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(r.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(r.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(r.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(r.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(r.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(r.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(r.combine=this.combine)),this.envMapRotation!==void 0&&(r.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(r.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(r.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(r.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(r.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(r.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(r.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(r.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(r.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(r.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(r.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(r.size=this.size),this.sizeAttenuation!==void 0&&(r.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(r.clippingPlanes=this.clippingPlanes.map(a=>a.toJSON())),this.rotation!==void 0&&(r.rotation=this.rotation),this.depthPacking!==void 0&&(r.depthPacking=this.depthPacking),this.linewidth!==void 0&&(r.linewidth=this.linewidth),this.linecap!==void 0&&(r.linecap=this.linecap),this.linejoin!==void 0&&(r.linejoin=this.linejoin),this.dashSize!==void 0&&(r.dashSize=this.dashSize),this.gapSize!==void 0&&(r.gapSize=this.gapSize),this.scale!==void 0&&(r.scale=this.scale),this.wireframe!==void 0&&(r.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(r.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(r.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(r.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(r.flatShading=this.flatShading),this.fog!==void 0&&(r.fog=this.fog),Object.keys(this.userData).length>0&&(r.userData=this.userData);function i(a){let n=[];for(let s in a){let o=a[s];delete o.metadata,n.push(o)}return n}if(t){let a=i(e.textures),n=i(e.images);a.length>0&&(r.textures=a),n.length>0&&(r.images=n)}return r}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new ot().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=e.iridescenceThicknessRange),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(r=>new Jr().fromJSON(r))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let r=e.normalScale;Array.isArray(r)===!1&&(r=[r,r]),this.normalScale=new Ze().fromArray(r)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ze().fromArray(e.clearcoatNormalScale)),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,r=null;if(t!==null){let i=t.length;r=new Array(i);for(let a=0;a!==i;++a)r[a]=t[a].clone()}return this.clippingPlanes=r,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Kr=new O,sl=new O,Yn=new O,Zn=new O,$a=class{constructor(e=new O,t=new O(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Kr)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let r=t.dot(this.direction);return r<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,r)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Kr.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Kr.copy(this.origin).addScaledVector(this.direction,t),Kr.distanceToSquared(e))}distanceSqToSegment(e,t,r,i){sl.copy(e).add(t).multiplyScalar(.5),Yn.copy(t).sub(e).normalize(),Zn.copy(this.origin).sub(sl);let a=e.distanceTo(t)*.5,n=-this.direction.dot(Yn),s=Zn.dot(this.direction),o=-Zn.dot(Yn),l=Zn.lengthSq(),h=Math.abs(1-n*n),u,d,c,f;if(h>0)if(u=n*o-s,d=n*s-o,f=a*h,u>=0)if(d>=-f)if(d<=f){let x=1/h;u*=x,d*=x,c=u*(u+n*d+2*s)+d*(n*u+d+2*o)+l}else d=a,u=Math.max(0,-(n*d+s)),c=-u*u+d*(d+2*o)+l;else d=-a,u=Math.max(0,-(n*d+s)),c=-u*u+d*(d+2*o)+l;else d<=-f?(u=Math.max(0,-(-n*a+s)),d=u>0?-a:Math.min(Math.max(-a,-o),a),c=-u*u+d*(d+2*o)+l):d<=f?(u=0,d=Math.min(Math.max(-a,-o),a),c=d*(d+2*o)+l):(u=Math.max(0,-(n*a+s)),d=u>0?a:Math.min(Math.max(-a,-o),a),c=-u*u+d*(d+2*o)+l);else d=n>0?-a:a,u=Math.max(0,-(n*d+s)),c=-u*u+d*(d+2*o)+l;return r&&r.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(sl).addScaledVector(Yn,d),c}intersectSphere(e,t){if(e.radius<0)return null;Kr.subVectors(e.center,this.origin);let r=Kr.dot(this.direction),i=Kr.dot(Kr)-r*r,a=e.radius*e.radius;if(i>a)return null;let n=Math.sqrt(a-i),s=r-n,o=r+n;return o<0?null:s<0?this.at(o,t):this.at(s,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let r=-(this.origin.dot(e.normal)+e.constant)/t;return r>=0?r:null}intersectPlane(e,t){let r=this.distanceToPlane(e);return r===null?null:this.at(r,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let r,i,a,n,s,o,l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return l>=0?(r=(e.min.x-d.x)*l,i=(e.max.x-d.x)*l):(r=(e.max.x-d.x)*l,i=(e.min.x-d.x)*l),h>=0?(a=(e.min.y-d.y)*h,n=(e.max.y-d.y)*h):(a=(e.max.y-d.y)*h,n=(e.min.y-d.y)*h),r>n||a>i||((a>r||isNaN(r))&&(r=a),(n<i||isNaN(i))&&(i=n),u>=0?(s=(e.min.z-d.z)*u,o=(e.max.z-d.z)*u):(s=(e.max.z-d.z)*u,o=(e.min.z-d.z)*u),r>o||s>i)||((s>r||r!==r)&&(r=s),(o<i||i!==i)&&(i=o),i<0)?null:this.at(r>=0?r:i,t)}intersectsBox(e){return this.intersectBox(e,Kr)!==null}intersectTriangle(e,t,r,i,a){let n=this.origin,s=this.direction,o=s.x,l=s.y,h=s.z,u=e.x-n.x,d=e.y-n.y,c=e.z-n.z,f=t.x-n.x,x=t.y-n.y,v=t.z-n.z,g=r.x-n.x,p=r.y-n.y,y=r.z-n.z,I=Math.abs(o),E=Math.abs(l),b=Math.abs(h),w,R,S,T,H,N,B,$,C,k,ae,z;if(I>=E&&I>=b?(S=o,N=u,C=f,z=g,o>=0?(w=l,R=h,T=d,H=c,B=x,$=v,k=p,ae=y):(w=h,R=l,T=c,H=d,B=v,$=x,k=y,ae=p)):E>=b?(S=l,N=d,C=x,z=p,l>=0?(w=h,R=o,T=c,H=u,B=v,$=f,k=y,ae=g):(w=o,R=h,T=u,H=c,B=f,$=v,k=g,ae=y)):(S=h,N=c,C=v,z=y,h>=0?(w=o,R=l,T=u,H=d,B=f,$=x,k=g,ae=p):(w=l,R=o,T=d,H=u,B=x,$=f,k=p,ae=g)),S===0)return null;let ge=w/S,Z=R/S,ee=1/S,ce=T-ge*N,He=H-Z*N,Te=B-ge*C,$e=$-Z*C,ke=k-ge*z,Q=ae-Z*z,pe=ke*$e-Q*Te,Se=ce*Q-He*ke,Ue=Te*He-$e*ce;if(i){if(pe<0||Se<0||Ue<0)return null}else if((pe<0||Se<0||Ue<0)&&(pe>0||Se>0||Ue>0))return null;let Ve=pe+Se+Ue;if(Ve===0)return null;let Ae=ee*(pe*N+Se*C+Ue*z);return(Ve>0?Ae<0:Ae>0)?null:this.at(Ae/Ve,a)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Xh=class extends ia{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ot(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ga,this.combine=ah,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},qh=new We,Ri=new $a,$n=new Ya,Yh=new O,Jn=new O,Kn=new O,Qn=new O,ol=new O,es=new O,Zh=new O,ts=new O,Zt=class extends br{constructor(e=new rr,t=new Xh){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let r=e[t[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let i=0,a=r.length;i<a;i++){let n=r[i].name||String(i);this.morphTargetInfluences.push(0),this.morphTargetDictionary[n]=i}}}}getVertexPosition(e,t){let r=this.geometry,i=r.attributes.position,a=r.morphAttributes.position,n=r.morphTargetsRelative;t.fromBufferAttribute(i,e);let s=this.morphTargetInfluences;if(a&&s){es.set(0,0,0);for(let o=0,l=a.length;o<l;o++){let h=s[o],u=a[o];h!==0&&(ol.fromBufferAttribute(u,e),n?es.addScaledVector(ol,h):es.addScaledVector(ol.sub(t),h))}t.add(es)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let r=this.geometry,i=this.material,a=this.matrixWorld;i!==void 0&&(r.boundingSphere===null&&r.computeBoundingSphere(),$n.copy(r.boundingSphere),$n.applyMatrix4(a),Ri.copy(e.ray).recast(e.near),!($n.containsPoint(Ri.origin)===!1&&(Ri.intersectSphere($n,Yh)===null||Ri.origin.distanceToSquared(Yh)>(e.far-e.near)**2))&&(qh.copy(a).invert(),Ri.copy(e.ray).applyMatrix4(qh),!(r.boundingBox!==null&&Ri.intersectsBox(r.boundingBox)===!1)&&this._computeIntersections(e,t,Ri)))}_computeIntersections(e,t,r){let i,a=this.geometry,n=this.material,s=a.index,o=a.attributes.position,l=a.attributes.uv,h=a.attributes.uv1,u=a.attributes.normal,d=a.groups,c=a.drawRange;if(s!==null)if(Array.isArray(n))for(let f=0,x=d.length;f<x;f++){let v=d[f],g=n[v.materialIndex],p=Math.max(v.start,c.start),y=Math.min(s.count,Math.min(v.start+v.count,c.start+c.count));for(let I=p,E=y;I<E;I+=3){let b=s.getX(I),w=s.getX(I+1),R=s.getX(I+2);i=rs(this,g,e,r,l,h,u,b,w,R),i&&(i.faceIndex=Math.floor(I/3),i.face.materialIndex=v.materialIndex,t.push(i))}}else{let f=Math.max(0,c.start),x=Math.min(s.count,c.start+c.count);for(let v=f,g=x;v<g;v+=3){let p=s.getX(v),y=s.getX(v+1),I=s.getX(v+2);i=rs(this,n,e,r,l,h,u,p,y,I),i&&(i.faceIndex=Math.floor(v/3),t.push(i))}}else if(o!==void 0)if(Array.isArray(n))for(let f=0,x=d.length;f<x;f++){let v=d[f],g=n[v.materialIndex],p=Math.max(v.start,c.start),y=Math.min(o.count,Math.min(v.start+v.count,c.start+c.count));for(let I=p,E=y;I<E;I+=3){let b=I,w=I+1,R=I+2;i=rs(this,g,e,r,l,h,u,b,w,R),i&&(i.faceIndex=Math.floor(I/3),i.face.materialIndex=v.materialIndex,t.push(i))}}else{let f=Math.max(0,c.start),x=Math.min(o.count,c.start+c.count);for(let v=f,g=x;v<g;v+=3){let p=v,y=v+1,I=v+2;i=rs(this,n,e,r,l,h,u,p,y,I),i&&(i.faceIndex=Math.floor(v/3),t.push(i))}}}};function pp(e,t,r,i,a,n,s,o){let l;if(t.side===Qt?l=i.intersectTriangle(s,n,a,!0,o):l=i.intersectTriangle(a,n,s,t.side===Si,o),l===null)return null;ts.copy(o),ts.applyMatrix4(e.matrixWorld);let h=r.ray.origin.distanceTo(ts);return h<r.near||h>r.far?null:{distance:h,point:ts.clone(),object:e}}function rs(e,t,r,i,a,n,s,o,l,h){e.getVertexPosition(o,Jn),e.getVertexPosition(l,Kn),e.getVertexPosition(h,Qn);let u=pp(e,t,r,i,Jn,Kn,Qn,Zh);if(u){let d=new O;ja.getBarycoord(Zh,Jn,Kn,Qn,d),a&&(u.uv=ja.getInterpolatedAttribute(a,o,l,h,d,new Ze)),n&&(u.uv1=ja.getInterpolatedAttribute(n,o,l,h,d,new Ze)),s&&(u.normal=ja.getInterpolatedAttribute(s,o,l,h,d,new O),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));let c={a:o,b:l,c:h,normal:new O,materialIndex:0};ja.getNormal(Jn,Kn,Qn,c.normal),u.face=c,u.barycoord=d}return u}var $h=class extends Mr{constructor(e=null,t=1,r=1,i,a,n,s,o,l=It,h=It,u,d){super(null,n,s,o,l,h,i,a,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:r},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},ll=class extends vt{constructor(e,t,r,i=1){super(e,t,r),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Ci=new Ya,fp=new Ze(.5,.5),is=new O,Jh=class{constructor(e=new Jr,t=new Jr,r=new Jr,i=new Jr,a=new Jr,n=new Jr){this.planes=[e,t,r,i,a,n]}set(e,t,r,i,a,n){let s=this.planes;return s[0].copy(e),s[1].copy(t),s[2].copy(r),s[3].copy(i),s[4].copy(a),s[5].copy(n),this}copy(e){let t=this.planes;for(let r=0;r<6;r++)t[r].copy(e.planes[r]);return this}setFromProjectionMatrix(e,t=Ur,r=!1){let i=this.planes,a=e.elements,n=a[0],s=a[1],o=a[2],l=a[3],h=a[4],u=a[5],d=a[6],c=a[7],f=a[8],x=a[9],v=a[10],g=a[11],p=a[12],y=a[13],I=a[14],E=a[15];if(i[0].setComponents(l-n,c-h,g-f,E-p).normalize(),i[1].setComponents(l+n,c+h,g+f,E+p).normalize(),i[2].setComponents(l+s,c+u,g+x,E+y).normalize(),i[3].setComponents(l-s,c-u,g-x,E-y).normalize(),r)i[4].setComponents(o,d,v,I).normalize(),i[5].setComponents(l-o,c-d,g-v,E-I).normalize();else if(i[4].setComponents(l-o,c-d,g-v,E-I).normalize(),t===Ur)i[5].setComponents(l+o,c+d,g+v,E+I).normalize();else if(t===Bn)i[5].setComponents(o,d,v,I).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ci.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ci.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ci)}intersectsSprite(e){Ci.center.set(0,0,0);let t=fp.distanceTo(e.center);return Ci.radius=.7071067811865476+t,Ci.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ci)}intersectsSphere(e){let t=this.planes,r=e.center,i=-e.radius;for(let a=0;a<6;a++)if(t[a].distanceToPoint(r)<i)return!1;return!0}intersectsBox(e){let t=this.planes;for(let r=0;r<6;r++){let i=t[r];if(is.x=i.normal.x>0?e.max.x:e.min.x,is.y=i.normal.y>0?e.max.y:e.min.y,is.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(is)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let r=0;r<6;r++)if(t[r].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Kh=class extends ia{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new ot(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},as=new O,ns=new O,Qh=new We,Ja=new $a,ss=new Ya,hl=new O,ec=new O,mp=class extends br{constructor(e=new rr,t=new Kh){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,r=[0];for(let i=1,a=t.count;i<a;i++)as.fromBufferAttribute(t,i-1),ns.fromBufferAttribute(t,i),r[i]=r[i-1],r[i]+=as.distanceTo(ns);e.setAttribute("lineDistance",new tr(r,1))}else je("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let r=this.geometry,i=this.matrixWorld,a=e.params.Line.threshold,n=r.drawRange;if(r.boundingSphere===null&&r.computeBoundingSphere(),ss.copy(r.boundingSphere),ss.applyMatrix4(i),ss.radius+=a,e.ray.intersectsSphere(ss)===!1)return;Qh.copy(i).invert(),Ja.copy(e.ray).applyMatrix4(Qh);let s=a/((this.scale.x+this.scale.y+this.scale.z)/3),o=s*s,l=this.isLineSegments?2:1,h=r.index,u=r.attributes.position;if(h!==null){let d=Math.max(0,n.start),c=Math.min(h.count,n.start+n.count);for(let f=d,x=c-1;f<x;f+=l){let v=h.getX(f),g=h.getX(f+1),p=os(this,e,Ja,o,v,g,f);p&&t.push(p)}if(this.isLineLoop){let f=h.getX(c-1),x=h.getX(d),v=os(this,e,Ja,o,f,x,c-1);v&&t.push(v)}}else{let d=Math.max(0,n.start),c=Math.min(u.count,n.start+n.count);for(let f=d,x=c-1;f<x;f+=l){let v=os(this,e,Ja,o,f,f+1,f);v&&t.push(v)}if(this.isLineLoop){let f=os(this,e,Ja,o,c-1,d,c-1);f&&t.push(f)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let r=e[t[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let i=0,a=r.length;i<a;i++){let n=r[i].name||String(i);this.morphTargetInfluences.push(0),this.morphTargetDictionary[n]=i}}}}};function os(e,t,r,i,a,n,s){let o=e.geometry.attributes.position;if(as.fromBufferAttribute(o,a),ns.fromBufferAttribute(o,n),r.distanceSqToSegment(as,ns,hl,ec)>i)return;hl.applyMatrix4(e.matrixWorld);let l=t.ray.origin.distanceTo(hl);if(!(l<t.near||l>t.far))return{distance:l,point:ec.clone().applyMatrix4(e.matrixWorld),index:s,face:null,faceIndex:null,barycoord:null,object:e}}var tc=new O,rc=new O,ic=class extends mp{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,r=[];for(let i=0,a=t.count;i<a;i+=2)tc.fromBufferAttribute(t,i),rc.fromBufferAttribute(t,i+1),r[i]=i===0?0:r[i-1],r[i+1]=r[i]+tc.distanceTo(rc);e.setAttribute("lineDistance",new tr(r,1))}else je("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},gp=class extends ia{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new ot(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},ac=new We,cl=new $a,ls=new Ya,hs=new O,_p=class extends br{constructor(e=new rr,t=new gp){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let r=this.geometry,i=this.matrixWorld,a=e.params.Points.threshold,n=r.drawRange;if(r.boundingSphere===null&&r.computeBoundingSphere(),ls.copy(r.boundingSphere),ls.applyMatrix4(i),ls.radius+=a,e.ray.intersectsSphere(ls)===!1)return;ac.copy(i).invert(),cl.copy(e.ray).applyMatrix4(ac);let s=a/((this.scale.x+this.scale.y+this.scale.z)/3),o=s*s,l=r.index,h=r.attributes.position;if(l!==null){let u=Math.max(0,n.start),d=Math.min(l.count,n.start+n.count);for(let c=u,f=d;c<f;c++){let x=l.getX(c);hs.fromBufferAttribute(h,x),nc(hs,x,o,i,e,t,this)}}else{let u=Math.max(0,n.start),d=Math.min(h.count,n.start+n.count);for(let c=u,f=d;c<f;c++)hs.fromBufferAttribute(h,c),nc(hs,c,o,i,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let r=e[t[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let i=0,a=r.length;i<a;i++){let n=r[i].name||String(i);this.morphTargetInfluences.push(0),this.morphTargetDictionary[n]=i}}}}};function nc(e,t,r,i,a,n,s){let o=cl.distanceSqToPoint(e);if(o<r){let l=new O;cl.closestPointToPoint(e,l),l.applyMatrix4(i);let h=a.ray.origin.distanceTo(l);if(h<a.near||h>a.far)return;n.push({distance:h,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:s})}}var sc=class extends Mr{constructor(e=[],t=Mi,r,i,a,n,s,o,l,h){super(e,t,r,i,a,n,s,o,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Ka=class extends Mr{constructor(e,t,r=Ir,i,a,n,s=It,o=It,l,h=jr,u=1){if(h!==jr&&h!==bi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:u};super(d,i,a,n,s,o,h,r,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ho(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},vp=class extends Ka{constructor(e,t=Ir,r=Mi,i,a,n=It,s=It,o,l=jr){let h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,t,r,i,a,n,s,o,l),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},oc=class extends Mr{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},ul=class ju extends rr{constructor(t=1,r=1,i=1,a=1,n=1,s=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:r,depth:i,widthSegments:a,heightSegments:n,depthSegments:s};let o=this;a=Math.floor(a),n=Math.floor(n),s=Math.floor(s);let l=[],h=[],u=[],d=[],c=0,f=0;x("z","y","x",-1,-1,i,r,t,s,n,0),x("z","y","x",1,-1,i,r,-t,s,n,1),x("x","z","y",1,1,t,i,r,a,s,2),x("x","z","y",1,-1,t,i,-r,a,s,3),x("x","y","z",1,-1,t,r,i,a,n,4),x("x","y","z",-1,-1,t,r,-i,a,n,5),this.setIndex(l),this.setAttribute("position",new tr(h,3)),this.setAttribute("normal",new tr(u,3)),this.setAttribute("uv",new tr(d,2));function x(v,g,p,y,I,E,b,w,R,S,T){let H=E/R,N=b/S,B=E/2,$=b/2,C=w/2,k=R+1,ae=S+1,z=0,ge=0,Z=new O;for(let ee=0;ee<ae;ee++){let ce=ee*N-$;for(let He=0;He<k;He++){let Te=He*H-B;Z[v]=Te*y,Z[g]=ce*I,Z[p]=C,h.push(Z.x,Z.y,Z.z),Z[v]=0,Z[g]=0,Z[p]=w>0?1:-1,u.push(Z.x,Z.y,Z.z),d.push(He/R),d.push(1-ee/S),z+=1}}for(let ee=0;ee<S;ee++)for(let ce=0;ce<R;ce++){let He=c+ce+k*ee,Te=c+ce+k*(ee+1),$e=c+(ce+1)+k*(ee+1),ke=c+(ce+1)+k*ee;l.push(He,Te,ke),l.push(Te,$e,ke),ge+=6}o.addGroup(f,ge,T),f+=ge,c+=z}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ju(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},lc=class Xu extends rr{constructor(t=1,r=1,i=1,a=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:r,widthSegments:i,heightSegments:a};let n=t/2,s=r/2,o=Math.floor(i),l=Math.floor(a),h=o+1,u=l+1,d=t/o,c=r/l,f=[],x=[],v=[],g=[];for(let p=0;p<u;p++){let y=p*c-s;for(let I=0;I<h;I++){let E=I*d-n;x.push(E,-y,0),v.push(0,0,1),g.push(I/o),g.push(1-p/l)}}for(let p=0;p<l;p++)for(let y=0;y<o;y++){let I=y+h*p,E=y+h*(p+1),b=y+1+h*(p+1),w=y+1+h*p;f.push(I,E,w),f.push(E,b,w)}this.setIndex(f),this.setAttribute("position",new tr(x,3)),this.setAttribute("normal",new tr(v,3)),this.setAttribute("uv",new tr(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Xu(t.width,t.height,t.widthSegments,t.heightSegments)}};function aa(e){let t={};for(let r in e){t[r]={};for(let i in e[r]){let a=e[r][i];if(hc(a))a.isRenderTargetTexture?(je("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[r][i]=null):t[r][i]=a.clone();else if(Array.isArray(a))if(hc(a[0])){let n=[];for(let s=0,o=a.length;s<o;s++)n[s]=a[s].clone();t[r][i]=n}else t[r][i]=a.slice();else t[r][i]=a}}return t}function $t(e){let t={};for(let r=0;r<e.length;r++){let i=aa(e[r]);for(let a in i)t[a]=i[a]}return t}function hc(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function xp(e){let t=[];for(let r=0;r<e.length;r++)t.push(e[r].clone());return t}function cc(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:nt.workingColorSpace}var yp={clone:aa,merge:$t},Sp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Mp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,cr=class extends ia{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Sp,this.fragmentShader=Mp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=aa(e.uniforms),this.uniformsGroups=xp(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let i in this.uniforms){let a=this.uniforms[i].value;a&&a.isTexture?t.uniforms[i]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[i]={type:"m4",value:a.toArray()}:t.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let r={};for(let i in this.extensions)this.extensions[i]===!0&&(r[i]=!0);return Object.keys(r).length>0&&(t.extensions=r),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let r in e.uniforms){let i=e.uniforms[r];switch(this.uniforms[r]={},i.type){case"t":this.uniforms[r].value=t[i.value]||null;break;case"c":this.uniforms[r].value=new ot().setHex(i.value);break;case"v2":this.uniforms[r].value=new Ze().fromArray(i.value);break;case"v3":this.uniforms[r].value=new O().fromArray(i.value);break;case"v4":this.uniforms[r].value=new bt().fromArray(i.value);break;case"m3":this.uniforms[r].value=new Je().fromArray(i.value);break;case"m4":this.uniforms[r].value=new We().fromArray(i.value);break;default:this.uniforms[r].value=i.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let r in e.extensions)this.extensions[r]=e.extensions[r];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Ep=class extends cr{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},bp=class extends ia{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=_d,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Tp=class extends ia{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function na(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT=="number"?new t(e):Array.prototype.slice.call(e)}function dl(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var Qa=class{constructor(e,t,r,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(r),this.sampleValues=t,this.valueSize=r,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,r=this._cachedIndex,i=t[r],a=t[r-1];r:{e:{let n;t:{i:if(!(e<i)){for(let s=r+2;;){if(i===void 0){if(e<a)break i;return r=t.length,this._cachedIndex=r,this.copySampleValue_(r-1)}if(r===s)break;if(a=i,i=t[++r],e<i)break e}n=t.length;break t}if(!(e>=a)){let s=t[1];e<s&&(r=2,a=s);for(let o=r-2;;){if(a===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===o)break;if(i=a,a=t[--r-1],e>=a)break e}n=r,r=0;break t}break r}for(;r<n;){let s=r+n>>>1;e<t[s]?n=s:r=s+1}if(i=t[r],a=t[r-1],a===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return r=t.length,this._cachedIndex=r,this.copySampleValue_(r-1)}this._cachedIndex=r,this.intervalChanged_(r,a,i)}return this.interpolate_(r,a,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,r=this.sampleValues,i=this.valueSize,a=e*i;for(let n=0;n!==i;++n)t[n]=r[a+n];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},wp=class extends Qa{constructor(e,t,r,i){super(e,t,r,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Sh,endingEnd:Sh}}intervalChanged_(e,t,r){let i=this.parameterPositions,a=e-2,n=e+1,s=i[a],o=i[n];if(s===void 0)switch(this.getSettings_().endingStart){case Mh:a=e,s=2*t-r;break;case Eh:a=i.length-2,s=t+i[a]-i[a+1];break;default:a=e,s=r}if(o===void 0)switch(this.getSettings_().endingEnd){case Mh:n=e,o=2*r-t;break;case Eh:n=1,o=r+i[1]-i[0];break;default:n=e-1,o=t}let l=(r-t)*.5,h=this.valueSize;this._weightPrev=l/(t-s),this._weightNext=l/(o-r),this._offsetPrev=a*h,this._offsetNext=n*h}interpolate_(e,t,r,i){let a=this.resultBuffer,n=this.sampleValues,s=this.valueSize,o=e*s,l=o-s,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,c=this._weightNext,f=(r-t)/(i-t),x=f*f,v=x*f,g=-d*v+2*d*x-d*f,p=(1+d)*v+(-1.5-2*d)*x+(-.5+d)*f+1,y=(-1-c)*v+(1.5+c)*x+.5*f,I=c*v-c*x;for(let E=0;E!==s;++E)a[E]=g*n[h+E]+p*n[l+E]+y*n[o+E]+I*n[u+E];return a}},Ap=class extends Qa{constructor(e,t,r,i){super(e,t,r,i)}interpolate_(e,t,r,i){let a=this.resultBuffer,n=this.sampleValues,s=this.valueSize,o=e*s,l=o-s,h=(r-t)/(i-t),u=1-h;for(let d=0;d!==s;++d)a[d]=n[l+d]*u+n[o+d]*h;return a}},Rp=class extends Qa{constructor(e,t,r,i){super(e,t,r,i)}interpolate_(e){return this.copySampleValue_(e-1)}},Cp=class extends Qa{interpolate_(e,t,r,i){let a=this.resultBuffer,n=this.sampleValues,s=this.valueSize,o=e*s,l=o-s,h=this.inTangents,u=this.outTangents;if(!h||!u){let f=(r-t)/(i-t),x=1-f;for(let v=0;v!==s;++v)a[v]=n[l+v]*x+n[o+v]*f;return a}let d=s*2,c=e-1;for(let f=0;f!==s;++f){let x=n[l+f],v=n[o+f],g=c*d+f*2,p=u[g],y=u[g+1],I=e*d+f*2,E=h[I],b=h[I+1],w=Lp(r,t,p,E,i);a[f]=uc(w,x,y,b,v)}return a}};function uc(e,t,r,i,a){let n=1-e;return n*n*n*t+3*n*n*e*r+3*n*e*e*i+e*e*e*a}function Pp(e,t,r,i,a){let n=1-e;return 3*n*n*(r-t)+6*n*e*(i-r)+3*e*e*(a-i)}function Lp(e,t,r,i,a){let n=(e-t)/(a-t);for(let s=0;s<8;s++){let o=uc(n,t,r,i,a)-e;if(Math.abs(o)<1e-10)break;let l=Pp(n,t,r,i,a);if(Math.abs(l)<1e-10)break;n=Math.max(0,Math.min(1,n-o/l))}return n}var Dr=class{constructor(e,t,r,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=na(t,this.TimeBufferType),this.values=na(r,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,r;if(t.toJSON!==this.toJSON)r=t.toJSON(e);else{r={name:e.name,times:na(e.times,Array),values:na(e.values,Array)};let i=e.getInterpolation();i!==e.DefaultInterpolation&&(r.interpolation=i),dl(e.settings)&&(r.settings={inTangents:na(e.settings.inTangents,Array),outTangents:na(e.settings.outTangents,Array)})}return r.type=e.ValueTypeName,r}InterpolantFactoryMethodDiscrete(e){return new Rp(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ap(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new wp(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Cp(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Dn:t=this.InterpolantFactoryMethodDiscrete;break;case No:t=this.InterpolantFactoryMethodLinear;break;case Uo:t=this.InterpolantFactoryMethodSmooth;break;case yh:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let r="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(r);return je("KeyframeTrack:",r),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Dn;case this.InterpolantFactoryMethodLinear:return No;case this.InterpolantFactoryMethodSmooth:return Uo;case this.InterpolantFactoryMethodBezier:return yh}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let r=0,i=t.length;r!==i;++r)t[r]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let r=0,i=t.length;r!==i;++r)t[r]*=e;dl(this.settings)&&(dc(this.settings.inTangents,e),dc(this.settings.outTangents,e))}return this}trim(e,t){let r=this.times,i=r.length,a=0,n=i-1;for(;a!==i&&r[a]<e;)++a;for(;n!==-1&&r[n]>t;)--n;if(++n,a!==0||n!==i){a>=n&&(n=Math.max(n,1),a=n-1);let s=this.getValueSize();this.times=r.slice(a,n),this.values=this.values.slice(a*s,n*s)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Ye("KeyframeTrack: Invalid value size in track.",this),e=!1);let r=this.times,i=this.values,a=r.length;a===0&&(Ye("KeyframeTrack: Track is empty.",this),e=!1);let n=null;for(let s=0;s!==a;s++){let o=r[s];if(typeof o=="number"&&isNaN(o)){Ye("KeyframeTrack: Time is not a valid number.",this,s,o),e=!1;break}if(n!==null&&n>o){Ye("KeyframeTrack: Out of order keys.",this,s,o,n),e=!1;break}n=o}if(i!==void 0&&Rd(i))for(let s=0,o=i.length;s!==o;++s){let l=i[s];if(isNaN(l)){Ye("KeyframeTrack: Value is not a valid number.",this,s,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),r=this.getValueSize(),i=this.getInterpolation()===Uo,a=e.length-1,n=1;for(let s=1;s<a;++s){let o=!1,l=e[s],h=e[s+1];if(l!==h&&(s!==1||l!==e[0]))if(i)o=!0;else{let u=s*r,d=u-r,c=u+r;for(let f=0;f!==r;++f){let x=t[u+f];if(x!==t[d+f]||x!==t[c+f]){o=!0;break}}}if(o){if(s!==n){e[n]=e[s];let u=s*r,d=n*r;for(let c=0;c!==r;++c)t[d+c]=t[u+c]}++n}}if(a>0){e[n]=e[a];for(let s=a*r,o=n*r,l=0;l!==r;++l)t[o+l]=t[s+l];++n}return n!==e.length?(this.times=e.slice(0,n),this.values=t.slice(0,n*r)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),r=this.constructor,i=new r(this.name,e,t);return i.createInterpolant=this.createInterpolant,dl(this.settings)&&(i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),i}};function dc(e,t){for(let r=0,i=e.length;r!==i;r+=2)e[r]*=t}Dr.prototype.ValueTypeName="",Dr.prototype.TimeBufferType=Float32Array,Dr.prototype.ValueBufferType=Float32Array,Dr.prototype.DefaultInterpolation=No;var en=class extends Dr{constructor(e,t,r){super(e,t,r)}};en.prototype.ValueTypeName="bool",en.prototype.ValueBufferType=Array,en.prototype.DefaultInterpolation=Dn,en.prototype.InterpolantFactoryMethodLinear=void 0,en.prototype.InterpolantFactoryMethodSmooth=void 0;var Ip=class extends Dr{constructor(e,t,r,i){super(e,t,r,i)}};Ip.prototype.ValueTypeName="color";var Np=class extends Dr{constructor(e,t,r,i){super(e,t,r,i)}};Np.prototype.ValueTypeName="number";var Up=class extends Qa{constructor(e,t,r,i){super(e,t,r,i)}interpolate_(e,t,r,i){let a=this.resultBuffer,n=this.sampleValues,s=this.valueSize,o=(r-t)/(i-t),l=e*s;for(let h=l+s;l!==h;l+=4)er.slerpFlat(a,0,n,l-s,n,l,o);return a}},pc=class extends Dr{constructor(e,t,r,i){super(e,t,r,i)}InterpolantFactoryMethodLinear(e){return new Up(this.times,this.values,this.getValueSize(),e)}};pc.prototype.ValueTypeName="quaternion",pc.prototype.InterpolantFactoryMethodSmooth=void 0;var tn=class extends Dr{constructor(e,t,r){super(e,t,r)}};tn.prototype.ValueTypeName="string",tn.prototype.ValueBufferType=Array,tn.prototype.DefaultInterpolation=Dn,tn.prototype.InterpolantFactoryMethodLinear=void 0,tn.prototype.InterpolantFactoryMethodSmooth=void 0;var Dp=class extends Dr{constructor(e,t,r,i){super(e,t,r,i)}};Dp.prototype.ValueTypeName="vector";var Op=class{constructor(e,t,r){let i=this,a=!1,n=0,s=0,o,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=r,this._abortController=null,this.itemStart=function(h){s++,a===!1&&i.onStart!==void 0&&i.onStart(h,n,s),a=!0},this.itemEnd=function(h){n++,i.onProgress!==void 0&&i.onProgress(h,n,s),n===s&&(a=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),o?o(h):h},this.setURLModifier=function(h){return o=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){let u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=l.length;u<d;u+=2){let c=l[u],f=l[u+1];if(c.global&&(c.lastIndex=0),c.test(h))return f}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Fp=new Op,Bp=class{constructor(e){this.manager=e!==void 0?e:Fp,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let r=this;return new Promise(function(i,a){r.load(e,i,t,a)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};Bp.DEFAULT_MATERIAL_NAME="__DEFAULT";var cs=new O,us=new er,Or=new O,fc=class extends br{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new We,this.projectionMatrix=new We,this.projectionMatrixInverse=new We,this.coordinateSystem=Ur,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(cs,us,Or),Or.x===1&&Or.y===1&&Or.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(cs,us,Or.set(1,1,1)).invert()}updateWorldMatrix(e,t,r=!1){super.updateWorldMatrix(e,t,r),this.matrixWorld.decompose(cs,us,Or),Or.x===1&&Or.y===1&&Or.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(cs,us,Or.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},ui=new O,mc=new Ze,gc=new Ze,_r=class extends fc{constructor(e=50,t=1,r=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=r,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Va*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(za*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Va*2*Math.atan(Math.tan(za*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,r){ui.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(ui.x,ui.y).multiplyScalar(-e/ui.z),ui.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),r.set(ui.x,ui.y).multiplyScalar(-e/ui.z)}getViewSize(e,t){return this.getViewBounds(e,mc,gc),t.subVectors(gc,mc)}setViewOffset(e,t,r,i,a,n){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=r,this.view.offsetY=i,this.view.width=a,this.view.height=n,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(za*.5*this.fov)/this.zoom,r=2*t,i=this.aspect*r,a=-.5*i,n=this.view;if(this.view!==null&&this.view.enabled){let o=n.fullWidth,l=n.fullHeight;a+=n.offsetX*i/o,t-=n.offsetY*r/l,i*=n.width/o,r*=n.height/l}let s=this.filmOffset;s!==0&&(a+=e*s/this.getFilmWidth()),this.projectionMatrix.makePerspective(a,a+i,t,t-r,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},pl=class extends fc{constructor(e=-1,t=1,r=1,i=-1,a=.1,n=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=r,this.bottom=i,this.near=a,this.far=n,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,r,i,a,n){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=r,this.view.offsetY=i,this.view.width=a,this.view.height=n,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),r=(this.right+this.left)/2,i=(this.top+this.bottom)/2,a=r-e,n=r+e,s=i+t,o=i-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;a+=l*this.view.offsetX,n=a+l*this.view.width,s-=h*this.view.offsetY,o=s-h*this.view.height}this.projectionMatrix.makeOrthographic(a,n,s,o,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},_c=class extends rr{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}},sa=-90,oa=1,kp=class extends br{constructor(e,t,r){super(),this.type="CubeCamera",this.renderTarget=r,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new _r(sa,oa,e,t);i.layers=this.layers,this.add(i);let a=new _r(sa,oa,e,t);a.layers=this.layers,this.add(a);let n=new _r(sa,oa,e,t);n.layers=this.layers,this.add(n);let s=new _r(sa,oa,e,t);s.layers=this.layers,this.add(s);let o=new _r(sa,oa,e,t);o.layers=this.layers,this.add(o);let l=new _r(sa,oa,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[r,i,a,n,s,o]=t;for(let l of t)this.remove(l);if(e===Ur)r.up.set(0,1,0),r.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),a.up.set(0,0,-1),a.lookAt(0,1,0),n.up.set(0,0,1),n.lookAt(0,-1,0),s.up.set(0,1,0),s.lookAt(0,0,1),o.up.set(0,1,0),o.lookAt(0,0,-1);else if(e===Bn)r.up.set(0,-1,0),r.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),a.up.set(0,0,1),a.lookAt(0,1,0),n.up.set(0,0,-1),n.lookAt(0,-1,0),s.up.set(0,-1,0),s.lookAt(0,0,1),o.up.set(0,-1,0),o.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:r,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[a,n,s,o,l,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),c=e.getActiveMipmapLevel(),f=e.xr.enabled;e.xr.enabled=!1;let x=r.texture.generateMipmaps;r.texture.generateMipmaps=!1;let v=!1;e.isWebGLRenderer===!0?v=e.state.buffers.depth.getReversed():v=e.reversedDepthBuffer,e.setRenderTarget(r,0,i),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(r,1,i),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,n),e.setRenderTarget(r,2,i),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(r,3,i),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(r,4,i),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),r.texture.generateMipmaps=x,e.setRenderTarget(r,5,i),v&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(u,d,c),e.xr.enabled=f,r.texture.needsPMREMUpdate=!0}},zp=class extends _r{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}},fl="\\[\\]\\.:\\/",Vp=new RegExp("["+fl+"]","g"),ml="[^"+fl+"]",Hp="[^"+fl.replace("\\.","")+"]",Gp=/((?:WC+[\/:])*)/.source.replace("WC",ml),Wp=/(WCOD+)?/.source.replace("WCOD",Hp),jp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",ml),Xp=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",ml),qp=new RegExp("^"+Gp+Wp+jp+Xp+"$"),Yp=["material","materials","bones","map"],Zp=class{constructor(e,t,r){let i=r||St.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();let r=this._targetGroup.nCachedObjects_,i=this._bindings[r];i!==void 0&&i.getValue(e,t)}setValue(e,t){let r=this._bindings;for(let i=this._targetGroup.nCachedObjects_,a=r.length;i!==a;++i)r[i].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,r=e.length;t!==r;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,r=e.length;t!==r;++t)e[t].unbind()}},St=class Ua{constructor(t,r,i){this.path=r,this.parsedPath=i||Ua.parseTrackName(r),this.node=Ua.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,r,i){return t&&t.isAnimationObjectGroup?new Ua.Composite(t,r,i):new Ua(t,r,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Vp,"")}static parseTrackName(t){let r=qp.exec(t);if(r===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:r[2],objectName:r[3],objectIndex:r[4],propertyName:r[5],propertyIndex:r[6]},a=i.nodeName&&i.nodeName.lastIndexOf(".");if(a!==void 0&&a!==-1){let n=i.nodeName.substring(a+1);Yp.indexOf(n)!==-1&&(i.nodeName=i.nodeName.substring(0,a),i.objectName=n)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,r){if(r===void 0||r===""||r==="."||r===-1||r===t.name||r===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(r);if(i!==void 0)return i}if(t.children){let i=function(n){for(let s=0;s<n.length;s++){let o=n[s];if(o.name===r||o.uuid===r)return o;let l=i(o.children);if(l)return l}return null},a=i(t.children);if(a)return a}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,r){t[r]=this.targetObject[this.propertyName]}_getValue_array(t,r){let i=this.resolvedProperty;for(let a=0,n=i.length;a!==n;++a)t[r++]=i[a]}_getValue_arrayElement(t,r){t[r]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,r){this.resolvedProperty.toArray(t,r)}_setValue_direct(t,r){this.targetObject[this.propertyName]=t[r]}_setValue_direct_setNeedsUpdate(t,r){this.targetObject[this.propertyName]=t[r],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,r){this.targetObject[this.propertyName]=t[r],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,r){let i=this.resolvedProperty;for(let a=0,n=i.length;a!==n;++a)i[a]=t[r++]}_setValue_array_setNeedsUpdate(t,r){let i=this.resolvedProperty;for(let a=0,n=i.length;a!==n;++a)i[a]=t[r++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,r){let i=this.resolvedProperty;for(let a=0,n=i.length;a!==n;++a)i[a]=t[r++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,r){this.resolvedProperty[this.propertyIndex]=t[r]}_setValue_arrayElement_setNeedsUpdate(t,r){this.resolvedProperty[this.propertyIndex]=t[r],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,r){this.resolvedProperty[this.propertyIndex]=t[r],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,r){this.resolvedProperty.fromArray(t,r)}_setValue_fromArray_setNeedsUpdate(t,r){this.resolvedProperty.fromArray(t,r),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,r){this.resolvedProperty.fromArray(t,r),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,r){this.bind(),this.getValue(t,r)}_setValue_unbound(t,r){this.bind(),this.setValue(t,r)}bind(){let t=this.node,r=this.parsedPath,i=r.objectName,a=r.propertyName,n=r.propertyIndex;if(t||(t=Ua.findNode(this.rootNode,r.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){je("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let h=r.objectIndex;switch(i){case"materials":if(!t.material){Ye("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Ye("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Ye("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===h){h=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Ye("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Ye("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){Ye("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(h!==void 0){if(t[h]===void 0){Ye("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[h]}}let s=t[a];if(s===void 0){let h=r.nodeName;Ye("PropertyBinding: Trying to update property for track: "+h+"."+a+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(n!==void 0){if(a==="morphTargetInfluences"){if(!t.geometry){Ye("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Ye("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[n]!==void 0&&(n=t.morphTargetDictionary[n])}l=this.BindingType.ArrayElement,this.resolvedProperty=s,this.propertyIndex=n}else s.fromArray!==void 0&&s.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=s):Array.isArray(s)?(l=this.BindingType.EntireArray,this.resolvedProperty=s):this.propertyName=a;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};St.Composite=Zp,St.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},St.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},St.prototype.GetterByBindingType=[St.prototype._getValue_direct,St.prototype._getValue_array,St.prototype._getValue_arrayElement,St.prototype._getValue_toArray],St.prototype.SetterByBindingTypeAndVersioning=[[St.prototype._setValue_direct,St.prototype._setValue_direct_setNeedsUpdate,St.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[St.prototype._setValue_array,St.prototype._setValue_array_setNeedsUpdate,St.prototype._setValue_array_setMatrixWorldNeedsUpdate],[St.prototype._setValue_arrayElement,St.prototype._setValue_arrayElement_setNeedsUpdate,St.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[St.prototype._setValue_fromArray,St.prototype._setValue_fromArray_setNeedsUpdate,St.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var tx=new Float32Array(1),vc=new We,gl=class{constructor(e,t,r=0,i=1/0){this.ray=new $a(e,t),this.near=r,this.far=i,this.camera=null,this.layers=new jo,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):Ye("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return vc.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(vc),this}intersectObject(e,t=!0,r=[]){return _l(e,this,r,t),r.sort(xc),r}intersectObjects(e,t=!0,r=[]){for(let i=0,a=e.length;i<a;i++)_l(e[i],this,r,t);return r.sort(xc),r}};function xc(e,t){return e.distance-t.distance}function _l(e,t,r,i){let a=!0;if(e.layers.test(t.layers)&&e.raycast(t,r)===!1&&(a=!1),a===!0&&i===!0){let n=e.children;for(let s=0,o=n.length;s<o;s++)_l(n[s],t,r,!0)}}var yc=class{constructor(e=1,t=0,r=0){this.radius=e,this.phi=t,this.theta=r}set(e,t,r){return this.radius=e,this.phi=t,this.theta=r,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=tt(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,r){return this.radius=Math.sqrt(e*e+t*t+r*r),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,r),this.phi=Math.acos(tt(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}},rx=(Pa=class{constructor(t,r,i,a){this.elements=[1,0,0,1],t!==void 0&&this.set(t,r,i,a)}identity(){return this.set(1,0,0,1),this}fromArray(t,r=0){for(let i=0;i<4;i++)this.elements[i]=t[i+r];return this}set(t,r,i,a){let n=this.elements;return n[0]=t,n[2]=r,n[1]=i,n[3]=a,this}},Pa.prototype.isMatrix2=!0,Pa),$p=class extends si{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){this.domElement!==null&&this.disconnect(),this.domElement=e}disconnect(){}dispose(){}update(){}};function Sc(e,t,r,i){let a=Jp(i);switch(r){case _h:return e*t;case xh:return e*t/a.components*a.byteLength;case Qs:return e*t/a.components*a.byteLength;case Ti:return e*t*2/a.components*a.byteLength;case eo:return e*t*2/a.components*a.byteLength;case vh:return e*t*3/a.components*a.byteLength;case or:return e*t*4/a.components*a.byteLength;case to:return e*t*4/a.components*a.byteLength;case Cn:case Pn:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case Ln:case In:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case io:case no:return Math.max(e,16)*Math.max(t,8)/4;case ro:case ao:return Math.max(e,8)*Math.max(t,8)/2;case so:case oo:case ho:case co:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case lo:case Nn:case uo:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case po:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case fo:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case mo:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case go:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case _o:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case vo:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case xo:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case yo:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case So:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case Mo:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case Eo:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case bo:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case To:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case wo:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Ao:case Ro:case Co:return Math.ceil(e/4)*Math.ceil(t/4)*16;case Po:case Lo:return Math.ceil(e/4)*Math.ceil(t/4)*8;case Un:case Io:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${r} format.`)}function Jp(e){switch(e){case dr:case ph:return{byteLength:1,components:1};case Ba:case fh:case Nr:return{byteLength:2,components:1};case Js:case Ks:return{byteLength:2,components:4};case Ir:case $s:case pr:return{byteLength:4,components:1};case mh:case gh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}})),typeof window<"u"&&(window.__THREE__?je("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186");function Mc(){let e=null,t=!1,r=null,i=null;function a(n,s){i=e.requestAnimationFrame(a),r(n,s)}return{start:function(){t!==!0&&r!==null&&e!==null&&(i=e.requestAnimationFrame(a),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(n){r=n},setContext:function(n){e=n}}}function Kp(e){let t=new WeakMap;function r(o,l){let h=o.array,u=o.usage,d=h.byteLength,c=e.createBuffer();e.bindBuffer(l,c),e.bufferData(l,h,u),o.onUploadCallback();let f;if(h instanceof Float32Array)f=e.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)f=e.HALF_FLOAT;else if(h instanceof Uint16Array)o.isFloat16BufferAttribute?f=e.HALF_FLOAT:f=e.UNSIGNED_SHORT;else if(h instanceof Int16Array)f=e.SHORT;else if(h instanceof Uint32Array)f=e.UNSIGNED_INT;else if(h instanceof Int32Array)f=e.INT;else if(h instanceof Int8Array)f=e.BYTE;else if(h instanceof Uint8Array)f=e.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)f=e.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:c,type:f,bytesPerElement:h.BYTES_PER_ELEMENT,version:o.version,size:d}}function i(o,l,h){let u=l.array,d=l.updateRanges;if(e.bindBuffer(h,o),d.length===0)e.bufferSubData(h,0,u);else{d.sort((f,x)=>f.start-x.start);let c=0;for(let f=1;f<d.length;f++){let x=d[c],v=d[f];v.start<=x.start+x.count+1?x.count=Math.max(x.count,v.start+v.count-x.start):(++c,d[c]=v)}d.length=c+1;for(let f=0,x=d.length;f<x;f++){let v=d[f];e.bufferSubData(h,v.start*u.BYTES_PER_ELEMENT,u,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function a(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function n(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=t.get(o);l&&(e.deleteBuffer(l.buffer),t.delete(o))}function s(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let u=t.get(o);(!u||u.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let h=t.get(o);if(h===void 0)t.set(o,r(o,l));else if(h.version<o.version){if(h.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(h.buffer,o,l),h.version=o.version}}return{get:a,remove:n,update:s}}var Qp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,ef=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,tf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,rf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,af=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,nf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,sf=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT )
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN )
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,of=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,lf=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,hf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,cf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,uf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,df=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,pf=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,ff=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,mf=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,gf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,_f=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,vf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,xf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,yf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Sf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Mf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Ef=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,bf=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Tf=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,wf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Af=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Rf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Cf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Pf="gl_FragColor = linearToOutputTexel( gl_FragColor );",Lf=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,If=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Nf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Uf=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Df=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS

		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Of=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Ff=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Bf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,kf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,zf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Vf=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Hf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Gf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Wf=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,jf=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,Xf=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureCubeUV( envMap, envMapRotation * retroVec, roughness );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_CUBE_UV
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,qf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Yf=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Zf=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,$f=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Jf=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Kf=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN

 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );

 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );

 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );

 		irradiance *= sheenEnergyComp;

 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Qf=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,em=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,tm=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,rm=`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,im=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,am=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,nm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,sm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,om=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,lm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,hm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,cm=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,um=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,dm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,pm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,fm=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,mm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,gm=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,_m=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,vm=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,xm=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,ym=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Sm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Mm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Em=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,bm=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Tm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,wm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Am=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Rm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Cm=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER

		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {

	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Pm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Lm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Im=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Nm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Um=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Dm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Om=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif

				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Fm=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Bm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,km=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,zm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Vm=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Hm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Gm=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Wm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,jm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Xm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,qm=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Ym=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Zm=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,$m=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Jm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Km=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Qm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,eg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,tg=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,rg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ig=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ag=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ng=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,og=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,lg=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,hg=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,cg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,ug=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,dg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,pg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,fg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,mg=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,gg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,_g=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,vg=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,xg=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,yg=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Sg=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Mg=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Eg=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,bg=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Tg=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN

		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;

 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,wg=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ag=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Rg=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Cg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Pg=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Lg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ig=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Ng=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Qe={alphahash_fragment:Qp,alphahash_pars_fragment:ef,alphamap_fragment:tf,alphamap_pars_fragment:rf,alphatest_fragment:af,alphatest_pars_fragment:nf,aomap_fragment:sf,aomap_pars_fragment:of,batching_pars_vertex:lf,batching_vertex:hf,begin_vertex:cf,beginnormal_vertex:uf,bsdfs:df,iridescence_fragment:pf,bumpmap_pars_fragment:ff,clipping_planes_fragment:mf,clipping_planes_pars_fragment:gf,clipping_planes_pars_vertex:_f,clipping_planes_vertex:vf,color_fragment:xf,color_pars_fragment:yf,color_pars_vertex:Sf,color_vertex:Mf,common:Ef,cube_uv_reflection_fragment:bf,defaultnormal_vertex:Tf,displacementmap_pars_vertex:wf,displacementmap_vertex:Af,emissivemap_fragment:Rf,emissivemap_pars_fragment:Cf,colorspace_fragment:Pf,colorspace_pars_fragment:Lf,envmap_fragment:If,envmap_common_pars_fragment:Nf,envmap_pars_fragment:Uf,envmap_pars_vertex:Df,envmap_physical_pars_fragment:Xf,envmap_vertex:Of,fog_vertex:Ff,fog_pars_vertex:Bf,fog_fragment:kf,fog_pars_fragment:zf,gradientmap_pars_fragment:Vf,lightmap_pars_fragment:Hf,lights_lambert_fragment:Gf,lights_lambert_pars_fragment:Wf,lights_pars_begin:jf,lights_toon_fragment:qf,lights_toon_pars_fragment:Yf,lights_phong_fragment:Zf,lights_phong_pars_fragment:$f,lights_physical_fragment:Jf,lights_physical_pars_fragment:Kf,lights_fragment_begin:Qf,lights_fragment_maps:em,lights_fragment_end:tm,lightprobes_pars_fragment:rm,logdepthbuf_fragment:im,logdepthbuf_pars_fragment:am,logdepthbuf_pars_vertex:nm,logdepthbuf_vertex:sm,map_fragment:om,map_pars_fragment:lm,map_particle_fragment:hm,map_particle_pars_fragment:cm,metalnessmap_fragment:um,metalnessmap_pars_fragment:dm,morphinstance_vertex:pm,morphcolor_vertex:fm,morphnormal_vertex:mm,morphtarget_pars_vertex:gm,morphtarget_vertex:_m,normal_fragment_begin:vm,normal_fragment_maps:xm,normal_pars_fragment:ym,normal_pars_vertex:Sm,normal_vertex:Mm,normalmap_pars_fragment:Em,clearcoat_normal_fragment_begin:bm,clearcoat_normal_fragment_maps:Tm,clearcoat_pars_fragment:wm,iridescence_pars_fragment:Am,opaque_fragment:Rm,packing:Cm,premultiplied_alpha_fragment:Pm,project_vertex:Lm,dithering_fragment:Im,dithering_pars_fragment:Nm,roughnessmap_fragment:Um,roughnessmap_pars_fragment:Dm,shadowmap_pars_fragment:Om,shadowmap_pars_vertex:Fm,shadowmap_vertex:Bm,shadowmask_pars_fragment:km,skinbase_vertex:zm,skinning_pars_vertex:Vm,skinning_vertex:Hm,skinnormal_vertex:Gm,specularmap_fragment:Wm,specularmap_pars_fragment:jm,tonemapping_fragment:Xm,tonemapping_pars_fragment:qm,transmission_fragment:Ym,transmission_pars_fragment:Zm,uv_pars_fragment:$m,uv_pars_vertex:Jm,uv_vertex:Km,worldpos_vertex:Qm,background_vert:eg,background_frag:tg,backgroundCube_vert:rg,backgroundCube_frag:ig,cube_vert:ag,cube_frag:ng,depth_vert:sg,depth_frag:og,distance_vert:lg,distance_frag:hg,equirect_vert:cg,equirect_frag:ug,linedashed_vert:dg,linedashed_frag:pg,meshbasic_vert:fg,meshbasic_frag:mg,meshlambert_vert:gg,meshlambert_frag:_g,meshmatcap_vert:vg,meshmatcap_frag:xg,meshnormal_vert:yg,meshnormal_frag:Sg,meshphong_vert:Mg,meshphong_frag:Eg,meshphysical_vert:bg,meshphysical_frag:Tg,meshtoon_vert:wg,meshtoon_frag:Ag,points_vert:Rg,points_frag:Cg,shadow_vert:Pg,shadow_frag:Lg,sprite_vert:Ig,sprite_frag:Ng},Pe={common:{diffuse:{value:new ot(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Je},alphaMap:{value:null},alphaMapTransform:{value:new Je},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Je}},envmap:{envMap:{value:null},envMapRotation:{value:new Je},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Je}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Je}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Je},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Je},normalScale:{value:new Ze(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Je},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Je}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Je}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Je}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ot(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new O},probesMax:{value:new O},probesResolution:{value:new O}},points:{diffuse:{value:new ot(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Je},alphaTest:{value:0},uvTransform:{value:new Je}},sprite:{diffuse:{value:new ot(16777215)},opacity:{value:1},center:{value:new Ze(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Je},alphaMap:{value:null},alphaMapTransform:{value:new Je},alphaTest:{value:0}}},Fr={basic:{uniforms:$t([Pe.common,Pe.specularmap,Pe.envmap,Pe.aomap,Pe.lightmap,Pe.fog]),vertexShader:Qe.meshbasic_vert,fragmentShader:Qe.meshbasic_frag},lambert:{uniforms:$t([Pe.common,Pe.specularmap,Pe.envmap,Pe.aomap,Pe.lightmap,Pe.emissivemap,Pe.bumpmap,Pe.normalmap,Pe.displacementmap,Pe.fog,Pe.lights,{emissive:{value:new ot(0)},envMapIntensity:{value:1}}]),vertexShader:Qe.meshlambert_vert,fragmentShader:Qe.meshlambert_frag},phong:{uniforms:$t([Pe.common,Pe.specularmap,Pe.envmap,Pe.aomap,Pe.lightmap,Pe.emissivemap,Pe.bumpmap,Pe.normalmap,Pe.displacementmap,Pe.fog,Pe.lights,{emissive:{value:new ot(0)},specular:{value:new ot(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Qe.meshphong_vert,fragmentShader:Qe.meshphong_frag},standard:{uniforms:$t([Pe.common,Pe.envmap,Pe.aomap,Pe.lightmap,Pe.emissivemap,Pe.bumpmap,Pe.normalmap,Pe.displacementmap,Pe.roughnessmap,Pe.metalnessmap,Pe.fog,Pe.lights,{emissive:{value:new ot(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Qe.meshphysical_vert,fragmentShader:Qe.meshphysical_frag},toon:{uniforms:$t([Pe.common,Pe.aomap,Pe.lightmap,Pe.emissivemap,Pe.bumpmap,Pe.normalmap,Pe.displacementmap,Pe.gradientmap,Pe.fog,Pe.lights,{emissive:{value:new ot(0)}}]),vertexShader:Qe.meshtoon_vert,fragmentShader:Qe.meshtoon_frag},matcap:{uniforms:$t([Pe.common,Pe.bumpmap,Pe.normalmap,Pe.displacementmap,Pe.fog,{matcap:{value:null}}]),vertexShader:Qe.meshmatcap_vert,fragmentShader:Qe.meshmatcap_frag},points:{uniforms:$t([Pe.points,Pe.fog]),vertexShader:Qe.points_vert,fragmentShader:Qe.points_frag},dashed:{uniforms:$t([Pe.common,Pe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Qe.linedashed_vert,fragmentShader:Qe.linedashed_frag},depth:{uniforms:$t([Pe.common,Pe.displacementmap]),vertexShader:Qe.depth_vert,fragmentShader:Qe.depth_frag},normal:{uniforms:$t([Pe.common,Pe.bumpmap,Pe.normalmap,Pe.displacementmap,{opacity:{value:1}}]),vertexShader:Qe.meshnormal_vert,fragmentShader:Qe.meshnormal_frag},sprite:{uniforms:$t([Pe.sprite,Pe.fog]),vertexShader:Qe.sprite_vert,fragmentShader:Qe.sprite_frag},background:{uniforms:{uvTransform:{value:new Je},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Qe.background_vert,fragmentShader:Qe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Je}},vertexShader:Qe.backgroundCube_vert,fragmentShader:Qe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Qe.cube_vert,fragmentShader:Qe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Qe.equirect_vert,fragmentShader:Qe.equirect_frag},distance:{uniforms:$t([Pe.common,Pe.displacementmap,{referencePosition:{value:new O},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Qe.distance_vert,fragmentShader:Qe.distance_frag},shadow:{uniforms:$t([Pe.lights,Pe.fog,{color:{value:new ot(0)},opacity:{value:1}}]),vertexShader:Qe.shadow_vert,fragmentShader:Qe.shadow_frag}};Fr.physical={uniforms:$t([Fr.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Je},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Je},clearcoatNormalScale:{value:new Ze(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Je},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Je},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Je},sheen:{value:0},sheenColor:{value:new ot(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Je},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Je},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Je},transmissionSamplerSize:{value:new Ze},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Je},attenuationDistance:{value:0},attenuationColor:{value:new ot(0)},specularColor:{value:new ot(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Je},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Je},anisotropyVector:{value:new Ze},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Je}}]),vertexShader:Qe.meshphysical_vert,fragmentShader:Qe.meshphysical_frag};var ds={r:0,b:0,g:0},Ug=new We,Ec=new Je;Ec.set(-1,0,0,0,1,0,0,0,1);function Dg(e,t,r,i,a,n){let s=new ot(0),o=a===!0?0:1,l,h,u=null,d=0,c=null;function f(y){let I=y.isScene===!0?y.background:null;if(I&&I.isTexture){let E=y.backgroundBlurriness>0;I=t.get(I,E)}return I}function x(y){let I=!1,E=f(y);E===null?g(s,o):E&&E.isColor&&(g(E,1),I=!0);let b=e.xr.getEnvironmentBlendMode();b==="additive"?r.buffers.color.setClear(0,0,0,1,n):b==="alpha-blend"&&r.buffers.color.setClear(0,0,0,0,n),(e.autoClear||I)&&(r.buffers.depth.setTest(!0),r.buffers.depth.setMask(!0),r.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function v(y,I){let E=f(I);E&&(E.isCubeTexture||E.mapping===An)?(h===void 0&&(h=new Zt(new ul(1,1,1),new cr({name:"BackgroundCubeMaterial",uniforms:aa(Fr.backgroundCube.uniforms),vertexShader:Fr.backgroundCube.vertexShader,fragmentShader:Fr.backgroundCube.fragmentShader,side:Qt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(b,w,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),h.material.uniforms.envMap.value=E,h.material.uniforms.backgroundBlurriness.value=I.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=I.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Ug.makeRotationFromEuler(I.backgroundRotation)).transpose(),E.isCubeTexture&&E.isRenderTargetTexture===!1&&h.material.uniforms.backgroundRotation.value.premultiply(Ec),h.material.toneMapped=nt.getTransfer(E.colorSpace)!==ct,(u!==E||d!==E.version||c!==e.toneMapping)&&(h.material.needsUpdate=!0,u=E,d=E.version,c=e.toneMapping),h.layers.enableAll(),y.unshift(h,h.geometry,h.material,0,0,null)):E&&E.isTexture&&(l===void 0&&(l=new Zt(new lc(2,2),new cr({name:"BackgroundMaterial",uniforms:aa(Fr.background.uniforms),vertexShader:Fr.background.vertexShader,fragmentShader:Fr.background.fragmentShader,side:Si,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=E,l.material.uniforms.backgroundIntensity.value=I.backgroundIntensity,l.material.toneMapped=nt.getTransfer(E.colorSpace)!==ct,E.matrixAutoUpdate===!0&&E.updateMatrix(),l.material.uniforms.uvTransform.value.copy(E.matrix),(u!==E||d!==E.version||c!==e.toneMapping)&&(l.material.needsUpdate=!0,u=E,d=E.version,c=e.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function g(y,I){y.getRGB(ds,cc(e)),r.buffers.color.setClear(ds.r,ds.g,ds.b,I,n)}function p(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return s},setClearColor:function(y,I=1){s.set(y),o=I,g(s,o)},getClearAlpha:function(){return o},setClearAlpha:function(y){o=y,g(s,o)},render:x,addToRenderList:v,dispose:p}}function Og(e,t){let r=e.getParameter(e.MAX_VERTEX_ATTRIBS),i={},a=c(null),n=a,s=!1;function o(N,B,$,C,k){let ae=!1,z=d(N,C,$,B);n!==z&&(n=z,h(n.object)),ae=f(N,C,$,k),ae&&x(N,C,$,k),k!==null&&t.update(k,e.ELEMENT_ARRAY_BUFFER),(ae||s)&&(s=!1,E(N,B,$,C),k!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(k).buffer))}function l(){return e.createVertexArray()}function h(N){return e.bindVertexArray(N)}function u(N){return e.deleteVertexArray(N)}function d(N,B,$,C){let k=C.wireframe===!0,ae=i[B.id];ae===void 0&&(ae={},i[B.id]=ae);let z=N.isInstancedMesh===!0?N.id:0,ge=ae[z];ge===void 0&&(ge={},ae[z]=ge);let Z=ge[$.id];Z===void 0&&(Z={},ge[$.id]=Z);let ee=Z[k];return ee===void 0&&(ee=c(l()),Z[k]=ee),ee}function c(N){let B=[],$=[],C=[];for(let k=0;k<r;k++)B[k]=0,$[k]=0,C[k]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:B,enabledAttributes:$,attributeDivisors:C,object:N,attributes:{},index:null}}function f(N,B,$,C){let k=n.attributes,ae=B.attributes,z=0,ge=$.getAttributes();for(let Z in ge)if(ge[Z].location>=0){let ee=k[Z],ce=ae[Z];if(ce===void 0&&(Z==="instanceMatrix"&&N.instanceMatrix&&(ce=N.instanceMatrix),Z==="instanceColor"&&N.instanceColor&&(ce=N.instanceColor)),ee===void 0||ee.attribute!==ce||ce&&ee.data!==ce.data)return!0;z++}return n.attributesNum!==z||n.index!==C}function x(N,B,$,C){let k={},ae=B.attributes,z=0,ge=$.getAttributes();for(let Z in ge)if(ge[Z].location>=0){let ee=ae[Z];ee===void 0&&(Z==="instanceMatrix"&&N.instanceMatrix&&(ee=N.instanceMatrix),Z==="instanceColor"&&N.instanceColor&&(ee=N.instanceColor));let ce={};ce.attribute=ee,ee&&ee.data&&(ce.data=ee.data),k[Z]=ce,z++}n.attributes=k,n.attributesNum=z,n.index=C}function v(){let N=n.newAttributes;for(let B=0,$=N.length;B<$;B++)N[B]=0}function g(N){p(N,0)}function p(N,B){let $=n.newAttributes,C=n.enabledAttributes,k=n.attributeDivisors;$[N]=1,C[N]===0&&(e.enableVertexAttribArray(N),C[N]=1),k[N]!==B&&(e.vertexAttribDivisor(N,B),k[N]=B)}function y(){let N=n.newAttributes,B=n.enabledAttributes;for(let $=0,C=B.length;$<C;$++)B[$]!==N[$]&&(e.disableVertexAttribArray($),B[$]=0)}function I(N,B,$,C,k,ae,z){z===!0?e.vertexAttribIPointer(N,B,$,k,ae):e.vertexAttribPointer(N,B,$,C,k,ae)}function E(N,B,$,C){v();let k=C.attributes,ae=$.getAttributes(),z=B.defaultAttributeValues;for(let ge in ae){let Z=ae[ge];if(Z.location>=0){let ee=k[ge];if(ee===void 0&&(ge==="instanceMatrix"&&N.instanceMatrix&&(ee=N.instanceMatrix),ge==="instanceColor"&&N.instanceColor&&(ee=N.instanceColor)),ee!==void 0){let ce=ee.normalized,He=ee.itemSize,Te=t.get(ee);if(Te===void 0)continue;let $e=Te.buffer,ke=Te.type,Q=Te.bytesPerElement,pe=ke===e.INT||ke===e.UNSIGNED_INT||ee.gpuType===$s;if(ee.isInterleavedBufferAttribute){let Se=ee.data,Ue=Se.stride,Ve=ee.offset;if(Se.isInstancedInterleavedBuffer){for(let Ae=0;Ae<Z.locationSize;Ae++)p(Z.location+Ae,Se.meshPerAttribute);N.isInstancedMesh!==!0&&C._maxInstanceCount===void 0&&(C._maxInstanceCount=Se.meshPerAttribute*Se.count)}else for(let Ae=0;Ae<Z.locationSize;Ae++)g(Z.location+Ae);e.bindBuffer(e.ARRAY_BUFFER,$e);for(let Ae=0;Ae<Z.locationSize;Ae++)I(Z.location+Ae,He/Z.locationSize,ke,ce,Ue*Q,(Ve+He/Z.locationSize*Ae)*Q,pe)}else{if(ee.isInstancedBufferAttribute){for(let Se=0;Se<Z.locationSize;Se++)p(Z.location+Se,ee.meshPerAttribute);N.isInstancedMesh!==!0&&C._maxInstanceCount===void 0&&(C._maxInstanceCount=ee.meshPerAttribute*ee.count)}else for(let Se=0;Se<Z.locationSize;Se++)g(Z.location+Se);e.bindBuffer(e.ARRAY_BUFFER,$e);for(let Se=0;Se<Z.locationSize;Se++)I(Z.location+Se,He/Z.locationSize,ke,ce,He*Q,He/Z.locationSize*Se*Q,pe)}}else if(z!==void 0){let ce=z[ge];if(ce!==void 0)switch(ce.length){case 2:e.vertexAttrib2fv(Z.location,ce);break;case 3:e.vertexAttrib3fv(Z.location,ce);break;case 4:e.vertexAttrib4fv(Z.location,ce);break;default:e.vertexAttrib1fv(Z.location,ce)}}}}y()}function b(){T();for(let N in i){let B=i[N];for(let $ in B){let C=B[$];for(let k in C){let ae=C[k];for(let z in ae)u(ae[z].object),delete ae[z];delete C[k]}}delete i[N]}}function w(N){if(i[N.id]===void 0)return;let B=i[N.id];for(let $ in B){let C=B[$];for(let k in C){let ae=C[k];for(let z in ae)u(ae[z].object),delete ae[z];delete C[k]}}delete i[N.id]}function R(N){for(let B in i){let $=i[B];for(let C in $){let k=$[C];if(k[N.id]===void 0)continue;let ae=k[N.id];for(let z in ae)u(ae[z].object),delete ae[z];delete k[N.id]}}}function S(N){for(let B in i){let $=i[B],C=N.isInstancedMesh===!0?N.id:0,k=$[C];if(k!==void 0){for(let ae in k){let z=k[ae];for(let ge in z)u(z[ge].object),delete z[ge];delete k[ae]}delete $[C],Object.keys($).length===0&&delete i[B]}}}function T(){H(),s=!0,n!==a&&(n=a,h(n.object))}function H(){a.geometry=null,a.program=null,a.wireframe=!1}return{setup:o,reset:T,resetDefaultState:H,dispose:b,releaseStatesOfGeometry:w,releaseStatesOfObject:S,releaseStatesOfProgram:R,initAttributes:v,enableAttribute:g,disableUnusedAttributes:y}}function Fg(e,t,r){let i;function a(l){i=l}function n(l,h){e.drawArrays(i,l,h),r.update(h,i,1)}function s(l,h,u){u!==0&&(e.drawArraysInstanced(i,l,h,u),r.update(h,i,u))}function o(l,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,h,0,u);let d=0;for(let c=0;c<u;c++)d+=h[c];r.update(d,i,1)}this.setMode=a,this.render=n,this.renderInstances=s,this.renderMultiDraw=o}function Bg(e,t,r,i){let a;function n(){if(a!==void 0)return a;if(t.has("EXT_texture_filter_anisotropic")===!0){let R=t.get("EXT_texture_filter_anisotropic");a=e.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else a=0;return a}function s(R){return!(R!==or&&i.convert(R)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(R){let S=R===Nr&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(R!==dr&&R!==pr&&!S&&i.convert(R)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function l(R){if(R==="highp"){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return"highp";R="mediump"}return R==="mediump"&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let h=r.precision!==void 0?r.precision:"highp",u=l(h);u!==h&&(je("WebGLRenderer:",h,"not supported, using",u,"instead."),h=u);let d=r.logarithmicDepthBuffer===!0,c=r.reversedDepthBuffer===!0&&t.has("EXT_clip_control");r.reversedDepthBuffer===!0&&c===!1&&je("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");let f=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),x=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),p=e.getParameter(e.MAX_VERTEX_ATTRIBS),y=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),I=e.getParameter(e.MAX_VARYING_VECTORS),E=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),b=e.getParameter(e.MAX_SAMPLES),w=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:n,getMaxPrecision:l,textureFormatReadable:s,textureTypeReadable:o,precision:h,logarithmicDepthBuffer:d,reversedDepthBuffer:c,maxTextures:f,maxVertexTextures:x,maxTextureSize:v,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:y,maxVaryings:I,maxFragmentUniforms:E,maxSamples:b,samples:w}}function kg(e){let t=this,r=null,i=0,a=!1,n=!1,s=new Jr,o=new Je,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,c){let f=d.length!==0||c||i!==0||a;return a=c,i=d.length,f},this.beginShadows=function(){n=!0,u(null)},this.endShadows=function(){n=!1},this.setGlobalState=function(d,c){r=u(d,c,0)},this.setState=function(d,c,f){let x=d.clippingPlanes,v=d.clipIntersection,g=d.clipShadows,p=e.get(d);if(!a||x===null||x.length===0||n&&!g)n?u(null):h();else{let y=n?0:i,I=y*4,E=p.clippingState||null;l.value=E,E=u(x,c,I,f);for(let b=0;b!==I;++b)E[b]=r[b];p.clippingState=E,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=y}};function h(){l.value!==r&&(l.value=r,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function u(d,c,f,x){let v=d!==null?d.length:0,g=null;if(v!==0){if(g=l.value,x!==!0||g===null){let p=f+v*4,y=c.matrixWorldInverse;o.getNormalMatrix(y),(g===null||g.length<p)&&(g=new Float32Array(p));for(let I=0,E=f;I!==v;++I,E+=4)s.copy(d[I]).applyMatrix4(y,o),s.normal.toArray(g,E),g[E+3]=s.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,g}}var la=4,zg=6,Vg=20,Hg=256,rn=new pl,bc=new ot,vl=null,xl=0,yl=0,Sl=!1,Gg=new O,Pi=new O,Tc=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,r=.1,i=100,a={}){let{size:n=256,position:s=Gg}=a;vl=this._renderer.getRenderTarget(),xl=this._renderer.getActiveCubeFace(),yl=this._renderer.getActiveMipmapLevel(),Sl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(n);let o=this._allocateTargets();return o.depthBuffer=!0,this._sceneToCubeUV(e,r,i,o,s),t>0&&this._blur(o,0,0,t),this._applyPMREM(o),this._cleanup(o),o}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Rc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ac(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(vl,xl,yl),this._renderer.xr.enabled=Sl,e.scissorTest=!1,ha(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Mi||e.mapping===zi?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),vl=this._renderer.getRenderTarget(),xl=this._renderer.getActiveCubeFace(),yl=this._renderer.getActiveMipmapLevel(),Sl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let r=t||this._allocateTargets();return this._textureToCubeUV(e,r),this._applyPMREM(r),this._cleanup(r),r}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,r={magFilter:Ht,minFilter:Ht,generateMipmaps:!1,type:Nr,format:or,colorSpace:Vi,depthBuffer:!1},i=wc(e,t,r);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=wc(e,t,r);let{_lodMax:a}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=Wg(a)),this._blurMaterial=Xg(a,e,t),this._ggxMaterial=jg(a,e,t)}return i}_compileMaterial(e){let t=new Zt(new rr,e);this._renderer.compile(t,rn)}_sceneToCubeUV(e,t,r,i,a){let n=new _r(90,1,t,r),s=[1,-1,1,1,1,1],o=[1,1,1,-1,-1,-1],l=this._renderer,h=l.autoClear,u=l.toneMapping;l.getClearColor(bc),l.toneMapping=Lr,l.autoClear=!1,l.state.buffers.depth.getReversed()&&(l.setRenderTarget(i),l.clearDepth(),l.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new Zt(new ul,new Xh({name:"PMREM.Background",side:Qt,depthWrite:!1,depthTest:!1})));let d=this._backgroundBox,c=d.material,f=!1,x=e.background;x?x.isColor&&(c.color.copy(x),e.background=null,f=!0):(c.color.copy(bc),f=!0);for(let v=0;v<6;v++){let g=v%3;g===0?(n.up.set(0,s[v],0),n.position.set(a.x,a.y,a.z),n.lookAt(a.x+o[v],a.y,a.z)):g===1?(n.up.set(0,0,s[v]),n.position.set(a.x,a.y,a.z),n.lookAt(a.x,a.y+o[v],a.z)):(n.up.set(0,s[v],0),n.position.set(a.x,a.y,a.z),n.lookAt(a.x,a.y,a.z+o[v]));let p=this._cubeSize;ha(i,g*p,v>2?p:0,p,p),l.setRenderTarget(i),f&&l.render(d,n),l.render(e,n)}l.toneMapping=u,l.autoClear=h,e.background=x}_textureToCubeUV(e,t){let r=this._renderer,i=e.mapping===Mi||e.mapping===zi;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=Rc()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Ac());let a=i?this._cubemapMaterial:this._equirectMaterial,n=this._lodMeshes[0];n.material=a;let s=a.uniforms;s.envMap.value=e;let o=this._cubeSize;ha(t,0,0,3*o,2*o),r.setRenderTarget(t),r.render(n,rn)}_applyPMREM(e){let t=this._renderer,r=t.autoClear;t.autoClear=!1;let i=this._lodMeshes.length;for(let a=1;a<i;a++)this._applyGGXFilter(e,a-1,a);t.autoClear=r}_applyGGXFilter(e,t,r){let i=this._renderer,a=this._pingPongRenderTarget,n=this._ggxMaterial,s=this._lodMeshes[r];s.material=n;let o=n.uniforms,l=r/(this._lodMeshes.length-1),h=t/(this._lodMeshes.length-1),u=Math.sqrt(l*l-h*h),d=l*1.25,c=u*d,{_lodMax:f}=this,x=this._sizeLods[r],v=3*x*(r>f-la?r-f+la:0),g=4*(this._cubeSize-x);o.envMap.value=e.texture,o.roughness.value=c,o.mipInt.value=f-t,ha(a,v,g,3*x,2*x),i.setRenderTarget(a),i.render(s,rn),o.envMap.value=a.texture,o.roughness.value=0,o.mipInt.value=f-r,ha(e,v,g,3*x,2*x),i.setRenderTarget(e),i.render(s,rn)}_blur(e,t,r,i){let a=this._pingPongRenderTarget,n=Math.min(i,Math.PI)/Math.SQRT2;this._blurPass(e,a,t,r,n),this._blurPass(a,e,r,r,n)}_blurPass(e,t,r,i,a){let n=this._renderer,s=this._blurMaterial,o=this._lodMeshes[i];o.material=s;let l=s.uniforms;l.envMap.value=e.texture,l.sigma.value=a,l.mipInt.value=this._lodMax-r;let h=this._sizeLods[i],u=3*h*(i>this._lodMax-la?i-this._lodMax+la:0),d=4*(this._cubeSize-h);ha(t,u,d,3*h,2*h),n.setRenderTarget(t),n.render(o,rn)}};function Wg(e){let t=[],r=[],i=e,a=e-la+1+zg;for(let n=0;n<a;n++){let s=Math.pow(2,i);t.push(s);let o=1/(s-2),l=-o,h=1+o,u=[l,l,h,l,h,h,l,l,h,h,l,h],d=6,c=6,f=3,x=new Float32Array(f*c*d),v=new Float32Array(f*c*d);for(let p=0;p<d;p++){let y=p%3*2/3-1,I=p>2?0:-1,E=[y,I,0,y+2/3,I,0,y+2/3,I+1,0,y,I,0,y+2/3,I+1,0,y,I+1,0];x.set(E,f*c*p);for(let b=0;b<c;b++){let w=u[b*2]*2-1,R=u[b*2+1]*2-1;p===0?Pi.set(1,R,w):p===1?Pi.set(-w,1,-R):p===2?Pi.set(-w,R,1):p===3?Pi.set(-1,R,-w):p===4?Pi.set(-w,-1,R):Pi.set(w,R,-1),Pi.toArray(v,(p*c+b)*f)}}let g=new rr;g.setAttribute("position",new vt(x,f)),g.setAttribute("outputDirection",new vt(v,f)),r.push(new Zt(g,null)),i>la&&i--}return{lodMeshes:r,sizeLods:t}}function wc(e,t,r){let i=new mr(e,t,r);return i.texture.mapping=An,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function ha(e,t,r,i,a){e.viewport.set(t,r,i,a),e.scissor.set(t,r,i,a)}function jg(e,t,r){return new cr({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:Hg,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/r,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:ps(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:Gr,depthTest:!1,depthWrite:!1})}function Xg(e,t,r){return new cr({name:"SphericalGaussianBlur",defines:{SAMPLES:Vg,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/r,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:ps(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float sigma;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359
			#define GOLDEN_ANGLE 2.39996322973

			void main() {

				if ( sigma == 0.0 ) {

					gl_FragColor = vec4( bilinearCubeUV( envMap, vOutputDirection, mipInt ), 1.0 );
					return;

				}

				vec3 outputDirection = normalize( vOutputDirection );

				vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, outputDirection ) );
				vec3 bitangent = cross( outputDirection, tangent );

				// Truncate the kernel at three standard deviations or at the antipode.
				float thetaMax = min( 3.0 * sigma, PI );
				float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

				vec3 accumColor = vec3( 0.0 );
				float accumWeight = 0.0;

				for ( int i = 0; i < SAMPLES; i ++ ) {

					// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
					float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
					float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
					float phi = float( i ) * GOLDEN_ANGLE;

					vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
					vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

					// Correct the planar sample density to solid angle.
					float weight = sin( theta ) / theta;

					accumColor += weight * bilinearCubeUV( envMap, sampleDirection, mipInt );
					accumWeight += weight;

				}

				gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

			}
		`,blending:Gr,depthTest:!1,depthWrite:!1})}function Ac(){return new cr({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:ps(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Gr,depthTest:!1,depthWrite:!1})}function Rc(){return new cr({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:ps(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Gr,depthTest:!1,depthWrite:!1})}function ps(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}var Cc=class extends mr{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let r={width:e,height:e,depth:1},i=[r,r,r,r,r,r];this.texture=new sc(i),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let r={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new ul(5,5,5),a=new cr({name:"CubemapFromEquirect",uniforms:aa(r.uniforms),vertexShader:r.vertexShader,fragmentShader:r.fragmentShader,side:Qt,blending:Gr});a.uniforms.tEquirect.value=t;let n=new Zt(i,a),s=t.minFilter;return t.minFilter===Ei&&(t.minFilter=Ht),new kp(1,10,this).update(e,n),t.minFilter=s,n.geometry.dispose(),n.material.dispose(),this}clear(e,t=!0,r=!0,i=!0){let a=e.getRenderTarget();for(let n=0;n<6;n++)e.setRenderTarget(this,n),e.clear(t,r,i);e.setRenderTarget(a)}};function qg(e){let t=new WeakMap,r=new WeakMap,i=null;function a(c,f=!1){return c==null?null:f?s(c):n(c)}function n(c){if(c&&c.isTexture){let f=c.mapping;if(f===js||f===Xs)if(t.has(c)){let x=t.get(c).texture;return o(x,c.mapping)}else{let x=c.image;if(x&&x.height>0){let v=new Cc(x.height);return v.fromEquirectangularTexture(e,c),t.set(c,v),c.addEventListener("dispose",h),o(v.texture,c.mapping)}else return null}}return c}function s(c){if(c&&c.isTexture){let f=c.mapping,x=f===js||f===Xs,v=f===Mi||f===zi;if(x||v){let g=r.get(c),p=g!==void 0?g.texture.pmremVersion:0;if(c.isRenderTargetTexture&&c.pmremVersion!==p)return i===null&&(i=new Tc(e)),g=x?i.fromEquirectangular(c,g):i.fromCubemap(c,g),g.texture.pmremVersion=c.pmremVersion,r.set(c,g),g.texture;if(g!==void 0)return g.texture;{let y=c.image;return x&&y&&y.height>0||v&&y&&l(y)?(i===null&&(i=new Tc(e)),g=x?i.fromEquirectangular(c):i.fromCubemap(c),g.texture.pmremVersion=c.pmremVersion,r.set(c,g),c.addEventListener("dispose",u),g.texture):null}}}return c}function o(c,f){return f===js?c.mapping=Mi:f===Xs&&(c.mapping=zi),c}function l(c){let f=0,x=6;for(let v=0;v<x;v++)c[v]!==void 0&&f++;return f===x}function h(c){let f=c.target;f.removeEventListener("dispose",h);let x=t.get(f);x!==void 0&&(t.delete(f),x.dispose())}function u(c){let f=c.target;f.removeEventListener("dispose",u);let x=r.get(f);x!==void 0&&(r.delete(f),x.dispose())}function d(){t=new WeakMap,r=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:a,dispose:d}}function Yg(e){let t={};function r(i){if(t[i]!==void 0)return t[i];let a=e.getExtension(i);return t[i]=a,a}return{has:function(i){return r(i)!==null},init:function(){r("EXT_color_buffer_float"),r("WEBGL_clip_cull_distance"),r("OES_texture_float_linear"),r("EXT_color_buffer_half_float"),r("WEBGL_multisampled_render_to_texture"),r("WEBGL_render_shared_exponent")},get:function(i){let a=r(i);return a===null&&Gi("WebGLRenderer: "+i+" extension not supported."),a}}}function Zg(e,t,r,i){let a={},n=new WeakMap;function s(d){let c=d.target;c.index!==null&&t.remove(c.index);for(let x in c.attributes)t.remove(c.attributes[x]);c.removeEventListener("dispose",s),delete a[c.id];let f=n.get(c);f&&(t.remove(f),n.delete(c)),i.releaseStatesOfGeometry(c),c.isInstancedBufferGeometry===!0&&delete c._maxInstanceCount,r.memory.geometries--}function o(d,c){return a[c.id]===!0||(c.addEventListener("dispose",s),a[c.id]=!0,r.memory.geometries++),c}function l(d){let c=d.attributes;for(let f in c)t.update(c[f],e.ARRAY_BUFFER)}function h(d){let c=[],f=d.index,x=d.attributes.position,v=0;if(x===void 0)return;if(f!==null){let y=f.array;v=f.version;for(let I=0,E=y.length;I<E;I+=3){let b=y[I+0],w=y[I+1],R=y[I+2];c.push(b,w,w,R,R,b)}}else{let y=x.array;v=x.version;for(let I=0,E=y.length/3-1;I<E;I+=3){let b=I+0,w=I+1,R=I+2;c.push(b,w,w,R,R,b)}}let g=new(x.count>=65535?jh:Wh)(c,1);g.version=v;let p=n.get(d);p&&t.remove(p),n.set(d,g)}function u(d){let c=n.get(d);if(c){let f=d.index;f!==null&&c.version<f.version&&h(d)}else h(d);return n.get(d)}return{get:o,update:l,getWireframeAttribute:u}}function $g(e,t,r){let i;function a(d){i=d}let n,s;function o(d){n=d.type,s=d.bytesPerElement}function l(d,c){e.drawElements(i,c,n,d*s),r.update(c,i,1)}function h(d,c,f){f!==0&&(e.drawElementsInstanced(i,c,n,d*s,f),r.update(c,i,f))}function u(d,c,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,c,0,n,d,0,f);let x=0;for(let v=0;v<f;v++)x+=c[v];r.update(x,i,1)}this.setMode=a,this.setIndex=o,this.render=l,this.renderInstances=h,this.renderMultiDraw=u}function Jg(e){let t={geometries:0,textures:0},r={frame:0,calls:0,triangles:0,points:0,lines:0};function i(n,s,o){switch(r.calls++,s){case e.TRIANGLES:r.triangles+=o*(n/3);break;case e.LINES:r.lines+=o*(n/2);break;case e.LINE_STRIP:r.lines+=o*(n-1);break;case e.LINE_LOOP:r.lines+=o*n;break;case e.POINTS:r.points+=o*n;break;default:Ye("WebGLInfo: Unknown draw mode:",s);break}}function a(){r.calls=0,r.triangles=0,r.points=0,r.lines=0}return{memory:t,render:r,programs:null,autoReset:!0,reset:a,update:i}}function Kg(e,t,r){let i=new WeakMap,a=new bt;function n(s,o,l){let h=s.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=u!==void 0?u.length:0,c=i.get(o);if(c===void 0||c.count!==d){let f=function(){S.dispose(),i.delete(o),o.removeEventListener("dispose",f)};c!==void 0&&c.texture.dispose();let x=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,g=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],y=o.morphAttributes.normal||[],I=o.morphAttributes.color||[],E=0;x===!0&&(E=1),v===!0&&(E=2),g===!0&&(E=3);let b=o.attributes.position.count*E,w=1;b>t.maxTextureSize&&(w=Math.ceil(b/t.maxTextureSize),b=t.maxTextureSize);let R=new Float32Array(b*w*4*d),S=new Nh(R,b,w,d);S.type=pr,S.needsUpdate=!0;let T=E*4;for(let H=0;H<d;H++){let N=p[H],B=y[H],$=I[H],C=b*w*4*H;for(let k=0;k<N.count;k++){let ae=k*T;x===!0&&(a.fromBufferAttribute(N,k),R[C+ae+0]=a.x,R[C+ae+1]=a.y,R[C+ae+2]=a.z,R[C+ae+3]=0),v===!0&&(a.fromBufferAttribute(B,k),R[C+ae+4]=a.x,R[C+ae+5]=a.y,R[C+ae+6]=a.z,R[C+ae+7]=0),g===!0&&(a.fromBufferAttribute($,k),R[C+ae+8]=a.x,R[C+ae+9]=a.y,R[C+ae+10]=a.z,R[C+ae+11]=$.itemSize===4?a.w:1)}}c={count:d,texture:S,size:new Ze(b,w)},i.set(o,c),o.addEventListener("dispose",f)}if(s.isInstancedMesh===!0&&s.morphTexture!==null)l.getUniforms().setValue(e,"morphTexture",s.morphTexture,r);else{let f=0;for(let v=0;v<h.length;v++)f+=h[v];let x=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(e,"morphTargetBaseInfluence",x),l.getUniforms().setValue(e,"morphTargetInfluences",h)}l.getUniforms().setValue(e,"morphTargetsTexture",c.texture,r),l.getUniforms().setValue(e,"morphTargetsTextureSize",c.size)}return{update:n}}function Qg(e,t,r,i,a){let n=new WeakMap;function s(h){let u=a.render.frame,d=h.geometry,c=t.get(h,d);if(n.get(c)!==u&&(t.update(c),n.set(c,u)),h.isInstancedMesh&&(h.hasEventListener("dispose",l)===!1&&h.addEventListener("dispose",l),n.get(h)!==u&&(r.update(h.instanceMatrix,e.ARRAY_BUFFER),h.instanceColor!==null&&r.update(h.instanceColor,e.ARRAY_BUFFER),n.set(h,u))),h.isSkinnedMesh){let f=h.skeleton;n.get(f)!==u&&(f.update(),n.set(f,u))}return c}function o(){n=new WeakMap}function l(h){let u=h.target;u.removeEventListener("dispose",l),i.releaseStatesOfObject(u),r.remove(u.instanceMatrix),u.instanceColor!==null&&r.remove(u.instanceColor)}return{update:s,dispose:o}}var e_={[nh]:"LINEAR_TONE_MAPPING",[sh]:"REINHARD_TONE_MAPPING",[oh]:"CINEON_TONE_MAPPING",[lh]:"ACES_FILMIC_TONE_MAPPING",[ch]:"AGX_TONE_MAPPING",[uh]:"NEUTRAL_TONE_MAPPING",[hh]:"CUSTOM_TONE_MAPPING"};function t_(e,t,r,i,a,n){let s=new mr(t,r,{type:e,depthBuffer:a,stencilBuffer:n,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,h=new rr;h.setAttribute("position",new tr([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new tr([0,2,0,0,2,0],2));let u=new Ep({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new Zt(h,u),c=new pl(-1,1,1,-1,0,1),f=null,x=null,v=!1,g,p=null,y=[],I=!1;this.setSize=function(E,b){s.setSize(E,b),o!==null&&o.setSize(E,b),l!==null&&l.setSize(E,b);for(let w=0;w<y.length;w++){let R=y[w];R.setSize&&R.setSize(E,b)}},this.setEffects=function(E){y=E,I=y.length>0&&y[0].isRenderPass===!0;let b=s.width,w=s.height;y.length>0&&o===null&&(o=new mr(b,w,{type:Nr,depthBuffer:!1,stencilBuffer:!1}),l=new mr(b,w,{type:Nr,depthBuffer:!1,stencilBuffer:!1}));for(let R=0;R<y.length;R++){let S=y[R];S.setSize&&S.setSize(b,w)}},this.begin=function(E,b){if(v||E.toneMapping===Lr&&y.length===0)return!1;if(p=b,b!==null){let w=b.width,R=b.height;(s.width!==w||s.height!==R)&&this.setSize(w,R)}return I===!1&&E.setRenderTarget(s),g=E.toneMapping,E.toneMapping=Lr,!0},this.hasRenderPass=function(){return I},this.end=function(E,b){E.toneMapping=g,v=!0;let w=s,R=o;for(let S=0;S<y.length;S++){let T=y[S];T.enabled!==!1&&(T.render(E,R,w,b),T.needsSwap!==!1&&(w=R,R=R===o?l:o))}if(f!==E.outputColorSpace||x!==E.toneMapping){f=E.outputColorSpace,x=E.toneMapping,u.defines={},nt.getTransfer(f)===ct&&(u.defines.SRGB_TRANSFER="");let S=e_[x];S&&(u.defines[S]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=w.texture,E.setRenderTarget(p),E.render(d,c),p=null,v=!1},this.isCompositing=function(){return v},this.dispose=function(){s.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}var Pc=new Mr,Ml=new Ka(1,1),Lc=new Nh,Ic=new Qd,Nc=new sc,Uc=[],Dc=[],Oc=new Float32Array(16),Fc=new Float32Array(9),Bc=new Float32Array(4);function ca(e,t,r){let i=e[0];if(i<=0||i>0)return e;let a=t*r,n=Uc[a];if(n===void 0&&(n=new Float32Array(a),Uc[a]=n),t!==0){i.toArray(n,0);for(let s=1,o=0;s!==t;++s)o+=r,e[s].toArray(n,o)}return n}function Nt(e,t){if(e.length!==t.length)return!1;for(let r=0,i=e.length;r<i;r++)if(e[r]!==t[r])return!1;return!0}function Ut(e,t){for(let r=0,i=t.length;r<i;r++)e[r]=t[r]}function fs(e,t){let r=Dc[t];r===void 0&&(r=new Int32Array(t),Dc[t]=r);for(let i=0;i!==t;++i)r[i]=e.allocateTextureUnit();return r}function r_(e,t){let r=this.cache;r[0]!==t&&(e.uniform1f(this.addr,t),r[0]=t)}function i_(e,t){let r=this.cache;if(t.x!==void 0)(r[0]!==t.x||r[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),r[0]=t.x,r[1]=t.y);else{if(Nt(r,t))return;e.uniform2fv(this.addr,t),Ut(r,t)}}function a_(e,t){let r=this.cache;if(t.x!==void 0)(r[0]!==t.x||r[1]!==t.y||r[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),r[0]=t.x,r[1]=t.y,r[2]=t.z);else if(t.r!==void 0)(r[0]!==t.r||r[1]!==t.g||r[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),r[0]=t.r,r[1]=t.g,r[2]=t.b);else{if(Nt(r,t))return;e.uniform3fv(this.addr,t),Ut(r,t)}}function n_(e,t){let r=this.cache;if(t.x!==void 0)(r[0]!==t.x||r[1]!==t.y||r[2]!==t.z||r[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),r[0]=t.x,r[1]=t.y,r[2]=t.z,r[3]=t.w);else{if(Nt(r,t))return;e.uniform4fv(this.addr,t),Ut(r,t)}}function s_(e,t){let r=this.cache,i=t.elements;if(i===void 0){if(Nt(r,t))return;e.uniformMatrix2fv(this.addr,!1,t),Ut(r,t)}else{if(Nt(r,i))return;Bc.set(i),e.uniformMatrix2fv(this.addr,!1,Bc),Ut(r,i)}}function o_(e,t){let r=this.cache,i=t.elements;if(i===void 0){if(Nt(r,t))return;e.uniformMatrix3fv(this.addr,!1,t),Ut(r,t)}else{if(Nt(r,i))return;Fc.set(i),e.uniformMatrix3fv(this.addr,!1,Fc),Ut(r,i)}}function l_(e,t){let r=this.cache,i=t.elements;if(i===void 0){if(Nt(r,t))return;e.uniformMatrix4fv(this.addr,!1,t),Ut(r,t)}else{if(Nt(r,i))return;Oc.set(i),e.uniformMatrix4fv(this.addr,!1,Oc),Ut(r,i)}}function h_(e,t){let r=this.cache;r[0]!==t&&(e.uniform1i(this.addr,t),r[0]=t)}function c_(e,t){let r=this.cache;if(t.x!==void 0)(r[0]!==t.x||r[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),r[0]=t.x,r[1]=t.y);else{if(Nt(r,t))return;e.uniform2iv(this.addr,t),Ut(r,t)}}function u_(e,t){let r=this.cache;if(t.x!==void 0)(r[0]!==t.x||r[1]!==t.y||r[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),r[0]=t.x,r[1]=t.y,r[2]=t.z);else{if(Nt(r,t))return;e.uniform3iv(this.addr,t),Ut(r,t)}}function d_(e,t){let r=this.cache;if(t.x!==void 0)(r[0]!==t.x||r[1]!==t.y||r[2]!==t.z||r[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),r[0]=t.x,r[1]=t.y,r[2]=t.z,r[3]=t.w);else{if(Nt(r,t))return;e.uniform4iv(this.addr,t),Ut(r,t)}}function p_(e,t){let r=this.cache;r[0]!==t&&(e.uniform1ui(this.addr,t),r[0]=t)}function f_(e,t){let r=this.cache;if(t.x!==void 0)(r[0]!==t.x||r[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),r[0]=t.x,r[1]=t.y);else{if(Nt(r,t))return;e.uniform2uiv(this.addr,t),Ut(r,t)}}function m_(e,t){let r=this.cache;if(t.x!==void 0)(r[0]!==t.x||r[1]!==t.y||r[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),r[0]=t.x,r[1]=t.y,r[2]=t.z);else{if(Nt(r,t))return;e.uniform3uiv(this.addr,t),Ut(r,t)}}function g_(e,t){let r=this.cache;if(t.x!==void 0)(r[0]!==t.x||r[1]!==t.y||r[2]!==t.z||r[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),r[0]=t.x,r[1]=t.y,r[2]=t.z,r[3]=t.w);else{if(Nt(r,t))return;e.uniform4uiv(this.addr,t),Ut(r,t)}}function __(e,t,r){let i=this.cache,a=r.allocateTextureUnit();i[0]!==a&&(e.uniform1i(this.addr,a),i[0]=a);let n;this.type===e.SAMPLER_2D_SHADOW?(Ml.compareFunction=r.isReversedDepthBuffer()?Fo:Oo,n=Ml):n=Pc,r.setTexture2D(t||n,a)}function v_(e,t,r){let i=this.cache,a=r.allocateTextureUnit();i[0]!==a&&(e.uniform1i(this.addr,a),i[0]=a),r.setTexture3D(t||Ic,a)}function x_(e,t,r){let i=this.cache,a=r.allocateTextureUnit();i[0]!==a&&(e.uniform1i(this.addr,a),i[0]=a),r.setTextureCube(t||Nc,a)}function y_(e,t,r){let i=this.cache,a=r.allocateTextureUnit();i[0]!==a&&(e.uniform1i(this.addr,a),i[0]=a),r.setTexture2DArray(t||Lc,a)}function S_(e){switch(e){case 5126:return r_;case 35664:return i_;case 35665:return a_;case 35666:return n_;case 35674:return s_;case 35675:return o_;case 35676:return l_;case 5124:case 35670:return h_;case 35667:case 35671:return c_;case 35668:case 35672:return u_;case 35669:case 35673:return d_;case 5125:return p_;case 36294:return f_;case 36295:return m_;case 36296:return g_;case 35678:case 36198:case 36298:case 36306:case 35682:return __;case 35679:case 36299:case 36307:return v_;case 35680:case 36300:case 36308:case 36293:return x_;case 36289:case 36303:case 36311:case 36292:return y_}}function M_(e,t){e.uniform1fv(this.addr,t)}function E_(e,t){let r=ca(t,this.size,2);e.uniform2fv(this.addr,r)}function b_(e,t){let r=ca(t,this.size,3);e.uniform3fv(this.addr,r)}function T_(e,t){let r=ca(t,this.size,4);e.uniform4fv(this.addr,r)}function w_(e,t){let r=ca(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,r)}function A_(e,t){let r=ca(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,r)}function R_(e,t){let r=ca(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,r)}function C_(e,t){e.uniform1iv(this.addr,t)}function P_(e,t){e.uniform2iv(this.addr,t)}function L_(e,t){e.uniform3iv(this.addr,t)}function I_(e,t){e.uniform4iv(this.addr,t)}function N_(e,t){e.uniform1uiv(this.addr,t)}function U_(e,t){e.uniform2uiv(this.addr,t)}function D_(e,t){e.uniform3uiv(this.addr,t)}function O_(e,t){e.uniform4uiv(this.addr,t)}function F_(e,t,r){let i=this.cache,a=t.length,n=fs(r,a);Nt(i,n)||(e.uniform1iv(this.addr,n),Ut(i,n));let s;this.type===e.SAMPLER_2D_SHADOW?s=Ml:s=Pc;for(let o=0;o!==a;++o)r.setTexture2D(t[o]||s,n[o])}function B_(e,t,r){let i=this.cache,a=t.length,n=fs(r,a);Nt(i,n)||(e.uniform1iv(this.addr,n),Ut(i,n));for(let s=0;s!==a;++s)r.setTexture3D(t[s]||Ic,n[s])}function k_(e,t,r){let i=this.cache,a=t.length,n=fs(r,a);Nt(i,n)||(e.uniform1iv(this.addr,n),Ut(i,n));for(let s=0;s!==a;++s)r.setTextureCube(t[s]||Nc,n[s])}function z_(e,t,r){let i=this.cache,a=t.length,n=fs(r,a);Nt(i,n)||(e.uniform1iv(this.addr,n),Ut(i,n));for(let s=0;s!==a;++s)r.setTexture2DArray(t[s]||Lc,n[s])}function V_(e){switch(e){case 5126:return M_;case 35664:return E_;case 35665:return b_;case 35666:return T_;case 35674:return w_;case 35675:return A_;case 35676:return R_;case 5124:case 35670:return C_;case 35667:case 35671:return P_;case 35668:case 35672:return L_;case 35669:case 35673:return I_;case 5125:return N_;case 36294:return U_;case 36295:return D_;case 36296:return O_;case 35678:case 36198:case 36298:case 36306:case 35682:return F_;case 35679:case 36299:case 36307:return B_;case 35680:case 36300:case 36308:case 36293:return k_;case 36289:case 36303:case 36311:case 36292:return z_}}var H_=class{constructor(e,t,r){this.id=e,this.addr=r,this.cache=[],this.type=t.type,this.setValue=S_(t.type)}},G_=class{constructor(e,t,r){this.id=e,this.addr=r,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=V_(t.type)}},W_=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,r){let i=this.seq;for(let a=0,n=i.length;a!==n;++a){let s=i[a];s.setValue(e,t[s.id],r)}}},El=/(\w+)(\])?(\[|\.)?/g;function kc(e,t){e.seq.push(t),e.map[t.id]=t}function j_(e,t,r){let i=e.name,a=i.length;for(El.lastIndex=0;;){let n=El.exec(i),s=El.lastIndex,o=n[1],l=n[2]==="]",h=n[3];if(l&&(o=o|0),h===void 0||h==="["&&s+2===a){kc(r,h===void 0?new H_(o,e,t):new G_(o,e,t));break}else{let u=r.map[o];u===void 0&&(u=new W_(o),kc(r,u)),r=u}}}var ms=class{constructor(e,t){this.seq=[],this.map={};let r=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let n=0;n<r;++n){let s=e.getActiveUniform(t,n),o=e.getUniformLocation(t,s.name);j_(s,o,this)}let i=[],a=[];for(let n of this.seq)n.type===e.SAMPLER_2D_SHADOW||n.type===e.SAMPLER_CUBE_SHADOW||n.type===e.SAMPLER_2D_ARRAY_SHADOW?i.push(n):a.push(n);i.length>0&&(this.seq=i.concat(a))}setValue(e,t,r,i){let a=this.map[t];a!==void 0&&a.setValue(e,r,i)}setOptional(e,t,r){let i=t[r];i!==void 0&&this.setValue(e,r,i)}static upload(e,t,r,i){for(let a=0,n=t.length;a!==n;++a){let s=t[a],o=r[s.id];o.needsUpdate!==!1&&s.setValue(e,o.value,i)}}static seqWithValue(e,t){let r=[];for(let i=0,a=e.length;i!==a;++i){let n=e[i];n.id in t&&r.push(n)}return r}};function zc(e,t,r){let i=e.createShader(t);return e.shaderSource(i,r),e.compileShader(i),i}var X_=37297,q_=0;function Y_(e,t){let r=e.split(`
`),i=[],a=Math.max(t-6,0),n=Math.min(t+6,r.length);for(let s=a;s<n;s++){let o=s+1;i.push(`${o===t?">":" "} ${o}: ${r[s]}`)}return i.join(`
`)}var Vc=new Je;function Z_(e){nt._getMatrix(Vc,nt.workingColorSpace,e);let t=`mat3( ${Vc.elements.map(r=>r.toFixed(4))} )`;switch(nt.getTransfer(e)){case On:return[t,"LinearTransferOETF"];case ct:return[t,"sRGBTransferOETF"];default:return je("WebGLProgram: Unsupported color space: ",e),[t,"LinearTransferOETF"]}}function Hc(e,t,r){let i=e.getShaderParameter(t,e.COMPILE_STATUS),a=(e.getShaderInfoLog(t)||"").trim();if(i&&a==="")return"";let n=/ERROR: 0:(\d+)/.exec(a);if(n){let s=parseInt(n[1]);return r.toUpperCase()+`

`+a+`

`+Y_(e.getShaderSource(t),s)}else return a}function $_(e,t){let r=Z_(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${r[1]}( vec4( value.rgb * ${r[0]}, value.a ) );`,"}"].join(`
`)}var J_={[nh]:"Linear",[sh]:"Reinhard",[oh]:"Cineon",[lh]:"ACESFilmic",[ch]:"AgX",[uh]:"Neutral",[hh]:"Custom"};function K_(e,t){let r=J_[t];return r===void 0?(je("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+e+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+e+"( vec3 color ) { return "+r+"ToneMapping( color ); }"}var gs=new O;function Q_(){nt.getLuminanceCoefficients(gs);let e=gs.x.toFixed(4),t=gs.y.toFixed(4),r=gs.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${e}, ${t}, ${r} );`,"	return dot( weights, rgb );","}"].join(`
`)}function e0(e){return[e.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",e.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(an).join(`
`)}function t0(e){let t=[];for(let r in e){let i=e[r];i!==!1&&t.push("#define "+r+" "+i)}return t.join(`
`)}function r0(e,t){let r={},i=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let a=0;a<i;a++){let n=e.getActiveAttrib(t,a),s=n.name,o=1;n.type===e.FLOAT_MAT2&&(o=2),n.type===e.FLOAT_MAT3&&(o=3),n.type===e.FLOAT_MAT4&&(o=4),r[s]={type:n.type,location:e.getAttribLocation(t,s),locationSize:o}}return r}function an(e){return e!==""}function Gc(e,t){let r=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,r).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Wc(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var i0=/^[ \t]*#include +<([\w\d./]+)>/gm;function bl(e){return e.replace(i0,n0)}var a0=new Map;function n0(e,t){let r=Qe[t];if(r===void 0){let i=a0.get(t);if(i!==void 0)r=Qe[i],je('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">")}return bl(r)}var s0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function jc(e){return e.replace(s0,o0)}function o0(e,t,r,i){let a="";for(let n=parseInt(t);n<parseInt(r);n++)a+=i.replace(/\[\s*i\s*\]/g,"[ "+n+" ]").replace(/UNROLLED_LOOP_INDEX/g,n);return a}function Xc(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision==="highp"?t+=`
#define HIGH_PRECISION`:e.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:e.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var l0={[wn]:"SHADOWMAP_TYPE_PCF",[Da]:"SHADOWMAP_TYPE_VSM"};function h0(e){return l0[e.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var c0={[Mi]:"ENVMAP_TYPE_CUBE",[zi]:"ENVMAP_TYPE_CUBE",[An]:"ENVMAP_TYPE_CUBE_UV"};function u0(e){return e.envMap===!1?"ENVMAP_TYPE_CUBE":c0[e.envMapMode]||"ENVMAP_TYPE_CUBE"}var d0={[zi]:"ENVMAP_MODE_REFRACTION"};function p0(e){return e.envMap===!1?"ENVMAP_MODE_REFLECTION":d0[e.envMapMode]||"ENVMAP_MODE_REFLECTION"}var f0={[ah]:"ENVMAP_BLENDING_MULTIPLY",[fd]:"ENVMAP_BLENDING_MIX",[md]:"ENVMAP_BLENDING_ADD"};function m0(e){return e.envMap===!1?"ENVMAP_BLENDING_NONE":f0[e.combine]||"ENVMAP_BLENDING_NONE"}function g0(e){let t=e.envMapCubeUVHeight;if(t===null)return null;let r=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,r),112)),texelHeight:i,maxMip:r}}function _0(e,t,r,i){let a=e.getContext(),n=r.defines,s=r.vertexShader,o=r.fragmentShader,l=h0(r),h=u0(r),u=p0(r),d=m0(r),c=g0(r),f=e0(r),x=t0(n),v=a.createProgram(),g,p,y=r.glslVersion?"#version "+r.glslVersion+`
`:"";r.isRawShaderMaterial?(g=["#define SHADER_TYPE "+r.shaderType,"#define SHADER_NAME "+r.shaderName,x].filter(an).join(`
`),g.length>0&&(g+=`
`),p=["#define SHADER_TYPE "+r.shaderType,"#define SHADER_NAME "+r.shaderName,x].filter(an).join(`
`),p.length>0&&(p+=`
`)):(g=[Xc(r),"#define SHADER_TYPE "+r.shaderType,"#define SHADER_NAME "+r.shaderName,x,r.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",r.batching?"#define USE_BATCHING":"",r.batchingColor?"#define USE_BATCHING_COLOR":"",r.instancing?"#define USE_INSTANCING":"",r.instancingColor?"#define USE_INSTANCING_COLOR":"",r.instancingMorph?"#define USE_INSTANCING_MORPH":"",r.useFog&&r.fog?"#define USE_FOG":"",r.useFog&&r.fogExp2?"#define FOG_EXP2":"",r.map?"#define USE_MAP":"",r.envMap?"#define USE_ENVMAP":"",r.envMap?"#define "+u:"",r.lightMap?"#define USE_LIGHTMAP":"",r.aoMap?"#define USE_AOMAP":"",r.bumpMap?"#define USE_BUMPMAP":"",r.normalMap?"#define USE_NORMALMAP":"",r.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",r.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",r.displacementMap?"#define USE_DISPLACEMENTMAP":"",r.emissiveMap?"#define USE_EMISSIVEMAP":"",r.anisotropy?"#define USE_ANISOTROPY":"",r.anisotropyMap?"#define USE_ANISOTROPYMAP":"",r.clearcoatMap?"#define USE_CLEARCOATMAP":"",r.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",r.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",r.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",r.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",r.specularMap?"#define USE_SPECULARMAP":"",r.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",r.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",r.roughnessMap?"#define USE_ROUGHNESSMAP":"",r.metalnessMap?"#define USE_METALNESSMAP":"",r.alphaMap?"#define USE_ALPHAMAP":"",r.alphaHash?"#define USE_ALPHAHASH":"",r.transmission?"#define USE_TRANSMISSION":"",r.transmissionMap?"#define USE_TRANSMISSIONMAP":"",r.thicknessMap?"#define USE_THICKNESSMAP":"",r.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",r.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",r.mapUv?"#define MAP_UV "+r.mapUv:"",r.alphaMapUv?"#define ALPHAMAP_UV "+r.alphaMapUv:"",r.lightMapUv?"#define LIGHTMAP_UV "+r.lightMapUv:"",r.aoMapUv?"#define AOMAP_UV "+r.aoMapUv:"",r.emissiveMapUv?"#define EMISSIVEMAP_UV "+r.emissiveMapUv:"",r.bumpMapUv?"#define BUMPMAP_UV "+r.bumpMapUv:"",r.normalMapUv?"#define NORMALMAP_UV "+r.normalMapUv:"",r.displacementMapUv?"#define DISPLACEMENTMAP_UV "+r.displacementMapUv:"",r.metalnessMapUv?"#define METALNESSMAP_UV "+r.metalnessMapUv:"",r.roughnessMapUv?"#define ROUGHNESSMAP_UV "+r.roughnessMapUv:"",r.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+r.anisotropyMapUv:"",r.clearcoatMapUv?"#define CLEARCOATMAP_UV "+r.clearcoatMapUv:"",r.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+r.clearcoatNormalMapUv:"",r.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+r.clearcoatRoughnessMapUv:"",r.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+r.iridescenceMapUv:"",r.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+r.iridescenceThicknessMapUv:"",r.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+r.sheenColorMapUv:"",r.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+r.sheenRoughnessMapUv:"",r.specularMapUv?"#define SPECULARMAP_UV "+r.specularMapUv:"",r.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+r.specularColorMapUv:"",r.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+r.specularIntensityMapUv:"",r.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+r.transmissionMapUv:"",r.thicknessMapUv?"#define THICKNESSMAP_UV "+r.thicknessMapUv:"",r.vertexTangents&&r.flatShading===!1?"#define USE_TANGENT":"",r.vertexNormals?"#define HAS_NORMAL":"",r.vertexColors?"#define USE_COLOR":"",r.vertexAlphas?"#define USE_COLOR_ALPHA":"",r.vertexUv1s?"#define USE_UV1":"",r.vertexUv2s?"#define USE_UV2":"",r.vertexUv3s?"#define USE_UV3":"",r.pointsUvs?"#define USE_POINTS_UV":"",r.flatShading?"#define FLAT_SHADED":"",r.skinning?"#define USE_SKINNING":"",r.morphTargets?"#define USE_MORPHTARGETS":"",r.morphNormals&&r.flatShading===!1?"#define USE_MORPHNORMALS":"",r.morphColors?"#define USE_MORPHCOLORS":"",r.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+r.morphTextureStride:"",r.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+r.morphTargetsCount:"",r.doubleSided?"#define DOUBLE_SIDED":"",r.flipSided?"#define FLIP_SIDED":"",r.shadowMapEnabled?"#define USE_SHADOWMAP":"",r.shadowMapEnabled?"#define "+l:"",r.sizeAttenuation?"#define USE_SIZEATTENUATION":"",r.numLightProbes>0?"#define USE_LIGHT_PROBES":"",r.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",r.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(an).join(`
`),p=[Xc(r),"#define SHADER_TYPE "+r.shaderType,"#define SHADER_NAME "+r.shaderName,x,r.useFog&&r.fog?"#define USE_FOG":"",r.useFog&&r.fogExp2?"#define FOG_EXP2":"",r.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",r.map?"#define USE_MAP":"",r.matcap?"#define USE_MATCAP":"",r.envMap?"#define USE_ENVMAP":"",r.envMap?"#define "+h:"",r.envMap?"#define "+u:"",r.envMap?"#define "+d:"",c?"#define CUBEUV_TEXEL_WIDTH "+c.texelWidth:"",c?"#define CUBEUV_TEXEL_HEIGHT "+c.texelHeight:"",c?"#define CUBEUV_MAX_MIP "+c.maxMip+".0":"",r.lightMap?"#define USE_LIGHTMAP":"",r.aoMap?"#define USE_AOMAP":"",r.bumpMap?"#define USE_BUMPMAP":"",r.normalMap?"#define USE_NORMALMAP":"",r.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",r.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",r.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",r.emissiveMap?"#define USE_EMISSIVEMAP":"",r.anisotropy?"#define USE_ANISOTROPY":"",r.anisotropyMap?"#define USE_ANISOTROPYMAP":"",r.clearcoat?"#define USE_CLEARCOAT":"",r.clearcoatMap?"#define USE_CLEARCOATMAP":"",r.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",r.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",r.dispersion?"#define USE_DISPERSION":"",r.retroreflection?"#define USE_RETROREFLECTION":"",r.iridescence?"#define USE_IRIDESCENCE":"",r.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",r.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",r.specularMap?"#define USE_SPECULARMAP":"",r.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",r.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",r.roughnessMap?"#define USE_ROUGHNESSMAP":"",r.metalnessMap?"#define USE_METALNESSMAP":"",r.alphaMap?"#define USE_ALPHAMAP":"",r.alphaTest?"#define USE_ALPHATEST":"",r.alphaHash?"#define USE_ALPHAHASH":"",r.sheen?"#define USE_SHEEN":"",r.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",r.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",r.transmission?"#define USE_TRANSMISSION":"",r.transmissionMap?"#define USE_TRANSMISSIONMAP":"",r.thicknessMap?"#define USE_THICKNESSMAP":"",r.vertexTangents&&r.flatShading===!1?"#define USE_TANGENT":"",r.vertexColors||r.instancingColor?"#define USE_COLOR":"",r.vertexAlphas||r.batchingColor?"#define USE_COLOR_ALPHA":"",r.vertexUv1s?"#define USE_UV1":"",r.vertexUv2s?"#define USE_UV2":"",r.vertexUv3s?"#define USE_UV3":"",r.pointsUvs?"#define USE_POINTS_UV":"",r.gradientMap?"#define USE_GRADIENTMAP":"",r.flatShading?"#define FLAT_SHADED":"",r.doubleSided?"#define DOUBLE_SIDED":"",r.flipSided?"#define FLIP_SIDED":"",r.shadowMapEnabled?"#define USE_SHADOWMAP":"",r.shadowMapEnabled?"#define "+l:"",r.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",r.numLightProbes>0?"#define USE_LIGHT_PROBES":"",r.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",r.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",r.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",r.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",r.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",r.toneMapping!==Lr?"#define TONE_MAPPING":"",r.toneMapping!==Lr?Qe.tonemapping_pars_fragment:"",r.toneMapping!==Lr?K_("toneMapping",r.toneMapping):"",r.dithering?"#define DITHERING":"",r.opaque?"#define OPAQUE":"",Qe.colorspace_pars_fragment,$_("linearToOutputTexel",r.outputColorSpace),Q_(),r.useDepthPacking?"#define DEPTH_PACKING "+r.depthPacking:"",`
`].filter(an).join(`
`)),s=bl(s),s=Gc(s,r),s=Wc(s,r),o=bl(o),o=Gc(o,r),o=Wc(o,r),s=jc(s),o=jc(o),r.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,g=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,p=["#define varying in",r.glslVersion===Fn?"":"layout(location = 0) out highp vec4 pc_fragColor;",r.glslVersion===Fn?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let I=y+g+s,E=y+p+o,b=zc(a,a.VERTEX_SHADER,I),w=zc(a,a.FRAGMENT_SHADER,E);a.attachShader(v,b),a.attachShader(v,w),r.index0AttributeName!==void 0?a.bindAttribLocation(v,0,r.index0AttributeName):r.hasPositionAttribute===!0&&a.bindAttribLocation(v,0,"position"),a.linkProgram(v);function R(N){if(e.debug.checkShaderErrors){let B=a.getProgramInfoLog(v)||"",$=a.getShaderInfoLog(b)||"",C=a.getShaderInfoLog(w)||"",k=B.trim(),ae=$.trim(),z=C.trim(),ge=!0,Z=!0;if(a.getProgramParameter(v,a.LINK_STATUS)===!1)if(ge=!1,typeof e.debug.onShaderError=="function")e.debug.onShaderError(a,v,b,w);else{let ee=Hc(a,b,"vertex"),ce=Hc(a,w,"fragment");Ye("WebGLProgram: Shader Error "+a.getError()+" - VALIDATE_STATUS "+a.getProgramParameter(v,a.VALIDATE_STATUS)+`

Material Name: `+N.name+`
Material Type: `+N.type+`

Program Info Log: `+k+`
`+ee+`
`+ce)}else k!==""?je("WebGLProgram: Program Info Log:",k):(ae===""||z==="")&&(Z=!1);Z&&(N.diagnostics={runnable:ge,programLog:k,vertexShader:{log:ae,prefix:g},fragmentShader:{log:z,prefix:p}})}a.deleteShader(b),a.deleteShader(w),S=new ms(a,v),T=r0(a,v)}let S;this.getUniforms=function(){return S===void 0&&R(this),S};let T;this.getAttributes=function(){return T===void 0&&R(this),T};let H=r.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return H===!1&&(H=a.getProgramParameter(v,X_)),H},this.destroy=function(){i.releaseStatesOfProgram(this),a.deleteProgram(v),this.program=void 0},this.type=r.shaderType,this.name=r.shaderName,this.id=q_++,this.cacheKey=t,this.usedTimes=1,this.program=v,this.vertexShader=b,this.fragmentShader=w,this}var v0=0,x0=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,r){let i=this._getShaderCacheForMaterial(e);return i.has(t)===!1&&(i.add(t),t.usedTimes++),i.has(r)===!1&&(i.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let r of t)r.usedTimes--,r.usedTimes===0&&this.shaderCache.delete(r.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,r=t.get(e);return r===void 0&&(r=new Set,t.set(e,r)),r}_getShaderStage(e){let t=this.shaderCache,r=t.get(e);return r===void 0&&(r=new y0(e),t.set(e,r)),r}},y0=class{constructor(e){this.id=v0++,this.code=e,this.usedTimes=0}};function S0(e){return e===Ti||e===Nn||e===Un}function M0(e,t,r,i,a,n){let s=new jo,o=new x0,l=new Set,h=[],u=new Map,d=i.logarithmicDepthBuffer,c=i.precision,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(S){return l.add(S),S===0?"uv":`uv${S}`}function v(S,T,H,N,B,$){let C=N.fog,k=B.geometry,ae=S.isMeshStandardMaterial||S.isMeshLambertMaterial||S.isMeshPhongMaterial?N.environment:null,z=S.isMeshStandardMaterial||S.isMeshLambertMaterial&&!S.envMap||S.isMeshPhongMaterial&&!S.envMap,ge=t.get(S.envMap||ae,z),Z=ge&&ge.mapping===An?ge.image.height:null,ee=f[S.type];S.precision!==null&&(c=i.getMaxPrecision(S.precision),c!==S.precision&&je("WebGLProgram.getParameters:",S.precision,"not supported, using",c,"instead."));let ce=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,He=ce!==void 0?ce.length:0,Te=0;k.morphAttributes.position!==void 0&&(Te=1),k.morphAttributes.normal!==void 0&&(Te=2),k.morphAttributes.color!==void 0&&(Te=3);let $e,ke,Q,pe;if(ee){let kt=Fr[ee];$e=kt.vertexShader,ke=kt.fragmentShader}else{$e=S.vertexShader,ke=S.fragmentShader;let kt=o.getVertexShaderStage(S),ht=o.getFragmentShaderStage(S);o.update(S,kt,ht),Q=kt.id,pe=ht.id}let Se=e.getRenderTarget(),Ue=e.state.buffers.depth.getReversed(),Ve=B.isInstancedMesh===!0,Ae=B.isBatchedMesh===!0,et=!!S.map,Ke=!!S.matcap,le=!!ge,Ee=!!S.aoMap,te=!!S.lightMap,re=!!S.bumpMap&&S.wireframe===!1,se=!!S.normalMap,xe=!!S.displacementMap,he=!!S.emissiveMap,Me=!!S.metalnessMap,L=!!S.roughnessMap,q=S.anisotropy>0,G=S.clearcoat>0,J=S.dispersion>0,_=S.retroreflectivity>0,m=S.iridescence>0,A=S.sheen>0,D=S.transmission>0,j=q&&!!S.anisotropyMap,me=G&&!!S.clearcoatMap,ue=G&&!!S.clearcoatNormalMap,P=G&&!!S.clearcoatRoughnessMap,X=m&&!!S.iridescenceMap,ie=m&&!!S.iridescenceThicknessMap,de=A&&!!S.sheenColorMap,V=A&&!!S.sheenRoughnessMap,oe=!!S.specularMap,ye=!!S.specularColorMap,be=!!S.specularIntensityMap,De=D&&!!S.transmissionMap,U=D&&!!S.thicknessMap,ne=!!S.gradientMap,fe=!!S.alphaMap,Re=S.alphaTest>0,Ne=!!S.alphaHash,_e=!!S.extensions,Ce=Lr;S.toneMapped&&(Se===null||Se.isXRRenderTarget===!0)&&(Ce=e.toneMapping);let qe={shaderID:ee,shaderType:S.type,shaderName:S.name,vertexShader:$e,fragmentShader:ke,defines:S.defines,customVertexShaderID:Q,customFragmentShaderID:pe,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:c,batching:Ae,batchingColor:Ae&&B._colorsTexture!==null,instancing:Ve,instancingColor:Ve&&B.instanceColor!==null,instancingMorph:Ve&&B.morphTexture!==null,outputColorSpace:Se===null?e.outputColorSpace:Se.isXRRenderTarget===!0?Se.texture.colorSpace:nt.workingColorSpace,alphaToCoverage:!!S.alphaToCoverage,map:et,matcap:Ke,envMap:le,envMapMode:le&&ge.mapping,envMapCubeUVHeight:Z,aoMap:Ee,lightMap:te,bumpMap:re,normalMap:se,displacementMap:xe,emissiveMap:he,normalMapObjectSpace:se&&S.normalMapType===vd,normalMapTangentSpace:se&&S.normalMapType===bh,packedNormalMap:se&&S.normalMapType===bh&&S0(S.normalMap.format),metalnessMap:Me,roughnessMap:L,anisotropy:q,anisotropyMap:j,clearcoat:G,clearcoatMap:me,clearcoatNormalMap:ue,clearcoatRoughnessMap:P,dispersion:J,retroreflection:_,iridescence:m,iridescenceMap:X,iridescenceThicknessMap:ie,sheen:A,sheenColorMap:de,sheenRoughnessMap:V,specularMap:oe,specularColorMap:ye,specularIntensityMap:be,transmission:D,transmissionMap:De,thicknessMap:U,gradientMap:ne,opaque:S.transparent===!1&&S.blending===Oa&&S.alphaToCoverage===!1,alphaMap:fe,alphaTest:Re,alphaHash:Ne,combine:S.combine,mapUv:et&&x(S.map.channel),aoMapUv:Ee&&x(S.aoMap.channel),lightMapUv:te&&x(S.lightMap.channel),bumpMapUv:re&&x(S.bumpMap.channel),normalMapUv:se&&x(S.normalMap.channel),displacementMapUv:xe&&x(S.displacementMap.channel),emissiveMapUv:he&&x(S.emissiveMap.channel),metalnessMapUv:Me&&x(S.metalnessMap.channel),roughnessMapUv:L&&x(S.roughnessMap.channel),anisotropyMapUv:j&&x(S.anisotropyMap.channel),clearcoatMapUv:me&&x(S.clearcoatMap.channel),clearcoatNormalMapUv:ue&&x(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:P&&x(S.clearcoatRoughnessMap.channel),iridescenceMapUv:X&&x(S.iridescenceMap.channel),iridescenceThicknessMapUv:ie&&x(S.iridescenceThicknessMap.channel),sheenColorMapUv:de&&x(S.sheenColorMap.channel),sheenRoughnessMapUv:V&&x(S.sheenRoughnessMap.channel),specularMapUv:oe&&x(S.specularMap.channel),specularColorMapUv:ye&&x(S.specularColorMap.channel),specularIntensityMapUv:be&&x(S.specularIntensityMap.channel),transmissionMapUv:De&&x(S.transmissionMap.channel),thicknessMapUv:U&&x(S.thicknessMap.channel),alphaMapUv:fe&&x(S.alphaMap.channel),vertexTangents:!!k.attributes.tangent&&(se||q),vertexNormals:!!k.attributes.normal,vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,pointsUvs:B.isPoints===!0&&!!k.attributes.uv&&(et||fe),fog:!!C,useFog:S.fog===!0,fogExp2:!!C&&C.isFogExp2,flatShading:S.wireframe===!1&&(S.flatShading===!0||k.attributes.normal===void 0&&se===!1&&(S.isMeshLambertMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isMeshPhysicalMaterial)),sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:Ue,skinning:B.isSkinnedMesh===!0,hasPositionAttribute:k.attributes.position!==void 0,morphTargets:k.morphAttributes.position!==void 0,morphNormals:k.morphAttributes.normal!==void 0,morphColors:k.morphAttributes.color!==void 0,morphTargetsCount:He,morphTextureStride:Te,numSunLights:T.sun.length,numDirLights:T.directional.length,numPointLights:T.point.length,numSpotLights:T.spot.length,numSpotLightMaps:T.spotLightMap.length,numRectAreaLights:T.rectArea.length,numHemiLights:T.hemi.length,numSunLightShadows:T.sunShadowMap.length,numDirLightShadows:T.directionalShadowMap.length,numPointLightShadows:T.pointShadowMap.length,numSpotLightShadows:T.spotShadowMap.length,numSpotLightShadowsWithMaps:T.numSpotLightShadowsWithMaps,numLightProbes:T.numLightProbes,numLightProbeGrids:$.length,numClippingPlanes:n.numPlanes,numClipIntersection:n.numIntersection,dithering:S.dithering,shadowMapEnabled:e.shadowMap.enabled&&H.length>0,shadowMapType:e.shadowMap.type,toneMapping:Ce,decodeVideoTexture:et&&S.map.isVideoTexture===!0&&nt.getTransfer(S.map.colorSpace)===ct,decodeVideoTextureEmissive:he&&S.emissiveMap.isVideoTexture===!0&&nt.getTransfer(S.emissiveMap.colorSpace)===ct,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===Sr,flipSided:S.side===Qt,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionClipCullDistance:_e&&S.extensions.clipCullDistance===!0&&r.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(_e&&S.extensions.multiDraw===!0||Ae)&&r.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:r.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()};return qe.vertexUv1s=l.has(1),qe.vertexUv2s=l.has(2),qe.vertexUv3s=l.has(3),l.clear(),qe}function g(S){let T=[];if(S.shaderID?T.push(S.shaderID):(T.push(S.customVertexShaderID),T.push(S.customFragmentShaderID)),S.defines!==void 0)for(let H in S.defines)T.push(H),T.push(S.defines[H]);return S.isRawShaderMaterial===!1&&(p(T,S),y(T,S),T.push(e.outputColorSpace)),T.push(S.customProgramCacheKey),T.join()}function p(S,T){S.push(T.precision),S.push(T.outputColorSpace),S.push(T.envMapMode),S.push(T.envMapCubeUVHeight),S.push(T.mapUv),S.push(T.alphaMapUv),S.push(T.lightMapUv),S.push(T.aoMapUv),S.push(T.bumpMapUv),S.push(T.normalMapUv),S.push(T.displacementMapUv),S.push(T.emissiveMapUv),S.push(T.metalnessMapUv),S.push(T.roughnessMapUv),S.push(T.anisotropyMapUv),S.push(T.clearcoatMapUv),S.push(T.clearcoatNormalMapUv),S.push(T.clearcoatRoughnessMapUv),S.push(T.iridescenceMapUv),S.push(T.iridescenceThicknessMapUv),S.push(T.sheenColorMapUv),S.push(T.sheenRoughnessMapUv),S.push(T.specularMapUv),S.push(T.specularColorMapUv),S.push(T.specularIntensityMapUv),S.push(T.transmissionMapUv),S.push(T.thicknessMapUv),S.push(T.combine),S.push(T.fogExp2),S.push(T.sizeAttenuation),S.push(T.morphTargetsCount),S.push(T.morphAttributeCount),S.push(T.numSunLights),S.push(T.numDirLights),S.push(T.numPointLights),S.push(T.numSpotLights),S.push(T.numSpotLightMaps),S.push(T.numHemiLights),S.push(T.numRectAreaLights),S.push(T.numSunLightShadows),S.push(T.numDirLightShadows),S.push(T.numPointLightShadows),S.push(T.numSpotLightShadows),S.push(T.numSpotLightShadowsWithMaps),S.push(T.numLightProbes),S.push(T.shadowMapType),S.push(T.toneMapping),S.push(T.numClippingPlanes),S.push(T.numClipIntersection),S.push(T.depthPacking)}function y(S,T){s.disableAll(),T.instancing&&s.enable(0),T.instancingColor&&s.enable(1),T.instancingMorph&&s.enable(2),T.matcap&&s.enable(3),T.envMap&&s.enable(4),T.normalMapObjectSpace&&s.enable(5),T.normalMapTangentSpace&&s.enable(6),T.clearcoat&&s.enable(7),T.iridescence&&s.enable(8),T.alphaTest&&s.enable(9),T.vertexColors&&s.enable(10),T.vertexAlphas&&s.enable(11),T.vertexUv1s&&s.enable(12),T.vertexUv2s&&s.enable(13),T.vertexUv3s&&s.enable(14),T.vertexTangents&&s.enable(15),T.anisotropy&&s.enable(16),T.alphaHash&&s.enable(17),T.batching&&s.enable(18),T.dispersion&&s.enable(19),T.retroreflection&&s.enable(24),T.batchingColor&&s.enable(20),T.gradientMap&&s.enable(21),T.packedNormalMap&&s.enable(22),T.vertexNormals&&s.enable(23),S.push(s.mask),s.disableAll(),T.fog&&s.enable(0),T.useFog&&s.enable(1),T.flatShading&&s.enable(2),T.logarithmicDepthBuffer&&s.enable(3),T.reversedDepthBuffer&&s.enable(4),T.skinning&&s.enable(5),T.morphTargets&&s.enable(6),T.morphNormals&&s.enable(7),T.morphColors&&s.enable(8),T.premultipliedAlpha&&s.enable(9),T.shadowMapEnabled&&s.enable(10),T.doubleSided&&s.enable(11),T.flipSided&&s.enable(12),T.useDepthPacking&&s.enable(13),T.dithering&&s.enable(14),T.transmission&&s.enable(15),T.sheen&&s.enable(16),T.opaque&&s.enable(17),T.pointsUvs&&s.enable(18),T.decodeVideoTexture&&s.enable(19),T.decodeVideoTextureEmissive&&s.enable(20),T.alphaToCoverage&&s.enable(21),T.numLightProbeGrids>0&&s.enable(22),T.hasPositionAttribute&&s.enable(23),S.push(s.mask)}function I(S){let T=f[S.type],H;if(T){let N=Fr[T];H=yp.clone(N.uniforms)}else H=S.uniforms;return H}function E(S,T){let H=u.get(T);return H!==void 0?++H.usedTimes:(H=new _0(e,T,S,a),h.push(H),u.set(T,H)),H}function b(S){if(--S.usedTimes===0){let T=h.indexOf(S);h[T]=h[h.length-1],h.pop(),u.delete(S.cacheKey),S.destroy()}}function w(S){o.remove(S)}function R(){o.dispose()}return{getParameters:v,getProgramCacheKey:g,getUniforms:I,acquireProgram:E,releaseProgram:b,releaseShaderCache:w,programs:h,dispose:R}}function E0(){let e=new WeakMap;function t(s){return e.has(s)}function r(s){let o=e.get(s);return o===void 0&&(o={},e.set(s,o)),o}function i(s){e.delete(s)}function a(s,o,l){e.get(s)[o]=l}function n(){e=new WeakMap}return{has:t,get:r,remove:i,update:a,dispose:n}}function b0(e,t){return e.groupOrder!==t.groupOrder?e.groupOrder-t.groupOrder:e.renderOrder!==t.renderOrder?e.renderOrder-t.renderOrder:e.material.id!==t.material.id?e.material.id-t.material.id:e.materialVariant!==t.materialVariant?e.materialVariant-t.materialVariant:e.z!==t.z?e.z-t.z:e.id-t.id}function qc(e,t){return e.groupOrder!==t.groupOrder?e.groupOrder-t.groupOrder:e.renderOrder!==t.renderOrder?e.renderOrder-t.renderOrder:e.z!==t.z?t.z-e.z:e.id-t.id}function Yc(){let e=[],t=0,r=[],i=[],a=[];function n(){t=0,r.length=0,i.length=0,a.length=0}function s(c){let f=0;return c.isInstancedMesh&&(f+=2),c.isSkinnedMesh&&(f+=1),f}function o(c,f,x,v,g,p){let y=e[t];return y===void 0?(y={id:c.id,object:c,geometry:f,material:x,materialVariant:s(c),groupOrder:v,renderOrder:c.renderOrder,z:g,group:p},e[t]=y):(y.id=c.id,y.object=c,y.geometry=f,y.material=x,y.materialVariant=s(c),y.groupOrder=v,y.renderOrder=c.renderOrder,y.z=g,y.group=p),t++,y}function l(c,f,x,v,g,p,y){y.reversedDepth===!0&&(g=-g);let I=o(c,f,x,v,g,p);x.transmission>0?i.push(I):x.transparent===!0?a.push(I):r.push(I)}function h(c,f,x,v,g,p){let y=o(c,f,x,v,g,p);x.transmission>0?i.unshift(y):x.transparent===!0?a.unshift(y):r.unshift(y)}function u(c,f){r.length>1&&r.sort(c||b0),i.length>1&&i.sort(f||qc),a.length>1&&a.sort(f||qc)}function d(){for(let c=t,f=e.length;c<f;c++){let x=e[c];if(x.id===null)break;x.id=null,x.object=null,x.geometry=null,x.material=null,x.group=null}}return{opaque:r,transmissive:i,transparent:a,init:n,push:l,unshift:h,finish:d,sort:u}}function T0(){let e=new WeakMap;function t(i,a){let n=e.get(i),s;return n===void 0?(s=new Yc,e.set(i,[s])):a>=n.length?(s=new Yc,n.push(s)):s=n[a],s}function r(){e=new WeakMap}return{get:t,dispose:r}}function w0(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let r;switch(t.type){case"SunLight":case"DirectionalLight":r={direction:new O,color:new ot};break;case"SpotLight":r={position:new O,direction:new O,color:new ot,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":r={position:new O,color:new ot,distance:0,decay:0};break;case"HemisphereLight":r={direction:new O,skyColor:new ot,groundColor:new ot};break;case"RectAreaLight":r={color:new ot,position:new O,halfWidth:new O,halfHeight:new O};break}return e[t.id]=r,r}}}function A0(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let r;switch(t.type){case"SunLight":case"DirectionalLight":r={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ze};break;case"SpotLight":r={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ze};break;case"PointLight":r={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ze,shadowCameraNear:1,shadowCameraFar:1e3};break}return e[t.id]=r,r}}}var R0=0;function C0(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+(t.map?1:0)-(e.map?1:0)}function P0(e){let t=new w0,r=A0(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let h=0;h<9;h++)i.probe.push(new O);let a=new O,n=new We,s=new We;function o(h){let u=0,d=0,c=0;for(let B=0;B<9;B++)i.probe[B].set(0,0,0);let f=0,x=0,v=0,g=0,p=0,y=0,I=0,E=0,b=0,w=0,R=0,S=0,T=0,H=0;h.sort(C0);for(let B=0,$=h.length;B<$;B++){let C=h[B],k=C.color,ae=C.intensity,z=C.distance,ge=null;if(C.shadow&&C.shadow.map&&(C.shadow.map.texture.format===Ti?ge=C.shadow.map.texture:ge=C.shadow.map.depthTexture||C.shadow.map.texture),C.isAmbientLight)u+=k.r*ae,d+=k.g*ae,c+=k.b*ae;else if(C.isLightProbe){for(let Z=0;Z<9;Z++)i.probe[Z].addScaledVector(C.sh.coefficients[Z],ae);H++}else if(C.isSunLight){let Z=t.get(C);if(Z.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let ee=C.shadow,ce=r.get(C);ce.shadowIntensity=ee.intensity,ce.shadowBias=ee.bias,ce.shadowNormalBias=ee.normalBias,ce.shadowRadius=ee.radius,ce.shadowMapSize.copy(ee.mapSize).multiply(ee.getFrameExtents()),i.sunShadow[x]=ce,i.sunShadowMap[x]=ge;let He=ee.getViewportCount();for(let Te=0;Te<He;Te++)i.sunShadowMatrix[v+Te]=ee.getMatrix(Te),i.sunShadowCascade[v+Te]=ee._cascadeData[Te];v+=He,x++}i.sun[f]=Z,f++}else if(C.isDirectionalLight){let Z=t.get(C);if(Z.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let ee=C.shadow,ce=r.get(C);ce.shadowIntensity=ee.intensity,ce.shadowBias=ee.bias,ce.shadowNormalBias=ee.normalBias,ce.shadowRadius=ee.radius,ce.shadowMapSize=ee.mapSize,i.directionalShadow[g]=ce,i.directionalShadowMap[g]=ge,i.directionalShadowMatrix[g]=C.shadow.matrix,b++}i.directional[g]=Z,g++}else if(C.isSpotLight){let Z=t.get(C);Z.position.setFromMatrixPosition(C.matrixWorld),Z.color.copy(k).multiplyScalar(ae),Z.distance=z,Z.coneCos=Math.cos(C.angle),Z.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),Z.decay=C.decay,i.spot[y]=Z;let ee=C.shadow;if(C.map&&(i.spotLightMap[S]=C.map,S++,ee.updateMatrices(C),C.castShadow&&T++),i.spotLightMatrix[y]=ee.matrix,C.castShadow){let ce=r.get(C);ce.shadowIntensity=ee.intensity,ce.shadowBias=ee.bias,ce.shadowNormalBias=ee.normalBias,ce.shadowRadius=ee.radius,ce.shadowMapSize=ee.mapSize,i.spotShadow[y]=ce,i.spotShadowMap[y]=ge,R++}y++}else if(C.isRectAreaLight){let Z=t.get(C);Z.color.copy(k).multiplyScalar(ae),Z.halfWidth.set(C.width*.5,0,0),Z.halfHeight.set(0,C.height*.5,0),i.rectArea[I]=Z,I++}else if(C.isPointLight){let Z=t.get(C);if(Z.color.copy(C.color).multiplyScalar(C.intensity),Z.distance=C.distance,Z.decay=C.decay,C.castShadow){let ee=C.shadow,ce=r.get(C);ce.shadowIntensity=ee.intensity,ce.shadowBias=ee.bias,ce.shadowNormalBias=ee.normalBias,ce.shadowRadius=ee.radius,ce.shadowMapSize=ee.mapSize,ce.shadowCameraNear=ee.camera.near,ce.shadowCameraFar=ee.camera.far,i.pointShadow[p]=ce,i.pointShadowMap[p]=ge,i.pointShadowMatrix[p]=C.shadow.matrix,w++}i.point[p]=Z,p++}else if(C.isHemisphereLight){let Z=t.get(C);Z.skyColor.copy(C.color).multiplyScalar(ae),Z.groundColor.copy(C.groundColor).multiplyScalar(ae),i.hemi[E]=Z,E++}}I>0&&(e.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Pe.LTC_FLOAT_1,i.rectAreaLTC2=Pe.LTC_FLOAT_2):(i.rectAreaLTC1=Pe.LTC_HALF_1,i.rectAreaLTC2=Pe.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=d,i.ambient[2]=c;let N=i.hash;(N.sunLength!==f||N.directionalLength!==g||N.pointLength!==p||N.spotLength!==y||N.rectAreaLength!==I||N.hemiLength!==E||N.numSunShadows!==x||N.numDirectionalShadows!==b||N.numPointShadows!==w||N.numSpotShadows!==R||N.numSpotMaps!==S||N.numLightProbes!==H)&&(i.sun.length=f,i.directional.length=g,i.spot.length=y,i.rectArea.length=I,i.point.length=p,i.hemi.length=E,i.sunShadow.length=x,i.sunShadowMap.length=x,i.sunShadowMatrix.length=v,i.sunShadowCascade.length=v,i.directionalShadow.length=b,i.directionalShadowMap.length=b,i.directionalShadowMatrix.length=b,i.pointShadow.length=w,i.pointShadowMap.length=w,i.pointShadowMatrix.length=w,i.spotShadow.length=R,i.spotShadowMap.length=R,i.spotLightMatrix.length=R+S-T,i.spotLightMap.length=S,i.numSpotLightShadowsWithMaps=T,i.numLightProbes=H,N.sunLength=f,N.directionalLength=g,N.pointLength=p,N.spotLength=y,N.rectAreaLength=I,N.hemiLength=E,N.numSunShadows=x,N.numDirectionalShadows=b,N.numPointShadows=w,N.numSpotShadows=R,N.numSpotMaps=S,N.numLightProbes=H,i.version=R0++)}function l(h,u){let d=0,c=0,f=0,x=0,v=0,g=0,p=u.matrixWorldInverse;for(let y=0,I=h.length;y<I;y++){let E=h[y];if(E.isSunLight){let b=i.sun[d];b.direction.setFromMatrixPosition(E.matrixWorld),b.direction.transformDirection(p),d++}else if(E.isDirectionalLight){let b=i.directional[c];b.direction.setFromMatrixPosition(E.matrixWorld),a.setFromMatrixPosition(E.target.matrixWorld),b.direction.sub(a),b.direction.transformDirection(p),c++}else if(E.isSpotLight){let b=i.spot[x];b.position.setFromMatrixPosition(E.matrixWorld),b.position.applyMatrix4(p),b.direction.setFromMatrixPosition(E.matrixWorld),a.setFromMatrixPosition(E.target.matrixWorld),b.direction.sub(a),b.direction.transformDirection(p),x++}else if(E.isRectAreaLight){let b=i.rectArea[v];b.position.setFromMatrixPosition(E.matrixWorld),b.position.applyMatrix4(p),s.identity(),n.copy(E.matrixWorld),n.premultiply(p),s.extractRotation(n),b.halfWidth.set(E.width*.5,0,0),b.halfHeight.set(0,E.height*.5,0),b.halfWidth.applyMatrix4(s),b.halfHeight.applyMatrix4(s),v++}else if(E.isPointLight){let b=i.point[f];b.position.setFromMatrixPosition(E.matrixWorld),b.position.applyMatrix4(p),f++}else if(E.isHemisphereLight){let b=i.hemi[g];b.direction.setFromMatrixPosition(E.matrixWorld),b.direction.transformDirection(p),g++}}}return{setup:o,setupView:l,state:i}}function Zc(e){let t=new P0(e),r=[],i=[],a=[];function n(c){d.camera=c,r.length=0,i.length=0,a.length=0}function s(c){r.push(c)}function o(c){i.push(c)}function l(c){a.push(c)}function h(){t.setup(r)}function u(c){t.setupView(r,c)}let d={lightsArray:r,shadowsArray:i,lightProbeGridArray:a,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:n,state:d,setupLights:h,setupLightsView:u,pushLight:s,pushShadow:o,pushLightProbeGrid:l}}function L0(e){let t=new WeakMap;function r(a,n=0){let s=t.get(a),o;return s===void 0?(o=new Zc(e),t.set(a,[o])):n>=s.length?(o=new Zc(e),s.push(o)):o=s[n],o}function i(){t=new WeakMap}return{get:r,dispose:i}}var I0=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,N0=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,U0=[new O(1,0,0),new O(-1,0,0),new O(0,1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1)],D0=[new O(0,-1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1),new O(0,-1,0),new O(0,-1,0)],$c=new We,nn=new O,Tl=new O;function O0(e,t,r){let i=new Jh,a=new Ze,n=new Ze,s=new bt,o=new bp,l=new Tp,h={},u=r.maxTextureSize,d={[Si]:Qt,[Qt]:Si,[Sr]:Sr},c=new cr({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ze},radius:{value:4}},vertexShader:I0,fragmentShader:N0}),f=c.clone();f.defines.HORIZONTAL_PASS=1;let x=new rr;x.setAttribute("position",new vt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new Zt(x,c),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=wn;let p=this.type;this.render=function(w,R,S){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||w.length===0)return;this.type===Zu&&(je("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=wn);let T=e.getRenderTarget(),H=e.getActiveCubeFace(),N=e.getActiveMipmapLevel(),B=e.state;B.setBlending(Gr),B.buffers.depth.getReversed()===!0?B.buffers.color.setClear(0,0,0,0):B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);let $=p!==this.type;$&&R.traverse(function(C){C.material&&(Array.isArray(C.material)?C.material.forEach(k=>k.needsUpdate=!0):C.material.needsUpdate=!0)});for(let C=0,k=w.length;C<k;C++){let ae=w[C],z=ae.shadow;if(z===void 0){je("WebGLShadowMap:",ae,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;a.copy(z.mapSize);let ge=z.getFrameExtents();a.multiply(ge),n.copy(z.mapSize),(a.x>u||a.y>u)&&(a.x>u&&(n.x=Math.floor(u/ge.x),a.x=n.x*ge.x,z.mapSize.x=n.x),a.y>u&&(n.y=Math.floor(u/ge.y),a.y=n.y*ge.y,z.mapSize.y=n.y));let Z=e.state.buffers.depth.getReversed();if(z.camera._reversedDepth=Z,z.map===null||$===!0){if(z.map!==null&&(z.map.depthTexture!==null&&(z.map.depthTexture.dispose(),z.map.depthTexture=null),z.map.dispose()),this.type===Da){if(ae.isPointLight){je("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}z.map=new mr(a.x,a.y,{format:Ti,type:Nr,minFilter:Ht,magFilter:Ht,generateMipmaps:!1}),z.map.texture.name=ae.name+".shadowMap",z.map.depthTexture=new Ka(a.x,a.y,pr),z.map.depthTexture.name=ae.name+".shadowMapDepth",z.map.depthTexture.format=jr,z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=It,z.map.depthTexture.magFilter=It}else ae.isPointLight?(z.map=new Cc(a.x),z.map.depthTexture=new vp(a.x,Ir)):(z.map=new mr(a.x,a.y),z.map.depthTexture=new Ka(a.x,a.y,Ir)),z.map.depthTexture.name=ae.name+".shadowMap",z.map.depthTexture.format=jr,this.type===wn?(z.map.depthTexture.compareFunction=Z?Fo:Oo,z.map.depthTexture.minFilter=Ht,z.map.depthTexture.magFilter=Ht):(z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=It,z.map.depthTexture.magFilter=It);z.camera.updateProjectionMatrix()}z.map.isWebGLCubeRenderTarget!==!0&&(z.map.width!==a.x||z.map.height!==a.y)&&z.map.setSize(a.x,a.y);let ee=z.map.isWebGLCubeRenderTarget?6:z.getViewportCount();ae.isPointLight!==!0&&z.updateMatrices(ae,S);for(let ce=0;ce<ee;ce++){let He=z.getCamera(ce);if(ae.isPointLight){let Te=z.camera,$e=z.matrix,ke=ae.distance||Te.far;ke!==Te.far&&(Te.far=ke,Te.updateProjectionMatrix()),nn.setFromMatrixPosition(ae.matrixWorld),Te.position.copy(nn),Tl.copy(Te.position),Tl.add(U0[ce]),Te.up.copy(D0[ce]),Te.lookAt(Tl),Te.updateMatrixWorld(),$e.makeTranslation(-nn.x,-nn.y,-nn.z),$c.multiplyMatrices(Te.projectionMatrix,Te.matrixWorldInverse),z._frustum.setFromProjectionMatrix($c,Te.coordinateSystem,Te.reversedDepth)}if(z.map.isWebGLCubeRenderTarget)e.setRenderTarget(z.map,ce),e.clear();else{ce===0&&(e.setRenderTarget(z.map),e.clear());let Te=z.getViewport(ce);s.set(n.x*Te.x,n.y*Te.y,n.x*Te.z,n.y*Te.w),B.viewport(s)}i=z.getFrustum(ce),E(R,S,He,ae,this.type)}z.isPointLightShadow!==!0&&this.type===Da&&y(z,S),z.needsUpdate=!1}p=this.type,g.needsUpdate=!1,e.setRenderTarget(T,H,N)};function y(w,R){let S=t.update(v);c.defines.VSM_SAMPLES!==w.blurSamples&&(c.defines.VSM_SAMPLES=w.blurSamples,f.defines.VSM_SAMPLES=w.blurSamples,c.needsUpdate=!0,f.needsUpdate=!0),w.mapPass===null?w.mapPass=new mr(a.x,a.y,{format:Ti,type:Nr}):(w.mapPass.width!==w.map.width||w.mapPass.height!==w.map.height)&&w.mapPass.setSize(w.map.width,w.map.height),c.uniforms.shadow_pass.value=w.map.depthTexture,c.uniforms.resolution.value.set(w.map.width,w.map.height),c.uniforms.radius.value=w.radius,e.setRenderTarget(w.mapPass),e.clear(),e.renderBufferDirect(R,null,S,c,v,null),f.uniforms.shadow_pass.value=w.mapPass.texture,f.uniforms.resolution.value.set(w.map.width,w.map.height),f.uniforms.radius.value=w.radius,e.setRenderTarget(w.map),e.clear(),e.renderBufferDirect(R,null,S,f,v,null)}function I(w,R,S,T){let H=null,N=S.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(N!==void 0)H=N;else if(H=S.isPointLight===!0?l:o,e.localClippingEnabled&&R.clipShadows===!0&&Array.isArray(R.clippingPlanes)&&R.clippingPlanes.length!==0||R.displacementMap&&R.displacementScale!==0||R.alphaMap&&R.alphaTest>0||R.map&&R.alphaTest>0||R.alphaToCoverage===!0){let B=H.uuid,$=R.uuid,C=h[B];C===void 0&&(C={},h[B]=C);let k=C[$];k===void 0&&(k=H.clone(),C[$]=k,R.addEventListener("dispose",b)),H=k}if(H.visible=R.visible,H.wireframe=R.wireframe,T===Da?H.side=R.shadowSide!==null?R.shadowSide:R.side:H.side=R.shadowSide!==null?R.shadowSide:d[R.side],H.alphaMap=R.alphaMap,H.alphaTest=R.alphaToCoverage===!0?.5:R.alphaTest,H.map=R.map,H.clipShadows=R.clipShadows,H.clippingPlanes=R.clippingPlanes,H.clipIntersection=R.clipIntersection,H.displacementMap=R.displacementMap,H.displacementScale=R.displacementScale,H.displacementBias=R.displacementBias,H.wireframeLinewidth=R.wireframeLinewidth,H.linewidth=R.linewidth,S.isPointLight===!0&&H.isMeshDistanceMaterial===!0){let B=e.properties.get(H);B.light=S}return H}function E(w,R,S,T,H){if(w.visible===!1)return;if(w.layers.test(R.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&H===Da)&&(!w.frustumCulled||w.intersectsFrustum(i))){w.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,w.matrixWorld);let B=t.update(w),$=w.material;if(Array.isArray($)){let C=B.groups;for(let k=0,ae=C.length;k<ae;k++){let z=C[k],ge=$[z.materialIndex];if(ge&&ge.visible){let Z=I(w,ge,T,H);w.onBeforeShadow(e,w,R,S,B,Z,z),e.renderBufferDirect(S,null,B,Z,w,z),w.onAfterShadow(e,w,R,S,B,Z,z)}}}else if($.visible){let C=I(w,$,T,H);w.onBeforeShadow(e,w,R,S,B,C,null),e.renderBufferDirect(S,null,B,C,w,null),w.onAfterShadow(e,w,R,S,B,C,null)}}let N=w.children;for(let B=0,$=N.length;B<$;B++)E(N[B],R,S,T,H)}function b(w){w.target.removeEventListener("dispose",b);for(let R in h){let S=h[R],T=w.target.uuid;T in S&&(S[T].dispose(),delete S[T])}}}function F0(e,t){function r(){let U=!1,ne=new bt,fe=null,Re=new bt(0,0,0,0);return{setMask:function(Ne){fe!==Ne&&!U&&(e.colorMask(Ne,Ne,Ne,Ne),fe=Ne)},setLocked:function(Ne){U=Ne},setClear:function(Ne,_e,Ce,qe,kt){kt===!0&&(Ne*=qe,_e*=qe,Ce*=qe),ne.set(Ne,_e,Ce,qe),Re.equals(ne)===!1&&(e.clearColor(Ne,_e,Ce,qe),Re.copy(ne))},reset:function(){U=!1,fe=null,Re.set(-1,0,0,0)}}}function i(){let U=!1,ne=!1,fe=null,Re=null,Ne=null;return{setReversed:function(_e){if(ne!==_e){let Ce=t.get("EXT_clip_control");_e?Ce.clipControlEXT(Ce.LOWER_LEFT_EXT,Ce.ZERO_TO_ONE_EXT):Ce.clipControlEXT(Ce.LOWER_LEFT_EXT,Ce.NEGATIVE_ONE_TO_ONE_EXT),ne=_e;let qe=Ne;Ne=null,this.setClear(qe)}},getReversed:function(){return ne},setTest:function(_e){_e?Se(e.DEPTH_TEST):Ue(e.DEPTH_TEST)},setMask:function(_e){fe!==_e&&!U&&(e.depthMask(_e),fe=_e)},setFunc:function(_e){if(ne&&(_e=Ld[_e]),Re!==_e){switch(_e){case Bs:e.depthFunc(e.NEVER);break;case ks:e.depthFunc(e.ALWAYS);break;case zs:e.depthFunc(e.LESS);break;case Fa:e.depthFunc(e.LEQUAL);break;case Vs:e.depthFunc(e.EQUAL);break;case Hs:e.depthFunc(e.GEQUAL);break;case Gs:e.depthFunc(e.GREATER);break;case Ws:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}Re=_e}},setLocked:function(_e){U=_e},setClear:function(_e){Ne!==_e&&(Ne=_e,ne&&(_e=1-_e),e.clearDepth(_e))},reset:function(){U=!1,fe=null,Re=null,Ne=null,ne=!1}}}function a(){let U=!1,ne=null,fe=null,Re=null,Ne=null,_e=null,Ce=null,qe=null,kt=null;return{setTest:function(ht){U||(ht?Se(e.STENCIL_TEST):Ue(e.STENCIL_TEST))},setMask:function(ht){ne!==ht&&!U&&(e.stencilMask(ht),ne=ht)},setFunc:function(ht,Vr,ai){(fe!==ht||Re!==Vr||Ne!==ai)&&(e.stencilFunc(ht,Vr,ai),fe=ht,Re=Vr,Ne=ai)},setOp:function(ht,Vr,ai){(_e!==ht||Ce!==Vr||qe!==ai)&&(e.stencilOp(ht,Vr,ai),_e=ht,Ce=Vr,qe=ai)},setLocked:function(ht){U=ht},setClear:function(ht){kt!==ht&&(e.clearStencil(ht),kt=ht)},reset:function(){U=!1,ne=null,fe=null,Re=null,Ne=null,_e=null,Ce=null,qe=null,kt=null}}}let n=new r,s=new i,o=new a,l=new WeakMap,h=new WeakMap,u={},d={},c={},f=new WeakMap,x=[],v=null,g=!1,p=null,y=null,I=null,E=null,b=null,w=null,R=null,S=new ot(0,0,0),T=0,H=!1,N=null,B=null,$=null,C=null,k=null,ae=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),z=!1,ge=0,Z=e.getParameter(e.VERSION);Z.indexOf("WebGL")!==-1?(ge=parseFloat(/^WebGL (\d)/.exec(Z)[1]),z=ge>=1):Z.indexOf("OpenGL ES")!==-1&&(ge=parseFloat(/^OpenGL ES (\d)/.exec(Z)[1]),z=ge>=2);let ee=null,ce={},He=e.getParameter(e.SCISSOR_BOX),Te=e.getParameter(e.VIEWPORT),$e=new bt().fromArray(He),ke=new bt().fromArray(Te);function Q(U,ne,fe,Re){let Ne=new Uint8Array(4),_e=e.createTexture();e.bindTexture(U,_e),e.texParameteri(U,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(U,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let Ce=0;Ce<fe;Ce++)U===e.TEXTURE_3D||U===e.TEXTURE_2D_ARRAY?e.texImage3D(ne,0,e.RGBA,1,1,Re,0,e.RGBA,e.UNSIGNED_BYTE,Ne):e.texImage2D(ne+Ce,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,Ne);return _e}let pe={};pe[e.TEXTURE_2D]=Q(e.TEXTURE_2D,e.TEXTURE_2D,1),pe[e.TEXTURE_CUBE_MAP]=Q(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),pe[e.TEXTURE_2D_ARRAY]=Q(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),pe[e.TEXTURE_3D]=Q(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),s.setClear(1),o.setClear(0),Se(e.DEPTH_TEST),s.setFunc(Fa),re(!1),se(Kl),Se(e.CULL_FACE),Ee(Gr);function Se(U){u[U]!==!0&&(e.enable(U),u[U]=!0)}function Ue(U){u[U]!==!1&&(e.disable(U),u[U]=!1)}function Ve(U,ne){return c[U]!==ne?(e.bindFramebuffer(U,ne),c[U]=ne,U===e.DRAW_FRAMEBUFFER&&(c[e.FRAMEBUFFER]=ne),U===e.FRAMEBUFFER&&(c[e.DRAW_FRAMEBUFFER]=ne),!0):!1}function Ae(U,ne){let fe=x,Re=!1;if(U){fe=f.get(ne),fe===void 0&&(fe=[],f.set(ne,fe));let Ne=U.textures;if(fe.length!==Ne.length||fe[0]!==e.COLOR_ATTACHMENT0){for(let _e=0,Ce=Ne.length;_e<Ce;_e++)fe[_e]=e.COLOR_ATTACHMENT0+_e;fe.length=Ne.length,Re=!0}}else fe[0]!==e.BACK&&(fe[0]=e.BACK,Re=!0);Re&&e.drawBuffers(fe)}function et(U){return v!==U?(e.useProgram(U),v=U,!0):!1}let Ke={[ki]:e.FUNC_ADD,[Ju]:e.FUNC_SUBTRACT,[Ku]:e.FUNC_REVERSE_SUBTRACT};Ke[Qu]=e.MIN,Ke[ed]=e.MAX;let le={[td]:e.ZERO,[rd]:e.ONE,[id]:e.SRC_COLOR,[rh]:e.SRC_ALPHA,[hd]:e.SRC_ALPHA_SATURATE,[od]:e.DST_COLOR,[nd]:e.DST_ALPHA,[ad]:e.ONE_MINUS_SRC_COLOR,[ih]:e.ONE_MINUS_SRC_ALPHA,[ld]:e.ONE_MINUS_DST_COLOR,[sd]:e.ONE_MINUS_DST_ALPHA,[cd]:e.CONSTANT_COLOR,[ud]:e.ONE_MINUS_CONSTANT_COLOR,[dd]:e.CONSTANT_ALPHA,[pd]:e.ONE_MINUS_CONSTANT_ALPHA};function Ee(U,ne,fe,Re,Ne,_e,Ce,qe,kt,ht){if(U===Gr){g===!0&&(Ue(e.BLEND),g=!1);return}if(g===!1&&(Se(e.BLEND),g=!0),U!==$u){if(U!==p||ht!==H){if((y!==ki||b!==ki)&&(e.blendEquation(e.FUNC_ADD),y=ki,b=ki),ht)switch(U){case Oa:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case Ql:e.blendFunc(e.ONE,e.ONE);break;case eh:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case th:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:Ye("WebGLState: Invalid blending: ",U);break}else switch(U){case Oa:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case Ql:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case eh:Ye("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case th:Ye("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ye("WebGLState: Invalid blending: ",U);break}I=null,E=null,w=null,R=null,S.set(0,0,0),T=0,p=U,H=ht}return}Ne=Ne||ne,_e=_e||fe,Ce=Ce||Re,(ne!==y||Ne!==b)&&(e.blendEquationSeparate(Ke[ne],Ke[Ne]),y=ne,b=Ne),(fe!==I||Re!==E||_e!==w||Ce!==R)&&(e.blendFuncSeparate(le[fe],le[Re],le[_e],le[Ce]),I=fe,E=Re,w=_e,R=Ce),(qe.equals(S)===!1||kt!==T)&&(e.blendColor(qe.r,qe.g,qe.b,kt),S.copy(qe),T=kt),p=U,H=!1}function te(U,ne){U.side===Sr?Ue(e.CULL_FACE):Se(e.CULL_FACE);let fe=U.side===Qt;ne&&(fe=!fe),re(fe),U.blending===Oa&&U.transparent===!1?Ee(Gr):Ee(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),s.setFunc(U.depthFunc),s.setTest(U.depthTest),s.setMask(U.depthWrite),n.setMask(U.colorWrite);let Re=U.stencilWrite;o.setTest(Re),Re&&(o.setMask(U.stencilWriteMask),o.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),o.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),he(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?Se(e.SAMPLE_ALPHA_TO_COVERAGE):Ue(e.SAMPLE_ALPHA_TO_COVERAGE)}function re(U){N!==U&&(U?e.frontFace(e.CW):e.frontFace(e.CCW),N=U)}function se(U){U!==qu?(Se(e.CULL_FACE),U!==B&&(U===Kl?e.cullFace(e.BACK):U===Yu?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))):Ue(e.CULL_FACE),B=U}function xe(U){U!==$&&(z&&e.lineWidth(U),$=U)}function he(U,ne,fe){U?(Se(e.POLYGON_OFFSET_FILL),(C!==ne||k!==fe)&&(C=ne,k=fe,s.getReversed()&&(ne=-ne),e.polygonOffset(ne,fe))):Ue(e.POLYGON_OFFSET_FILL)}function Me(U){U?Se(e.SCISSOR_TEST):Ue(e.SCISSOR_TEST)}function L(U){U===void 0&&(U=e.TEXTURE0+ae-1),ee!==U&&(e.activeTexture(U),ee=U)}function q(U,ne,fe){fe===void 0&&(ee===null?fe=e.TEXTURE0+ae-1:fe=ee);let Re=ce[fe];Re===void 0&&(Re={type:void 0,texture:void 0},ce[fe]=Re),(Re.type!==U||Re.texture!==ne)&&(ee!==fe&&(e.activeTexture(fe),ee=fe),e.bindTexture(U,ne||pe[U]),Re.type=U,Re.texture=ne)}function G(){let U=ce[ee];U!==void 0&&U.type!==void 0&&(e.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function J(){try{e.compressedTexImage2D(...arguments)}catch(U){Ye("WebGLState:",U)}}function _(){try{e.compressedTexImage3D(...arguments)}catch(U){Ye("WebGLState:",U)}}function m(){try{e.texSubImage2D(...arguments)}catch(U){Ye("WebGLState:",U)}}function A(){try{e.texSubImage3D(...arguments)}catch(U){Ye("WebGLState:",U)}}function D(){try{e.compressedTexSubImage2D(...arguments)}catch(U){Ye("WebGLState:",U)}}function j(){try{e.compressedTexSubImage3D(...arguments)}catch(U){Ye("WebGLState:",U)}}function me(){try{e.texStorage2D(...arguments)}catch(U){Ye("WebGLState:",U)}}function ue(){try{e.texStorage3D(...arguments)}catch(U){Ye("WebGLState:",U)}}function P(){try{e.texImage2D(...arguments)}catch(U){Ye("WebGLState:",U)}}function X(){try{e.texImage3D(...arguments)}catch(U){Ye("WebGLState:",U)}}function ie(U){return d[U]!==void 0?d[U]:e.getParameter(U)}function de(U,ne){d[U]!==ne&&(e.pixelStorei(U,ne),d[U]=ne)}function V(U){$e.equals(U)===!1&&(e.scissor(U.x,U.y,U.z,U.w),$e.copy(U))}function oe(U){ke.equals(U)===!1&&(e.viewport(U.x,U.y,U.z,U.w),ke.copy(U))}function ye(U,ne){let fe=h.get(ne);fe===void 0&&(fe=new WeakMap,h.set(ne,fe));let Re=fe.get(U);Re===void 0&&(Re=e.getUniformBlockIndex(ne,U.name),fe.set(U,Re))}function be(U,ne){let fe=h.get(ne).get(U);l.get(ne)!==fe&&(e.uniformBlockBinding(ne,fe,U.__bindingPointIndex),l.set(ne,fe))}function De(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),s.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},ee=null,ce={},c={},f=new WeakMap,x=[],v=null,g=!1,p=null,y=null,I=null,E=null,b=null,w=null,R=null,S=new ot(0,0,0),T=0,H=!1,N=null,B=null,$=null,C=null,k=null,$e.set(0,0,e.canvas.width,e.canvas.height),ke.set(0,0,e.canvas.width,e.canvas.height),n.reset(),s.reset(),o.reset()}return{buffers:{color:n,depth:s,stencil:o},enable:Se,disable:Ue,bindFramebuffer:Ve,drawBuffers:Ae,useProgram:et,setBlending:Ee,setMaterial:te,setFlipSided:re,setCullFace:se,setLineWidth:xe,setPolygonOffset:he,setScissorTest:Me,activeTexture:L,bindTexture:q,unbindTexture:G,compressedTexImage2D:J,compressedTexImage3D:_,texImage2D:P,texImage3D:X,pixelStorei:de,getParameter:ie,updateUBOMapping:ye,uniformBlockBinding:be,texStorage2D:me,texStorage3D:ue,texSubImage2D:m,texSubImage3D:A,compressedTexSubImage2D:D,compressedTexSubImage3D:j,scissor:V,viewport:oe,reset:De}}function B0(e,t,r,i,a,n,s){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new Ze,u=new WeakMap,d=new Set,c,f=new WeakMap,x=!1;try{x=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function v(_,m){return x?new OffscreenCanvas(_,m):kn("canvas")}function g(_,m,A){let D=1,j=J(_);if((j.width>A||j.height>A)&&(D=A/Math.max(j.width,j.height)),D<1)if(typeof HTMLImageElement<"u"&&_ instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&_ instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&_ instanceof ImageBitmap||typeof VideoFrame<"u"&&_ instanceof VideoFrame){let me=Math.floor(D*j.width),ue=Math.floor(D*j.height);c===void 0&&(c=v(me,ue));let P=m?v(me,ue):c;return P.width=me,P.height=ue,P.getContext("2d").drawImage(_,0,0,me,ue),je("WebGLRenderer: Texture has been resized from ("+j.width+"x"+j.height+") to ("+me+"x"+ue+")."),P}else return"data"in _&&je("WebGLRenderer: Image in DataTexture is too big ("+j.width+"x"+j.height+")."),_;return _}function p(_){return _.generateMipmaps}function y(_){e.generateMipmap(_)}function I(_){return _.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:_.isWebGL3DRenderTarget?e.TEXTURE_3D:_.isWebGLArrayRenderTarget||_.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function E(_,m,A,D,j,me=!1){if(_!==null){if(e[_]!==void 0)return e[_];je("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+_+"'")}let ue;D&&(ue=t.get("EXT_texture_norm16"),ue||je("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let P=m;if(m===e.RED&&(A===e.FLOAT&&(P=e.R32F),A===e.HALF_FLOAT&&(P=e.R16F),A===e.UNSIGNED_BYTE&&(P=e.R8),A===e.UNSIGNED_SHORT&&ue&&(P=ue.R16_EXT),A===e.SHORT&&ue&&(P=ue.R16_SNORM_EXT)),m===e.RED_INTEGER&&(A===e.UNSIGNED_BYTE&&(P=e.R8UI),A===e.UNSIGNED_SHORT&&(P=e.R16UI),A===e.UNSIGNED_INT&&(P=e.R32UI),A===e.BYTE&&(P=e.R8I),A===e.SHORT&&(P=e.R16I),A===e.INT&&(P=e.R32I)),m===e.RG&&(A===e.FLOAT&&(P=e.RG32F),A===e.HALF_FLOAT&&(P=e.RG16F),A===e.UNSIGNED_BYTE&&(P=e.RG8),A===e.UNSIGNED_SHORT&&ue&&(P=ue.RG16_EXT),A===e.SHORT&&ue&&(P=ue.RG16_SNORM_EXT)),m===e.RG_INTEGER&&(A===e.UNSIGNED_BYTE&&(P=e.RG8UI),A===e.UNSIGNED_SHORT&&(P=e.RG16UI),A===e.UNSIGNED_INT&&(P=e.RG32UI),A===e.BYTE&&(P=e.RG8I),A===e.SHORT&&(P=e.RG16I),A===e.INT&&(P=e.RG32I)),m===e.RGB_INTEGER&&(A===e.UNSIGNED_BYTE&&(P=e.RGB8UI),A===e.UNSIGNED_SHORT&&(P=e.RGB16UI),A===e.UNSIGNED_INT&&(P=e.RGB32UI),A===e.BYTE&&(P=e.RGB8I),A===e.SHORT&&(P=e.RGB16I),A===e.INT&&(P=e.RGB32I)),m===e.RGBA_INTEGER&&(A===e.UNSIGNED_BYTE&&(P=e.RGBA8UI),A===e.UNSIGNED_SHORT&&(P=e.RGBA16UI),A===e.UNSIGNED_INT&&(P=e.RGBA32UI),A===e.BYTE&&(P=e.RGBA8I),A===e.SHORT&&(P=e.RGBA16I),A===e.INT&&(P=e.RGBA32I)),m===e.RGB&&(A===e.UNSIGNED_SHORT&&ue&&(P=ue.RGB16_EXT),A===e.SHORT&&ue&&(P=ue.RGB16_SNORM_EXT),A===e.UNSIGNED_INT_5_9_9_9_REV&&(P=e.RGB9_E5),A===e.UNSIGNED_INT_10F_11F_11F_REV&&(P=e.R11F_G11F_B10F)),m===e.RGBA){let X=me?On:nt.getTransfer(j);A===e.FLOAT&&(P=e.RGBA32F),A===e.HALF_FLOAT&&(P=e.RGBA16F),A===e.UNSIGNED_BYTE&&(P=X===ct?e.SRGB8_ALPHA8:e.RGBA8),A===e.UNSIGNED_SHORT&&ue&&(P=ue.RGBA16_EXT),A===e.SHORT&&ue&&(P=ue.RGBA16_SNORM_EXT),A===e.UNSIGNED_SHORT_4_4_4_4&&(P=e.RGBA4),A===e.UNSIGNED_SHORT_5_5_5_1&&(P=e.RGB5_A1)}return(P===e.R16F||P===e.R32F||P===e.RG16F||P===e.RG32F||P===e.RGBA16F||P===e.RGBA32F)&&t.get("EXT_color_buffer_float"),P}function b(_,m){let A;return _?m===null||m===Ir||m===ka?A=e.DEPTH24_STENCIL8:m===pr?A=e.DEPTH32F_STENCIL8:m===Ba&&(A=e.DEPTH24_STENCIL8,je("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):m===null||m===Ir||m===ka?A=e.DEPTH_COMPONENT24:m===pr?A=e.DEPTH_COMPONENT32F:m===Ba&&(A=e.DEPTH_COMPONENT16),A}function w(_,m){return p(_)===!0||_.isFramebufferTexture&&_.minFilter!==It&&_.minFilter!==Ht?Math.log2(Math.max(m.width,m.height))+1:_.mipmaps!==void 0&&_.mipmaps.length>0?_.mipmaps.length:_.isCompressedTexture&&Array.isArray(_.image)?m.mipmaps.length:1}function R(_){let m=_.target;m.removeEventListener("dispose",R),T(m),m.isVideoTexture&&u.delete(m),m.isHTMLTexture&&d.delete(m)}function S(_){let m=_.target;m.removeEventListener("dispose",S),N(m)}function T(_){let m=i.get(_);if(m.__webglInit===void 0)return;let A=_.source,D=f.get(A);if(D){let j=D[m.__cacheKey];j.usedTimes--,j.usedTimes===0&&H(_),Object.keys(D).length===0&&f.delete(A)}i.remove(_)}function H(_){let m=i.get(_);e.deleteTexture(m.__webglTexture);let A=_.source,D=f.get(A);delete D[m.__cacheKey],s.memory.textures--}function N(_){let m=i.get(_);if(_.depthTexture&&(_.depthTexture.dispose(),i.remove(_.depthTexture)),_.isWebGLCubeRenderTarget)for(let D=0;D<6;D++){if(Array.isArray(m.__webglFramebuffer[D]))for(let j=0;j<m.__webglFramebuffer[D].length;j++)e.deleteFramebuffer(m.__webglFramebuffer[D][j]);else e.deleteFramebuffer(m.__webglFramebuffer[D]);m.__webglDepthbuffer&&e.deleteRenderbuffer(m.__webglDepthbuffer[D])}else{if(Array.isArray(m.__webglFramebuffer))for(let D=0;D<m.__webglFramebuffer.length;D++)e.deleteFramebuffer(m.__webglFramebuffer[D]);else e.deleteFramebuffer(m.__webglFramebuffer);if(m.__webglDepthbuffer&&e.deleteRenderbuffer(m.__webglDepthbuffer),m.__webglMultisampledFramebuffer&&e.deleteFramebuffer(m.__webglMultisampledFramebuffer),m.__webglColorRenderbuffer)for(let D=0;D<m.__webglColorRenderbuffer.length;D++)m.__webglColorRenderbuffer[D]&&e.deleteRenderbuffer(m.__webglColorRenderbuffer[D]);m.__webglDepthRenderbuffer&&e.deleteRenderbuffer(m.__webglDepthRenderbuffer)}let A=_.textures;for(let D=0,j=A.length;D<j;D++){let me=i.get(A[D]);me.__webglTexture&&(e.deleteTexture(me.__webglTexture),s.memory.textures--),i.remove(A[D])}i.remove(_)}let B=0;function $(){B=0}function C(){return B}function k(_){B=_}function ae(){let _=B;return _>=a.maxTextures&&je("WebGLTextures: Trying to use "+(_+1)+" texture units while this GPU supports only "+a.maxTextures),B+=1,_}function z(_){let m=[];return m.push(_.wrapS),m.push(_.wrapT),m.push(_.wrapR||0),m.push(_.magFilter),m.push(_.minFilter),m.push(_.anisotropy),m.push(_.internalFormat),m.push(_.format),m.push(_.type),m.push(_.generateMipmaps),m.push(_.premultiplyAlpha),m.push(_.flipY),m.push(_.unpackAlignment),m.push(_.colorSpace),m.join()}function ge(_,m){let A=i.get(_);if(_.isVideoTexture&&q(_),_.isRenderTargetTexture===!1&&_.isExternalTexture!==!0&&_.version>0&&A.__version!==_.version){let D=_.image;if(D===null)je("WebGLRenderer: Texture marked for update but no image data found.");else if(D.complete===!1)je("WebGLRenderer: Texture marked for update but image is incomplete");else{Ue(A,_,m);return}}else _.isExternalTexture&&(A.__webglTexture=_.sourceTexture?_.sourceTexture:null);r.bindTexture(e.TEXTURE_2D,A.__webglTexture,e.TEXTURE0+m)}function Z(_,m){let A=i.get(_);if(_.isRenderTargetTexture===!1&&_.version>0&&A.__version!==_.version){Ue(A,_,m);return}else _.isExternalTexture&&(A.__webglTexture=_.sourceTexture?_.sourceTexture:null);r.bindTexture(e.TEXTURE_2D_ARRAY,A.__webglTexture,e.TEXTURE0+m)}function ee(_,m){let A=i.get(_);if(_.isRenderTargetTexture===!1&&_.version>0&&A.__version!==_.version){Ue(A,_,m);return}r.bindTexture(e.TEXTURE_3D,A.__webglTexture,e.TEXTURE0+m)}function ce(_,m){let A=i.get(_);if(_.isCubeDepthTexture!==!0&&_.version>0&&A.__version!==_.version){Ve(A,_,m);return}r.bindTexture(e.TEXTURE_CUBE_MAP,A.__webglTexture,e.TEXTURE0+m)}let He={[qs]:e.REPEAT,[Wr]:e.CLAMP_TO_EDGE,[Ys]:e.MIRRORED_REPEAT},Te={[It]:e.NEAREST,[gd]:e.NEAREST_MIPMAP_NEAREST,[Rn]:e.NEAREST_MIPMAP_LINEAR,[Ht]:e.LINEAR,[Zs]:e.LINEAR_MIPMAP_NEAREST,[Ei]:e.LINEAR_MIPMAP_LINEAR},$e={[yd]:e.NEVER,[Td]:e.ALWAYS,[Sd]:e.LESS,[Oo]:e.LEQUAL,[Md]:e.EQUAL,[Fo]:e.GEQUAL,[Ed]:e.GREATER,[bd]:e.NOTEQUAL};function ke(_,m){if(m.type===pr&&t.has("OES_texture_float_linear")===!1&&(m.magFilter===Ht||m.magFilter===Zs||m.magFilter===Rn||m.magFilter===Ei||m.minFilter===Ht||m.minFilter===Zs||m.minFilter===Rn||m.minFilter===Ei)&&je("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),e.texParameteri(_,e.TEXTURE_WRAP_S,He[m.wrapS]),e.texParameteri(_,e.TEXTURE_WRAP_T,He[m.wrapT]),(_===e.TEXTURE_3D||_===e.TEXTURE_2D_ARRAY)&&e.texParameteri(_,e.TEXTURE_WRAP_R,He[m.wrapR]),e.texParameteri(_,e.TEXTURE_MAG_FILTER,Te[m.magFilter]),e.texParameteri(_,e.TEXTURE_MIN_FILTER,Te[m.minFilter]),m.compareFunction&&(e.texParameteri(_,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(_,e.TEXTURE_COMPARE_FUNC,$e[m.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(m.magFilter===It||m.minFilter!==Rn&&m.minFilter!==Ei||m.type===pr&&t.has("OES_texture_float_linear")===!1)return;if(m.anisotropy>1||i.get(m).__currentAnisotropy){let A=t.get("EXT_texture_filter_anisotropic");e.texParameterf(_,A.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(m.anisotropy,a.getMaxAnisotropy())),i.get(m).__currentAnisotropy=m.anisotropy}}}function Q(_,m){let A=!1;_.__webglInit===void 0&&(_.__webglInit=!0,m.addEventListener("dispose",R));let D=m.source,j=f.get(D);j===void 0&&(j={},f.set(D,j));let me=z(m);if(me!==_.__cacheKey){j[me]===void 0&&(j[me]={texture:e.createTexture(),usedTimes:0},s.memory.textures++,A=!0),j[me].usedTimes++;let ue=j[_.__cacheKey];ue!==void 0&&(j[_.__cacheKey].usedTimes--,ue.usedTimes===0&&H(m)),_.__cacheKey=me,_.__webglTexture=j[me].texture}return A}function pe(_,m,A){return Math.floor(Math.floor(_/A)/m)}function Se(_,m,A,D){let j=_.updateRanges;if(j.length===0)r.texSubImage2D(e.TEXTURE_2D,0,0,0,m.width,m.height,A,D,m.data);else{j.sort((ie,de)=>ie.start-de.start);let me=0;for(let ie=1;ie<j.length;ie++){let de=j[me],V=j[ie],oe=de.start+de.count,ye=pe(V.start,m.width,4),be=pe(de.start,m.width,4);V.start<=oe+1&&ye===be&&pe(V.start+V.count-1,m.width,4)===ye?de.count=Math.max(de.count,V.start+V.count-de.start):(++me,j[me]=V)}j.length=me+1;let ue=r.getParameter(e.UNPACK_ROW_LENGTH),P=r.getParameter(e.UNPACK_SKIP_PIXELS),X=r.getParameter(e.UNPACK_SKIP_ROWS);r.pixelStorei(e.UNPACK_ROW_LENGTH,m.width);for(let ie=0,de=j.length;ie<de;ie++){let V=j[ie],oe=Math.floor(V.start/4),ye=Math.ceil(V.count/4),be=oe%m.width,De=Math.floor(oe/m.width),U=ye;r.pixelStorei(e.UNPACK_SKIP_PIXELS,be),r.pixelStorei(e.UNPACK_SKIP_ROWS,De),r.texSubImage2D(e.TEXTURE_2D,0,be,De,U,1,A,D,m.data)}_.clearUpdateRanges(),r.pixelStorei(e.UNPACK_ROW_LENGTH,ue),r.pixelStorei(e.UNPACK_SKIP_PIXELS,P),r.pixelStorei(e.UNPACK_SKIP_ROWS,X)}}function Ue(_,m,A){let D=e.TEXTURE_2D;(m.isDataArrayTexture||m.isCompressedArrayTexture)&&(D=e.TEXTURE_2D_ARRAY),m.isData3DTexture&&(D=e.TEXTURE_3D);let j=Q(_,m),me=m.source;r.bindTexture(D,_.__webglTexture,e.TEXTURE0+A);let ue=i.get(me);if(me.version!==ue.__version||j===!0){if(r.activeTexture(e.TEXTURE0+A),!(typeof ImageBitmap<"u"&&m.image instanceof ImageBitmap)){let ne=nt.getPrimaries(nt.workingColorSpace),fe=m.colorSpace===ni?null:nt.getPrimaries(m.colorSpace),Re=m.colorSpace===ni||ne===fe?e.NONE:e.BROWSER_DEFAULT_WEBGL;r.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,m.flipY),r.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,m.premultiplyAlpha),r.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,Re)}r.pixelStorei(e.UNPACK_ALIGNMENT,m.unpackAlignment);let P=g(m.image,!1,a.maxTextureSize);P=G(m,P);let X=n.convert(m.format,m.colorSpace),ie=n.convert(m.type),de=E(m.internalFormat,X,ie,m.normalized,m.colorSpace,m.isVideoTexture);ke(D,m);let V,oe=m.mipmaps,ye=m.isVideoTexture!==!0,be=ue.__version===void 0||j===!0,De=me.dataReady,U=w(m,P);if(m.isDepthTexture)de=b(m.format===bi,m.type),be&&(ye?r.texStorage2D(e.TEXTURE_2D,1,de,P.width,P.height):r.texImage2D(e.TEXTURE_2D,0,de,P.width,P.height,0,X,ie,null));else if(m.isDataTexture)if(oe.length>0){ye&&be&&r.texStorage2D(e.TEXTURE_2D,U,de,oe[0].width,oe[0].height);for(let ne=0,fe=oe.length;ne<fe;ne++)V=oe[ne],ye?De&&r.texSubImage2D(e.TEXTURE_2D,ne,0,0,V.width,V.height,X,ie,V.data):r.texImage2D(e.TEXTURE_2D,ne,de,V.width,V.height,0,X,ie,V.data);m.generateMipmaps=!1}else ye?(be&&r.texStorage2D(e.TEXTURE_2D,U,de,P.width,P.height),De&&Se(m,P,X,ie)):r.texImage2D(e.TEXTURE_2D,0,de,P.width,P.height,0,X,ie,P.data);else if(m.isCompressedTexture)if(m.isCompressedArrayTexture){ye&&be&&r.texStorage3D(e.TEXTURE_2D_ARRAY,U,de,oe[0].width,oe[0].height,P.depth);for(let ne=0,fe=oe.length;ne<fe;ne++)if(V=oe[ne],m.format!==or)if(X!==null)if(ye){if(De)if(m.layerUpdates.size>0){let Re=Sc(V.width,V.height,m.format,m.type);for(let Ne of m.layerUpdates){let _e=V.data.subarray(Ne*Re/V.data.BYTES_PER_ELEMENT,(Ne+1)*Re/V.data.BYTES_PER_ELEMENT);r.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,ne,0,0,Ne,V.width,V.height,1,X,_e)}}else r.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,ne,0,0,0,V.width,V.height,P.depth,X,V.data)}else r.compressedTexImage3D(e.TEXTURE_2D_ARRAY,ne,de,V.width,V.height,P.depth,0,V.data,0,0);else je("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ye?De&&r.texSubImage3D(e.TEXTURE_2D_ARRAY,ne,0,0,0,V.width,V.height,P.depth,X,ie,V.data):r.texImage3D(e.TEXTURE_2D_ARRAY,ne,de,V.width,V.height,P.depth,0,X,ie,V.data);m.layerUpdates.size>0&&m.clearLayerUpdates()}else{ye&&be&&r.texStorage2D(e.TEXTURE_2D,U,de,oe[0].width,oe[0].height);for(let ne=0,fe=oe.length;ne<fe;ne++)V=oe[ne],m.format!==or?X!==null?ye?De&&r.compressedTexSubImage2D(e.TEXTURE_2D,ne,0,0,V.width,V.height,X,V.data):r.compressedTexImage2D(e.TEXTURE_2D,ne,de,V.width,V.height,0,V.data):je("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ye?De&&r.texSubImage2D(e.TEXTURE_2D,ne,0,0,V.width,V.height,X,ie,V.data):r.texImage2D(e.TEXTURE_2D,ne,de,V.width,V.height,0,X,ie,V.data)}else if(m.isDataArrayTexture)if(ye){if(be&&r.texStorage3D(e.TEXTURE_2D_ARRAY,U,de,P.width,P.height,P.depth),De)if(m.layerUpdates.size>0){let ne=Sc(P.width,P.height,m.format,m.type);for(let fe of m.layerUpdates){let Re=P.data.subarray(fe*ne/P.data.BYTES_PER_ELEMENT,(fe+1)*ne/P.data.BYTES_PER_ELEMENT);r.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,fe,P.width,P.height,1,X,ie,Re)}m.clearLayerUpdates()}else r.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,P.width,P.height,P.depth,X,ie,P.data)}else r.texImage3D(e.TEXTURE_2D_ARRAY,0,de,P.width,P.height,P.depth,0,X,ie,P.data);else if(m.isData3DTexture)ye?(be&&r.texStorage3D(e.TEXTURE_3D,U,de,P.width,P.height,P.depth),De&&r.texSubImage3D(e.TEXTURE_3D,0,0,0,0,P.width,P.height,P.depth,X,ie,P.data)):r.texImage3D(e.TEXTURE_3D,0,de,P.width,P.height,P.depth,0,X,ie,P.data);else if(m.isFramebufferTexture){if(be)if(ye)r.texStorage2D(e.TEXTURE_2D,U,de,P.width,P.height);else{let ne=P.width,fe=P.height;for(let Re=0;Re<U;Re++)r.texImage2D(e.TEXTURE_2D,Re,de,ne,fe,0,X,ie,null),ne>>=1,fe>>=1}}else if(m.isHTMLTexture){if("texElementImage2D"in e){let ne=e.canvas;if(ne.hasAttribute("layoutsubtree")||ne.setAttribute("layoutsubtree","true"),P.parentNode!==ne){ne.appendChild(P),d.add(m),ne.onpaint=fe=>{let Re=fe.changedElements;for(let Ne of d)Re.includes(Ne.image)&&(Ne.needsUpdate=!0)},ne.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,P);else{let fe=e.RGBA,Re=e.RGBA,Ne=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,fe,Re,Ne,P)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(oe.length>0){if(ye&&be){let ne=J(oe[0]);r.texStorage2D(e.TEXTURE_2D,U,de,ne.width,ne.height)}for(let ne=0,fe=oe.length;ne<fe;ne++)V=oe[ne],ye?De&&r.texSubImage2D(e.TEXTURE_2D,ne,0,0,X,ie,V):r.texImage2D(e.TEXTURE_2D,ne,de,X,ie,V);m.generateMipmaps=!1}else if(ye){if(be){let ne=J(P);r.texStorage2D(e.TEXTURE_2D,U,de,ne.width,ne.height)}De&&r.texSubImage2D(e.TEXTURE_2D,0,0,0,X,ie,P)}else r.texImage2D(e.TEXTURE_2D,0,de,X,ie,P);p(m)&&y(D),ue.__version=me.version,m.onUpdate&&m.onUpdate(m)}_.__version=m.version}function Ve(_,m,A){if(m.image.length!==6)return;let D=Q(_,m),j=m.source;r.bindTexture(e.TEXTURE_CUBE_MAP,_.__webglTexture,e.TEXTURE0+A);let me=i.get(j);if(j.version!==me.__version||D===!0){r.activeTexture(e.TEXTURE0+A);let ue=nt.getPrimaries(nt.workingColorSpace),P=m.colorSpace===ni?null:nt.getPrimaries(m.colorSpace),X=m.colorSpace===ni||ue===P?e.NONE:e.BROWSER_DEFAULT_WEBGL;r.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,m.flipY),r.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,m.premultiplyAlpha),r.pixelStorei(e.UNPACK_ALIGNMENT,m.unpackAlignment),r.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,X);let ie=m.isCompressedTexture||m.image[0].isCompressedTexture,de=m.image[0]&&m.image[0].isDataTexture,V=[];for(let _e=0;_e<6;_e++)!ie&&!de?V[_e]=g(m.image[_e],!0,a.maxCubemapSize):V[_e]=de?m.image[_e].image:m.image[_e],V[_e]=G(m,V[_e]);let oe=V[0],ye=n.convert(m.format,m.colorSpace),be=n.convert(m.type),De=E(m.internalFormat,ye,be,m.normalized,m.colorSpace),U=m.isVideoTexture!==!0,ne=me.__version===void 0||D===!0,fe=j.dataReady,Re=w(m,oe);ke(e.TEXTURE_CUBE_MAP,m);let Ne;if(ie){U&&ne&&r.texStorage2D(e.TEXTURE_CUBE_MAP,Re,De,oe.width,oe.height);for(let _e=0;_e<6;_e++){Ne=V[_e].mipmaps;for(let Ce=0;Ce<Ne.length;Ce++){let qe=Ne[Ce];m.format!==or?ye!==null?U?fe&&r.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Ce,0,0,qe.width,qe.height,ye,qe.data):r.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Ce,De,qe.width,qe.height,0,qe.data):je("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):U?fe&&r.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Ce,0,0,qe.width,qe.height,ye,be,qe.data):r.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Ce,De,qe.width,qe.height,0,ye,be,qe.data)}}}else{if(Ne=m.mipmaps,U&&ne){Ne.length>0&&Re++;let _e=J(V[0]);r.texStorage2D(e.TEXTURE_CUBE_MAP,Re,De,_e.width,_e.height)}for(let _e=0;_e<6;_e++)if(de){U?fe&&r.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,0,0,V[_e].width,V[_e].height,ye,be,V[_e].data):r.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,De,V[_e].width,V[_e].height,0,ye,be,V[_e].data);for(let Ce=0;Ce<Ne.length;Ce++){let qe=Ne[Ce].image[_e].image;U?fe&&r.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Ce+1,0,0,qe.width,qe.height,ye,be,qe.data):r.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Ce+1,De,qe.width,qe.height,0,ye,be,qe.data)}}else{U?fe&&r.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,0,0,ye,be,V[_e]):r.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,De,ye,be,V[_e]);for(let Ce=0;Ce<Ne.length;Ce++){let qe=Ne[Ce];U?fe&&r.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Ce+1,0,0,ye,be,qe.image[_e]):r.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Ce+1,De,ye,be,qe.image[_e])}}}p(m)&&y(e.TEXTURE_CUBE_MAP),me.__version=j.version,m.onUpdate&&m.onUpdate(m)}_.__version=m.version}function Ae(_,m,A,D,j,me){let ue=n.convert(A.format,A.colorSpace),P=n.convert(A.type),X=E(A.internalFormat,ue,P,A.normalized,A.colorSpace),ie=i.get(m),de=i.get(A);if(de.__renderTarget=m,!ie.__hasExternalTextures){let V=Math.max(1,m.width>>me),oe=Math.max(1,m.height>>me);j===e.TEXTURE_3D||j===e.TEXTURE_2D_ARRAY?r.texImage3D(j,me,X,V,oe,m.depth,0,ue,P,null):r.texImage2D(j,me,X,V,oe,0,ue,P,null)}r.bindFramebuffer(e.FRAMEBUFFER,_),L(m)?o.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,D,j,de.__webglTexture,0,Me(m)):(j===e.TEXTURE_2D||j>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&j<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,D,j,de.__webglTexture,me),r.bindFramebuffer(e.FRAMEBUFFER,null)}function et(_,m,A){if(e.bindRenderbuffer(e.RENDERBUFFER,_),m.depthBuffer){let D=m.depthTexture,j=D&&D.isDepthTexture?D.type:null,me=b(m.stencilBuffer,j),ue=m.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;L(m)?o.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Me(m),me,m.width,m.height):A?e.renderbufferStorageMultisample(e.RENDERBUFFER,Me(m),me,m.width,m.height):e.renderbufferStorage(e.RENDERBUFFER,me,m.width,m.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,ue,e.RENDERBUFFER,_)}else{let D=m.textures;for(let j=0;j<D.length;j++){let me=D[j],ue=n.convert(me.format,me.colorSpace),P=n.convert(me.type),X=E(me.internalFormat,ue,P,me.normalized,me.colorSpace);L(m)?o.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Me(m),X,m.width,m.height):A?e.renderbufferStorageMultisample(e.RENDERBUFFER,Me(m),X,m.width,m.height):e.renderbufferStorage(e.RENDERBUFFER,X,m.width,m.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function Ke(_,m,A){let D=m.isWebGLCubeRenderTarget===!0;if(r.bindFramebuffer(e.FRAMEBUFFER,_),!(m.depthTexture&&m.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let j=i.get(m.depthTexture);if(j.__renderTarget=m,(!j.__webglTexture||m.depthTexture.image.width!==m.width||m.depthTexture.image.height!==m.height)&&(m.depthTexture.image.width=m.width,m.depthTexture.image.height=m.height,m.depthTexture.needsUpdate=!0),D){if(j.__webglInit===void 0&&(j.__webglInit=!0,m.depthTexture.addEventListener("dispose",R)),j.__webglTexture===void 0){j.__webglTexture=e.createTexture(),r.bindTexture(e.TEXTURE_CUBE_MAP,j.__webglTexture),ke(e.TEXTURE_CUBE_MAP,m.depthTexture);let ie=n.convert(m.depthTexture.format),de=n.convert(m.depthTexture.type),V;m.depthTexture.format===jr?V=e.DEPTH_COMPONENT24:m.depthTexture.format===bi&&(V=e.DEPTH24_STENCIL8);for(let oe=0;oe<6;oe++)e.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+oe,0,V,m.width,m.height,0,ie,de,null)}}else ge(m.depthTexture,0);let me=j.__webglTexture,ue=Me(m),P=D?e.TEXTURE_CUBE_MAP_POSITIVE_X+A:e.TEXTURE_2D,X=m.depthTexture.format===bi?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(m.depthTexture.format===jr)L(m)?o.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,X,P,me,0,ue):e.framebufferTexture2D(e.FRAMEBUFFER,X,P,me,0);else if(m.depthTexture.format===bi)L(m)?o.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,X,P,me,0,ue):e.framebufferTexture2D(e.FRAMEBUFFER,X,P,me,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function le(_){let m=i.get(_),A=_.isWebGLCubeRenderTarget===!0;if(m.__boundDepthTexture!==_.depthTexture){let D=_.depthTexture;if(m.__depthDisposeCallback&&m.__depthDisposeCallback(),D){let j=()=>{delete m.__boundDepthTexture,delete m.__depthDisposeCallback,D.removeEventListener("dispose",j)};D.addEventListener("dispose",j),m.__depthDisposeCallback=j}m.__boundDepthTexture=D}if(_.depthTexture&&!m.__autoAllocateDepthBuffer)if(A)for(let D=0;D<6;D++)Ke(m.__webglFramebuffer[D],_,D);else{let D=_.texture.mipmaps;D&&D.length>0?Ke(m.__webglFramebuffer[0],_,0):Ke(m.__webglFramebuffer,_,0)}else if(A){m.__webglDepthbuffer=[];for(let D=0;D<6;D++)if(r.bindFramebuffer(e.FRAMEBUFFER,m.__webglFramebuffer[D]),m.__webglDepthbuffer[D]===void 0)m.__webglDepthbuffer[D]=e.createRenderbuffer(),et(m.__webglDepthbuffer[D],_,!1);else{let j=_.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,me=m.__webglDepthbuffer[D];e.bindRenderbuffer(e.RENDERBUFFER,me),e.framebufferRenderbuffer(e.FRAMEBUFFER,j,e.RENDERBUFFER,me)}}else{let D=_.texture.mipmaps;if(D&&D.length>0?r.bindFramebuffer(e.FRAMEBUFFER,m.__webglFramebuffer[0]):r.bindFramebuffer(e.FRAMEBUFFER,m.__webglFramebuffer),m.__webglDepthbuffer===void 0)m.__webglDepthbuffer=e.createRenderbuffer(),et(m.__webglDepthbuffer,_,!1);else{let j=_.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,me=m.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,me),e.framebufferRenderbuffer(e.FRAMEBUFFER,j,e.RENDERBUFFER,me)}}r.bindFramebuffer(e.FRAMEBUFFER,null)}function Ee(_,m,A){let D=i.get(_);m!==void 0&&Ae(D.__webglFramebuffer,_,_.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),A!==void 0&&le(_)}function te(_){let m=_.texture,A=i.get(_),D=i.get(m);_.addEventListener("dispose",S);let j=_.textures,me=_.isWebGLCubeRenderTarget===!0,ue=j.length>1;if(ue||(D.__webglTexture===void 0&&(D.__webglTexture=e.createTexture()),D.__version=m.version,s.memory.textures++),me){A.__webglFramebuffer=[];for(let P=0;P<6;P++)if(m.mipmaps&&m.mipmaps.length>0){A.__webglFramebuffer[P]=[];for(let X=0;X<m.mipmaps.length;X++)A.__webglFramebuffer[P][X]=e.createFramebuffer()}else A.__webglFramebuffer[P]=e.createFramebuffer()}else{if(m.mipmaps&&m.mipmaps.length>0){A.__webglFramebuffer=[];for(let P=0;P<m.mipmaps.length;P++)A.__webglFramebuffer[P]=e.createFramebuffer()}else A.__webglFramebuffer=e.createFramebuffer();if(ue)for(let P=0,X=j.length;P<X;P++){let ie=i.get(j[P]);ie.__webglTexture===void 0&&(ie.__webglTexture=e.createTexture(),s.memory.textures++)}if(_.samples>0&&L(_)===!1){A.__webglMultisampledFramebuffer=e.createFramebuffer(),A.__webglColorRenderbuffer=[],r.bindFramebuffer(e.FRAMEBUFFER,A.__webglMultisampledFramebuffer);for(let P=0;P<j.length;P++){let X=j[P];A.__webglColorRenderbuffer[P]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,A.__webglColorRenderbuffer[P]);let ie=n.convert(X.format,X.colorSpace),de=n.convert(X.type),V=E(X.internalFormat,ie,de,X.normalized,X.colorSpace,_.isXRRenderTarget===!0),oe=Me(_);e.renderbufferStorageMultisample(e.RENDERBUFFER,oe,V,_.width,_.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+P,e.RENDERBUFFER,A.__webglColorRenderbuffer[P])}e.bindRenderbuffer(e.RENDERBUFFER,null),_.depthBuffer&&(A.__webglDepthRenderbuffer=e.createRenderbuffer(),et(A.__webglDepthRenderbuffer,_,!0)),r.bindFramebuffer(e.FRAMEBUFFER,null)}}if(me){r.bindTexture(e.TEXTURE_CUBE_MAP,D.__webglTexture),ke(e.TEXTURE_CUBE_MAP,m);for(let P=0;P<6;P++)if(m.mipmaps&&m.mipmaps.length>0)for(let X=0;X<m.mipmaps.length;X++)Ae(A.__webglFramebuffer[P][X],_,m,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+P,X);else Ae(A.__webglFramebuffer[P],_,m,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+P,0);p(m)&&y(e.TEXTURE_CUBE_MAP),r.unbindTexture()}else if(ue){for(let P=0,X=j.length;P<X;P++){let ie=j[P],de=i.get(ie),V=e.TEXTURE_2D;(_.isWebGL3DRenderTarget||_.isWebGLArrayRenderTarget)&&(V=_.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),r.bindTexture(V,de.__webglTexture),ke(V,ie),Ae(A.__webglFramebuffer,_,ie,e.COLOR_ATTACHMENT0+P,V,0),p(ie)&&y(V)}r.unbindTexture()}else{let P=e.TEXTURE_2D;if((_.isWebGL3DRenderTarget||_.isWebGLArrayRenderTarget)&&(P=_.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),r.bindTexture(P,D.__webglTexture),ke(P,m),m.mipmaps&&m.mipmaps.length>0)for(let X=0;X<m.mipmaps.length;X++)Ae(A.__webglFramebuffer[X],_,m,e.COLOR_ATTACHMENT0,P,X);else Ae(A.__webglFramebuffer,_,m,e.COLOR_ATTACHMENT0,P,0);p(m)&&y(P),r.unbindTexture()}_.depthBuffer&&le(_)}function re(_){let m=_.textures;for(let A=0,D=m.length;A<D;A++){let j=m[A];if(p(j)){let me=I(_),ue=i.get(j).__webglTexture;r.bindTexture(me,ue),y(me),r.unbindTexture()}}}let se=[],xe=[];function he(_){if(_.samples>0){if(L(_)===!1){let m=_.textures,A=_.width,D=_.height,j=e.COLOR_BUFFER_BIT,me=_.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,ue=i.get(_),P=m.length>1;if(P)for(let ie=0;ie<m.length;ie++)r.bindFramebuffer(e.FRAMEBUFFER,ue.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+ie,e.RENDERBUFFER,null),r.bindFramebuffer(e.FRAMEBUFFER,ue.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+ie,e.TEXTURE_2D,null,0);r.bindFramebuffer(e.READ_FRAMEBUFFER,ue.__webglMultisampledFramebuffer);let X=_.texture.mipmaps;X&&X.length>0?r.bindFramebuffer(e.DRAW_FRAMEBUFFER,ue.__webglFramebuffer[0]):r.bindFramebuffer(e.DRAW_FRAMEBUFFER,ue.__webglFramebuffer);for(let ie=0;ie<m.length;ie++){if(_.resolveDepthBuffer&&(_.depthBuffer&&(j|=e.DEPTH_BUFFER_BIT),_.stencilBuffer&&_.resolveStencilBuffer&&(j|=e.STENCIL_BUFFER_BIT)),P){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,ue.__webglColorRenderbuffer[ie]);let de=i.get(m[ie]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,de,0)}e.blitFramebuffer(0,0,A,D,0,0,A,D,j,e.NEAREST),l===!0&&(se.length=0,xe.length=0,se.push(e.COLOR_ATTACHMENT0+ie),_.depthBuffer&&_.storeMultisampledDepthBuffer===!1&&(se.push(me),xe.push(me),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,xe)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,se))}if(r.bindFramebuffer(e.READ_FRAMEBUFFER,null),r.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),P)for(let ie=0;ie<m.length;ie++){r.bindFramebuffer(e.FRAMEBUFFER,ue.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+ie,e.RENDERBUFFER,ue.__webglColorRenderbuffer[ie]);let de=i.get(m[ie]).__webglTexture;r.bindFramebuffer(e.FRAMEBUFFER,ue.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+ie,e.TEXTURE_2D,de,0)}r.bindFramebuffer(e.DRAW_FRAMEBUFFER,ue.__webglMultisampledFramebuffer)}else if(_.depthBuffer&&_.storeMultisampledDepthBuffer===!1&&l){let m=_.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[m])}}}function Me(_){return Math.min(a.maxSamples,_.samples)}function L(_){let m=i.get(_);return _.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&m.__useRenderToTexture!==!1}function q(_){let m=s.render.frame;u.get(_)!==m&&(u.set(_,m),_.update())}function G(_,m){let A=_.colorSpace,D=_.format,j=_.type;return _.isCompressedTexture===!0||_.isVideoTexture===!0||A!==Vi&&A!==ni&&(nt.getTransfer(A)===ct?(D!==or||j!==dr)&&je("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ye("WebGLTextures: Unsupported texture color space:",A)),m}function J(_){return typeof HTMLImageElement<"u"&&_ instanceof HTMLImageElement?(h.width=_.naturalWidth||_.width,h.height=_.naturalHeight||_.height):typeof VideoFrame<"u"&&_ instanceof VideoFrame?(h.width=_.displayWidth,h.height=_.displayHeight):(h.width=_.width,h.height=_.height),h}this.allocateTextureUnit=ae,this.resetTextureUnits=$,this.getTextureUnits=C,this.setTextureUnits=k,this.setTexture2D=ge,this.setTexture2DArray=Z,this.setTexture3D=ee,this.setTextureCube=ce,this.rebindTextures=Ee,this.setupRenderTarget=te,this.updateRenderTargetMipmap=re,this.updateMultisampleRenderTarget=he,this.setupDepthRenderbuffer=le,this.setupFrameBufferTexture=Ae,this.useMultisampledRTT=L,this.isReversedDepthBuffer=function(){return r.buffers.depth.getReversed()}}function k0(e,t){function r(i,a=ni){let n,s=nt.getTransfer(a);if(i===dr)return e.UNSIGNED_BYTE;if(i===Js)return e.UNSIGNED_SHORT_4_4_4_4;if(i===Ks)return e.UNSIGNED_SHORT_5_5_5_1;if(i===mh)return e.UNSIGNED_INT_5_9_9_9_REV;if(i===gh)return e.UNSIGNED_INT_10F_11F_11F_REV;if(i===ph)return e.BYTE;if(i===fh)return e.SHORT;if(i===Ba)return e.UNSIGNED_SHORT;if(i===$s)return e.INT;if(i===Ir)return e.UNSIGNED_INT;if(i===pr)return e.FLOAT;if(i===Nr)return e.HALF_FLOAT;if(i===_h)return e.ALPHA;if(i===vh)return e.RGB;if(i===or)return e.RGBA;if(i===jr)return e.DEPTH_COMPONENT;if(i===bi)return e.DEPTH_STENCIL;if(i===xh)return e.RED;if(i===Qs)return e.RED_INTEGER;if(i===Ti)return e.RG;if(i===eo)return e.RG_INTEGER;if(i===to)return e.RGBA_INTEGER;if(i===Cn||i===Pn||i===Ln||i===In)if(s===ct)if(n=t.get("WEBGL_compressed_texture_s3tc_srgb"),n!==null){if(i===Cn)return n.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Pn)return n.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Ln)return n.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===In)return n.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(n=t.get("WEBGL_compressed_texture_s3tc"),n!==null){if(i===Cn)return n.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Pn)return n.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Ln)return n.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===In)return n.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===ro||i===io||i===ao||i===no)if(n=t.get("WEBGL_compressed_texture_pvrtc"),n!==null){if(i===ro)return n.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===io)return n.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===ao)return n.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===no)return n.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===so||i===oo||i===lo||i===ho||i===co||i===Nn||i===uo)if(n=t.get("WEBGL_compressed_texture_etc"),n!==null){if(i===so||i===oo)return s===ct?n.COMPRESSED_SRGB8_ETC2:n.COMPRESSED_RGB8_ETC2;if(i===lo)return s===ct?n.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:n.COMPRESSED_RGBA8_ETC2_EAC;if(i===ho)return n.COMPRESSED_R11_EAC;if(i===co)return n.COMPRESSED_SIGNED_R11_EAC;if(i===Nn)return n.COMPRESSED_RG11_EAC;if(i===uo)return n.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===po||i===fo||i===mo||i===go||i===_o||i===vo||i===xo||i===yo||i===So||i===Mo||i===Eo||i===bo||i===To||i===wo)if(n=t.get("WEBGL_compressed_texture_astc"),n!==null){if(i===po)return s===ct?n.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:n.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===fo)return s===ct?n.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:n.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===mo)return s===ct?n.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:n.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===go)return s===ct?n.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:n.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===_o)return s===ct?n.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:n.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===vo)return s===ct?n.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:n.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===xo)return s===ct?n.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:n.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===yo)return s===ct?n.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:n.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===So)return s===ct?n.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:n.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Mo)return s===ct?n.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:n.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Eo)return s===ct?n.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:n.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===bo)return s===ct?n.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:n.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===To)return s===ct?n.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:n.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===wo)return s===ct?n.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:n.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Ao||i===Ro||i===Co)if(n=t.get("EXT_texture_compression_bptc"),n!==null){if(i===Ao)return s===ct?n.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:n.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Ro)return n.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Co)return n.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Po||i===Lo||i===Un||i===Io)if(n=t.get("EXT_texture_compression_rgtc"),n!==null){if(i===Po)return n.COMPRESSED_RED_RGTC1_EXT;if(i===Lo)return n.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Un)return n.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Io)return n.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===ka?e.UNSIGNED_INT_24_8:e[i]!==void 0?e[i]:null}return{convert:r}}var z0=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,V0=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,H0=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let r=new oc(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=r}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,r=new cr({vertexShader:z0,fragmentShader:V0,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Zt(new lc(20,20),r)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},G0=class extends si{constructor(e,t){super();let r=this,i=null,a=1,n=null,s="local-floor",o=1,l=null,h=null,u=null,d=null,c=null,f=null,x=typeof XRWebGLBinding<"u",v=new H0,g={},p=t.getContextAttributes(),y=null,I=null,E=[],b=[],w=new Ze,R=null,S=null,T=new _r;T.viewport=new bt;let H=new _r;H.viewport=new bt;let N=[T,H],B=new zp,$=null,C=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Q){let pe=E[Q];return pe===void 0&&(pe=new qo,E[Q]=pe),pe.getTargetRaySpace()},this.getControllerGrip=function(Q){let pe=E[Q];return pe===void 0&&(pe=new qo,E[Q]=pe),pe.getGripSpace()},this.getHand=function(Q){let pe=E[Q];return pe===void 0&&(pe=new qo,E[Q]=pe),pe.getHandSpace()};function k(Q){let pe=b.indexOf(Q.inputSource);if(pe===-1)return;let Se=E[pe];Se!==void 0&&(Se.update(Q.inputSource,Q.frame,l||n),Se.dispatchEvent({type:Q.type,data:Q.inputSource}))}function ae(){i.removeEventListener("select",k),i.removeEventListener("selectstart",k),i.removeEventListener("selectend",k),i.removeEventListener("squeeze",k),i.removeEventListener("squeezestart",k),i.removeEventListener("squeezeend",k),i.removeEventListener("end",ae),i.removeEventListener("inputsourceschange",z);for(let Q=0;Q<E.length;Q++){let pe=b[Q];pe!==null&&(b[Q]=null,E[Q].disconnect(pe))}$=null,C=null,v.reset();for(let Q in g)delete g[Q];if(e.setRenderTarget(y),c=null,d=null,u=null,i=null,I=null,ke.stop(),r.isPresenting=!1,e.setPixelRatio(R),e.setSize(w.width,w.height,!1),S!==null){let Q=S.camera;Q.fov=S.fov,Q.zoom=S.zoom,Q.updateProjectionMatrix(),S=null}r.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Q){a=Q,r.isPresenting===!0&&je("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Q){s=Q,r.isPresenting===!0&&je("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||n},this.setReferenceSpace=function(Q){l=Q},this.getBaseLayer=function(){return d!==null?d:c},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(i,t)),u},this.getFrame=function(){return f},this.getSession=function(){return i},this.setSession=async function(Q){if(i=Q,i!==null){if(y=e.getRenderTarget(),i.addEventListener("select",k),i.addEventListener("selectstart",k),i.addEventListener("selectend",k),i.addEventListener("squeeze",k),i.addEventListener("squeezestart",k),i.addEventListener("squeezeend",k),i.addEventListener("end",ae),i.addEventListener("inputsourceschange",z),p.xrCompatible!==!0&&await t.makeXRCompatible(),R=e.getPixelRatio(),e.getSize(w),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let pe=null,Se=null,Ue=null;p.depth&&(Ue=p.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,pe=p.stencil?bi:jr,Se=p.stencil?ka:Ir);let Ve={colorFormat:t.RGBA8,depthFormat:Ue,scaleFactor:a};u=this.getBinding(),d=u.createProjectionLayer(Ve),i.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),I=new mr(d.textureWidth,d.textureHeight,{format:or,type:dr,depthTexture:new Ka(d.textureWidth,d.textureHeight,Se,void 0,void 0,void 0,void 0,void 0,void 0,pe),stencilBuffer:p.stencil,colorSpace:e.outputColorSpace,samples:p.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let pe={antialias:p.antialias,alpha:!0,depth:p.depth,stencil:p.stencil,framebufferScaleFactor:a};c=new XRWebGLLayer(i,t,pe),i.updateRenderState({baseLayer:c}),e.setPixelRatio(1),e.setSize(c.framebufferWidth,c.framebufferHeight,!1),I=new mr(c.framebufferWidth,c.framebufferHeight,{format:or,type:dr,colorSpace:e.outputColorSpace,stencilBuffer:p.stencil,resolveDepthBuffer:c.ignoreDepthValues===!1,resolveStencilBuffer:c.ignoreDepthValues===!1,storeMultisampledDepthBuffer:c.ignoreDepthValues===!1,storeMultisampledStencilBuffer:c.ignoreDepthValues===!1})}I.isXRRenderTarget=!0,this.setFoveation(o),l=null,n=await i.requestReferenceSpace(s),ke.setContext(i),ke.start(),r.isPresenting=!0,r.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function z(Q){for(let pe=0;pe<Q.removed.length;pe++){let Se=Q.removed[pe],Ue=b.indexOf(Se);Ue>=0&&(b[Ue]=null,E[Ue].disconnect(Se))}for(let pe=0;pe<Q.added.length;pe++){let Se=Q.added[pe],Ue=b.indexOf(Se);if(Ue===-1){for(let Ae=0;Ae<E.length;Ae++)if(Ae>=b.length){b.push(Se),Ue=Ae;break}else if(b[Ae]===null){b[Ae]=Se,Ue=Ae;break}if(Ue===-1)break}let Ve=E[Ue];Ve&&Ve.connect(Se)}}let ge=new O,Z=new O;function ee(Q,pe,Se){ge.setFromMatrixPosition(pe.matrixWorld),Z.setFromMatrixPosition(Se.matrixWorld);let Ue=ge.distanceTo(Z),Ve=pe.projectionMatrix.elements,Ae=Se.projectionMatrix.elements,et=Ve[14]/(Ve[10]-1),Ke=Ve[14]/(Ve[10]+1),le=(Ve[9]+1)/Ve[5],Ee=(Ve[9]-1)/Ve[5],te=(Ve[8]-1)/Ve[0],re=(Ae[8]+1)/Ae[0],se=et*te,xe=et*re,he=Ue/(-te+re),Me=he*-te;if(pe.matrixWorld.decompose(Q.position,Q.quaternion,Q.scale),Q.translateX(Me),Q.translateZ(he),Q.matrixWorld.compose(Q.position,Q.quaternion,Q.scale),Q.matrixWorldInverse.copy(Q.matrixWorld).invert(),Ve[10]===-1)Q.projectionMatrix.copy(pe.projectionMatrix),Q.projectionMatrixInverse.copy(pe.projectionMatrixInverse);else{let L=et+he,q=Ke+he,G=se-Me,J=xe+(Ue-Me),_=le*Ke/q*L,m=Ee*Ke/q*L;Q.projectionMatrix.makePerspective(G,J,_,m,L,q),Q.projectionMatrixInverse.copy(Q.projectionMatrix).invert()}}function ce(Q,pe){pe===null?Q.matrixWorld.copy(Q.matrix):Q.matrixWorld.multiplyMatrices(pe.matrixWorld,Q.matrix),Q.matrixWorldInverse.copy(Q.matrixWorld).invert()}this.updateCamera=function(Q){if(i===null)return;let pe=Q.near,Se=Q.far;v.texture!==null&&(v.depthNear>0&&(pe=v.depthNear),v.depthFar>0&&(Se=v.depthFar)),B.near=H.near=T.near=pe,B.far=H.far=T.far=Se,($!==B.near||C!==B.far)&&(i.updateRenderState({depthNear:B.near,depthFar:B.far}),$=B.near,C=B.far),B.layers.mask=Q.layers.mask|6,T.layers.mask=B.layers.mask&-5,H.layers.mask=B.layers.mask&-3;let Ue=Q.parent,Ve=B.cameras;ce(B,Ue);for(let Ae=0;Ae<Ve.length;Ae++)ce(Ve[Ae],Ue);Ve.length===2?ee(B,T,H):B.projectionMatrix.copy(T.projectionMatrix),S===null&&Q.isPerspectiveCamera&&(S={camera:Q,fov:Q.fov,zoom:Q.zoom}),He(Q,B,Ue)};function He(Q,pe,Se){Se===null?Q.matrix.copy(pe.matrixWorld):(Q.matrix.copy(Se.matrixWorld),Q.matrix.invert(),Q.matrix.multiply(pe.matrixWorld)),Q.matrix.decompose(Q.position,Q.quaternion,Q.scale),Q.updateMatrixWorld(!0),Q.projectionMatrix.copy(pe.projectionMatrix),Q.projectionMatrixInverse.copy(pe.projectionMatrixInverse),Q.isPerspectiveCamera&&(Q.fov=Va*2*Math.atan(1/Q.projectionMatrix.elements[5]),Q.zoom=1)}this.getCamera=function(){return B},this.getFoveation=function(){if(!(d===null&&c===null))return o},this.setFoveation=function(Q){o=Q,d!==null&&(d.fixedFoveation=Q),c!==null&&c.fixedFoveation!==void 0&&(c.fixedFoveation=Q)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(B)},this.getCameraTexture=function(Q){return g[Q]};let Te=null;function $e(Q,pe){if(h=pe.getViewerPose(l||n),f=pe,h!==null){let Se=h.views;c!==null&&(e.setRenderTargetFramebuffer(I,c.framebuffer),e.setRenderTarget(I));let Ue=!1;Se.length!==B.cameras.length&&(B.cameras.length=0,Ue=!0);for(let Ae=0;Ae<Se.length;Ae++){let et=Se[Ae],Ke=null;if(c!==null)Ke=c.getViewport(et);else{let Ee=u.getViewSubImage(d,et);Ke=Ee.viewport,Ae===0&&(e.setRenderTargetTextures(I,Ee.colorTexture,Ee.depthStencilTexture),e.setRenderTarget(I))}let le=N[Ae];le===void 0&&(le=new _r,le.layers.enable(Ae),le.viewport=new bt,N[Ae]=le),le.matrix.fromArray(et.transform.matrix),le.matrix.decompose(le.position,le.quaternion,le.scale),le.projectionMatrix.fromArray(et.projectionMatrix),le.projectionMatrixInverse.copy(le.projectionMatrix).invert(),le.viewport.set(Ke.x,Ke.y,Ke.width,Ke.height),Ae===0&&(B.matrix.copy(le.matrix),B.matrix.decompose(B.position,B.quaternion,B.scale)),Ue===!0&&B.cameras.push(le)}let Ve=i.enabledFeatures;if(Ve&&Ve.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&x){u=r.getBinding();let Ae=u.getDepthInformation(Se[0]);Ae&&Ae.isValid&&Ae.texture&&v.init(Ae,i.renderState)}if(Ve&&Ve.includes("camera-access")&&x){e.state.unbindTexture(),u=r.getBinding();for(let Ae=0;Ae<Se.length;Ae++){let et=Se[Ae].camera;if(et){let Ke=g[et];Ke||(Ke=new oc,g[et]=Ke);let le=u.getCameraImage(et);Ke.sourceTexture=le}}}}for(let Se=0;Se<E.length;Se++){let Ue=b[Se],Ve=E[Se];Ue!==null&&Ve!==void 0&&Ve.update(Ue,pe,l||n)}Te&&Te(Q,pe),pe.detectedPlanes&&r.dispatchEvent({type:"planesdetected",data:pe}),f=null}let ke=new Mc;ke.setAnimationLoop($e),this.setAnimationLoop=function(Q){Te=Q},this.dispose=function(){}}},W0=new We,Jc=new Je;Jc.set(-1,0,0,0,1,0,0,0,1);function j0(e,t){function r(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function i(g,p){p.color.getRGB(g.fogColor.value,cc(e)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function a(g,p,y,I,E){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?n(g,p):p.isMeshLambertMaterial?(n(g,p),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(n(g,p),d(g,p)):p.isMeshPhongMaterial?(n(g,p),u(g,p),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(n(g,p),c(g,p),p.isMeshPhysicalMaterial&&f(g,p,E)):p.isMeshMatcapMaterial?(n(g,p),x(g,p)):p.isMeshDepthMaterial?n(g,p):p.isMeshDistanceMaterial?(n(g,p),v(g,p)):p.isMeshNormalMaterial?n(g,p):p.isLineBasicMaterial?(s(g,p),p.isLineDashedMaterial&&o(g,p)):p.isPointsMaterial?l(g,p,y,I):p.isSpriteMaterial?h(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function n(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,r(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,r(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,r(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===Qt&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,r(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===Qt&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,r(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,r(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,r(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);let y=t.get(p),I=y.envMap,E=y.envMapRotation;I&&(g.envMap.value=I,g.envMapRotation.value.setFromMatrix4(W0.makeRotationFromEuler(E)).transpose(),I.isCubeTexture&&I.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(Jc),g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap&&(g.lightMap.value=p.lightMap,g.lightMapIntensity.value=p.lightMapIntensity,r(p.lightMap,g.lightMapTransform)),p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,r(p.aoMap,g.aoMapTransform))}function s(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,r(p.map,g.mapTransform))}function o(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function l(g,p,y,I){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*y,g.scale.value=I*.5,p.map&&(g.map.value=p.map,r(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,r(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function h(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,r(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,r(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function u(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function d(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function c(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,r(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,r(p.roughnessMap,g.roughnessMapTransform)),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function f(g,p,y){g.ior.value=p.ior,p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,r(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,r(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,r(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,r(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,r(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Qt&&g.clearcoatNormalScale.value.negate())),p.dispersion>0&&(g.dispersion.value=p.dispersion),p.retroreflectivity>0&&(g.retroreflectivity.value=p.retroreflectivity),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,r(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,r(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=y.texture,g.transmissionSamplerSize.value.set(y.width,y.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,r(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,r(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,r(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,r(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,r(p.specularIntensityMap,g.specularIntensityMapTransform))}function x(g,p){p.matcap&&(g.matcap.value=p.matcap)}function v(g,p){let y=t.get(p).light;g.referencePosition.value.setFromMatrixPosition(y.matrixWorld),g.nearDistance.value=y.shadow.camera.near,g.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:a}}function X0(e,t,r,i){let a={},n={},s=[],o=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function l(E,b){let w=b.program;i.uniformBlockBinding(E,w)}function h(E,b){let w=a[E.id];w===void 0&&(g(E),w=u(E),a[E.id]=w,E.addEventListener("dispose",y));let R=b.program;i.updateUBOMapping(E,R);let S=t.render.frame;n[E.id]!==S&&(c(E),n[E.id]=S)}function u(E){let b=d();E.__bindingPointIndex=b;let w=e.createBuffer(),R=E.__size,S=E.usage;return e.bindBuffer(e.UNIFORM_BUFFER,w),e.bufferData(e.UNIFORM_BUFFER,R,S),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,b,w),w}function d(){for(let E=0;E<o;E++)if(s.indexOf(E)===-1)return s.push(E),E;return Ye("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function c(E){let b=a[E.id],w=E.uniforms,R=E.__cache;e.bindBuffer(e.UNIFORM_BUFFER,b);for(let S=0,T=w.length;S<T;S++){let H=w[S];if(Array.isArray(H))for(let N=0,B=H.length;N<B;N++)f(H[N],S,N,R);else f(H,S,0,R)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function f(E,b,w,R){if(v(E,b,w,R)===!0){let S=E.__offset,T=E.value;if(Array.isArray(T)){let H=0;for(let N=0;N<T.length;N++){let B=T[N],$=p(B);x(B,E.__data,H),typeof B!="number"&&typeof B!="boolean"&&!B.isMatrix3&&!ArrayBuffer.isView(B)&&(H+=$.storage/Float32Array.BYTES_PER_ELEMENT)}}else x(T,E.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,S,E.__data)}}function x(E,b,w){typeof E=="number"||typeof E=="boolean"?b[0]=E:E.isMatrix3?(b[0]=E.elements[0],b[1]=E.elements[1],b[2]=E.elements[2],b[3]=0,b[4]=E.elements[3],b[5]=E.elements[4],b[6]=E.elements[5],b[7]=0,b[8]=E.elements[6],b[9]=E.elements[7],b[10]=E.elements[8],b[11]=0):ArrayBuffer.isView(E)?b.set(new E.constructor(E.buffer,E.byteOffset,b.length)):E.toArray(b,w)}function v(E,b,w,R){let S=E.value,T=b+"_"+w;if(R[T]===void 0)return typeof S=="number"||typeof S=="boolean"?R[T]=S:ArrayBuffer.isView(S)?R[T]=S.slice():R[T]=S.clone(),!0;{let H=R[T];if(typeof S=="number"||typeof S=="boolean"){if(H!==S)return R[T]=S,!0}else{if(ArrayBuffer.isView(S))return!0;if(H.equals(S)===!1)return H.copy(S),!0}}return!1}function g(E){let b=E.uniforms,w=0,R=16;for(let T=0,H=b.length;T<H;T++){let N=Array.isArray(b[T])?b[T]:[b[T]];for(let B=0,$=N.length;B<$;B++){let C=N[B],k=Array.isArray(C.value)?C.value:[C.value];for(let ae=0,z=k.length;ae<z;ae++){let ge=k[ae],Z=p(ge),ee=w%R,ce=ee%Z.boundary,He=ee+ce;w+=ce,He!==0&&R-He<Z.storage&&(w+=R-He),C.__data=new Float32Array(Z.storage/Float32Array.BYTES_PER_ELEMENT),C.__offset=w,w+=Z.storage}}}let S=w%R;return S>0&&(w+=R-S),E.__size=w,E.__cache={},this}function p(E){let b={boundary:0,storage:0};return typeof E=="number"||typeof E=="boolean"?(b.boundary=4,b.storage=4):E.isVector2?(b.boundary=8,b.storage=8):E.isVector3||E.isColor?(b.boundary=16,b.storage=12):E.isVector4?(b.boundary=16,b.storage=16):E.isMatrix3?(b.boundary=48,b.storage=48):E.isMatrix4?(b.boundary=64,b.storage=64):E.isTexture?je("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(E)?(b.boundary=16,b.storage=E.byteLength):je("WebGLRenderer: Unsupported uniform value type.",E),b}function y(E){let b=E.target;b.removeEventListener("dispose",y);let w=s.indexOf(b.__bindingPointIndex);s.splice(w,1),e.deleteBuffer(a[b.id]),delete a[b.id],delete n[b.id]}function I(){for(let E in a)e.deleteBuffer(a[E]);s=[],a={},n={}}return{bind:l,update:h,dispose:I}}var q0=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Br=null;function Y0(){return Br===null&&(Br=new $h(q0,16,16,Ti,Nr),Br.name="DFG_LUT",Br.minFilter=Ht,Br.magFilter=Ht,Br.wrapS=Wr,Br.wrapT=Wr,Br.generateMipmaps=!1,Br.needsUpdate=!0),Br}var Z0=class{constructor(e={}){let{canvas:t=Cd(),context:r=null,depth:i=!0,stencil:a=!1,alpha:n=!1,antialias:s=!1,premultipliedAlpha:o=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:c=dr}=e;this.isWebGLRenderer=!0;let f;if(r!==null){if(typeof WebGLRenderingContext<"u"&&r instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=r.getContextAttributes().alpha}else f=n;let x=c,v=new Set([to,eo,Qs]),g=new Set([dr,Ir,Ba,ka,Js,Ks]),p=new Uint32Array(4),y=new Int32Array(4),I=new O,E=null,b=null,w=[],R=[],S=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Lr,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,H=!1,N=null,B=null,$=null,C=null;this._outputColorSpace=fr;let k=0,ae=0,z=null,ge=-1,Z=null,ee=new bt,ce=new bt,He=null,Te=new ot(0),$e=0,ke=t.width,Q=t.height,pe=1,Se=null,Ue=null,Ve=new bt(0,0,ke,Q),Ae=new bt(0,0,ke,Q),et=!1,Ke=new Jh,le=!1,Ee=!1,te=new We,re=new O,se=new bt,xe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},he=!1;function Me(){return z===null?pe:1}let L=r;function q(M,F){return t.getContext(M,F)}let G,J,_,m,A,D,j,me,ue,P,X,ie,de,V,oe,ye,be,De,U,ne,fe,Re,Ne;try{let M={alpha:!0,depth:i,stencil:a,antialias:s,premultipliedAlpha:o,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine","three.js r186"),t.addEventListener("webglcontextlost",qe,!1),t.addEventListener("webglcontextrestored",kt,!1),t.addEventListener("webglcontextcreationerror",ht,!1),L===null){let F="webgl2";if(L=q(F,M),L===null)throw q(F)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}_e()}catch(M){throw t.removeEventListener("webglcontextlost",qe,!1),t.removeEventListener("webglcontextrestored",kt,!1),t.removeEventListener("webglcontextcreationerror",ht,!1),Ye("WebGLRenderer: "+M.message),M}function _e(){G=new Yg(L),G.init(),fe=new k0(L,G),J=new Bg(L,G,e,fe),_=new F0(L,G),J.reversedDepthBuffer&&d&&_.buffers.depth.setReversed(!0),B=L.createFramebuffer(),$=L.createFramebuffer(),C=L.createFramebuffer(),m=new Jg(L),A=new E0,D=new B0(L,G,_,A,J,fe,m),j=new qg(T),me=new Kp(L),Re=new Og(L,me),ue=new Zg(L,me,m,Re),P=new Qg(L,ue,me,Re,m),De=new Kg(L,J,D),oe=new kg(A),X=new M0(T,j,G,J,Re,oe),ie=new j0(T,A),de=new T0,V=new L0(G),be=new Dg(T,j,_,P,f,o),ye=new O0(T,P,J),Ne=new X0(L,m,J,_),U=new Fg(L,G,m),ne=new $g(L,G,m),m.programs=X.programs,T.capabilities=J,T.extensions=G,T.properties=A,T.renderLists=de,T.shadowMap=ye,T.state=_,T.info=m}x!==dr&&(S=new t_(x,t.width,t.height,s,i,a));let Ce=new G0(T,L);this.xr=Ce,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){let M=G.get("WEBGL_lose_context");M&&M.loseContext()},this.forceContextRestore=function(){let M=G.get("WEBGL_lose_context");M&&M.restoreContext()},this.getPixelRatio=function(){return pe},this.setPixelRatio=function(M){M!==void 0&&(pe=M,this.setSize(ke,Q,!1))},this.getSize=function(M){return M.set(ke,Q)},this.setSize=function(M,F,K=!0){if(Ce.isPresenting){je("WebGLRenderer: Can't change size while VR device is presenting.");return}ke=M,Q=F,t.width=Math.floor(M*pe),t.height=Math.floor(F*pe),K===!0&&(t.style.width=M+"px",t.style.height=F+"px"),S!==null&&S.setSize(t.width,t.height),this.setViewport(0,0,M,F)},this.getDrawingBufferSize=function(M){return M.set(ke*pe,Q*pe).floor()},this.setDrawingBufferSize=function(M,F,K){ke=M,Q=F,pe=K,t.width=Math.floor(M*K),t.height=Math.floor(F*K),this.setViewport(0,0,M,F)},this.setEffects=function(M){if(x===dr){Ye("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(M){for(let F=0;F<M.length;F++)if(M[F].isOutputPass===!0){je("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}S.setEffects(M||[])},this.getCurrentViewport=function(M){return M.copy(ee)},this.getViewport=function(M){return M.copy(Ve)},this.setViewport=function(M,F,K,Y){M.isVector4?Ve.set(M.x,M.y,M.z,M.w):Ve.set(M,F,K,Y),_.viewport(ee.copy(Ve).multiplyScalar(pe).round())},this.getScissor=function(M){return M.copy(Ae)},this.setScissor=function(M,F,K,Y){M.isVector4?Ae.set(M.x,M.y,M.z,M.w):Ae.set(M,F,K,Y),_.scissor(ce.copy(Ae).multiplyScalar(pe).round())},this.getScissorTest=function(){return et},this.setScissorTest=function(M){_.setScissorTest(et=M)},this.setOpaqueSort=function(M){Se=M},this.setTransparentSort=function(M){Ue=M},this.getClearColor=function(M){return M.copy(be.getClearColor())},this.setClearColor=function(){be.setClearColor(...arguments)},this.getClearAlpha=function(){return be.getClearAlpha()},this.setClearAlpha=function(){be.setClearAlpha(...arguments)},this.clear=function(M=!0,F=!0,K=!0){let Y=0;if(M){let W=!1;if(z!==null){let we=z.texture.format;W=v.has(we)}if(W){let we=z.texture.type,Ie=g.has(we),Oe=be.getClearColor(),Be=be.getClearAlpha(),Xe=Oe.r,it=Oe.g,st=Oe.b;Ie?(p[0]=Xe,p[1]=it,p[2]=st,p[3]=Be,L.clearBufferuiv(L.COLOR,0,p)):(y[0]=Xe,y[1]=it,y[2]=st,y[3]=Be,L.clearBufferiv(L.COLOR,0,y))}else Y|=L.COLOR_BUFFER_BIT}F&&(Y|=L.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),K&&(Y|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),Y!==0&&L.clear(Y)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(M){M.setRenderer(this),N=M},this.dispose=function(){t.removeEventListener("webglcontextlost",qe,!1),t.removeEventListener("webglcontextrestored",kt,!1),t.removeEventListener("webglcontextcreationerror",ht,!1),be.dispose(),de.dispose(),V.dispose(),A.dispose(),j.dispose(),P.dispose(),Re.dispose(),Ne.dispose(),X.dispose(),Ce.dispose(),Ce.removeEventListener("sessionstart",Uu),Ce.removeEventListener("sessionend",Du),Di.stop()};function qe(M){M.preventDefault(),Ah("WebGLRenderer: Context Lost."),H=!0}function kt(){Ah("WebGLRenderer: Context Restored."),H=!1;let M=m.autoReset,F=ye.enabled,K=ye.autoUpdate,Y=ye.needsUpdate,W=ye.type;_e(),m.autoReset=M,ye.enabled=F,ye.autoUpdate=K,ye.needsUpdate=Y,ye.type=W}function ht(M){Ye("WebGLRenderer: A WebGL context could not be created. Reason: ",M.statusMessage)}function Vr(M){let F=M.target;F.removeEventListener("dispose",Vr),ai(F)}function ai(M){Zv(M),A.remove(M)}function Zv(M){let F=A.get(M).programs;F!==void 0&&(F.forEach(function(K){X.releaseProgram(K)}),M.isShaderMaterial&&X.releaseShaderCache(M))}this.renderBufferDirect=function(M,F,K,Y,W,we){F===null&&(F=xe);let Ie=W.isMesh&&W.matrixWorld.determinantAffine()<0,Oe=Kv(M,F,K,Y,W);_.setMaterial(Y,Ie);let Be=K.index,Xe=1;if(Y.wireframe===!0){if(Be=ue.getWireframeAttribute(K),Be===void 0)return;Xe=2}let it=K.drawRange,st=K.attributes.position,Ge=it.start*Xe,dt=(it.start+it.count)*Xe;we!==null&&(Ge=Math.max(Ge,we.start*Xe),dt=Math.min(dt,(we.start+we.count)*Xe)),Be!==null?(Ge=Math.max(Ge,0),dt=Math.min(dt,Be.count)):st!=null&&(Ge=Math.max(Ge,0),dt=Math.min(dt,st.count));let Lt=dt-Ge;if(Lt<0||Lt===1/0)return;Re.setup(W,Y,Oe,K,Be);let mt,gt=U;if(Be!==null&&(mt=me.get(Be),gt=ne,gt.setIndex(mt)),W.isMesh)Y.wireframe===!0?(_.setLineWidth(Y.wireframeLinewidth*Me()),gt.setMode(L.LINES)):gt.setMode(L.TRIANGLES);else if(W.isLine){let Et=Y.linewidth;Et===void 0&&(Et=1),_.setLineWidth(Et*Me()),W.isLineSegments?gt.setMode(L.LINES):W.isLineLoop?gt.setMode(L.LINE_LOOP):gt.setMode(L.LINE_STRIP)}else W.isPoints?gt.setMode(L.POINTS):W.isSprite&&gt.setMode(L.TRIANGLES);if(W.isBatchedMesh)if(G.get("WEBGL_multi_draw"))gt.renderMultiDraw(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount);else{let Et=W._multiDrawStarts,ze=W._multiDrawCounts,Kt=W._multiDrawCount,Oi=Be?me.get(Be).bytesPerElement:1,yr=A.get(Y).currentProgram.getUniforms();for(let Hr=0;Hr<Kt;Hr++)yr.setValue(L,"_gl_DrawID",Hr),gt.render(Et[Hr]/Oi,ze[Hr])}else if(W.isInstancedMesh)gt.renderInstances(Ge,Lt,W.count);else if(K.isInstancedBufferGeometry){let Et=K._maxInstanceCount!==void 0?K._maxInstanceCount:1/0,ze=Math.min(K.instanceCount,Et);gt.renderInstances(Ge,Lt,ze)}else gt.render(Ge,Lt)};function Nu(M,F,K,Y){N!==null&&M.isNodeMaterial&&N.setObject(Y,M),le===!0&&oe.setState(M,K,!1),M.transparent===!0&&M.side===Sr&&M.forceSinglePass===!1?(M.side=Qt,M.needsUpdate=!0,Ds(M,F,Y),M.side=Si,M.needsUpdate=!0,Ds(M,F,Y),M.side=Sr):Ds(M,F,Y)}this.compile=function(M,F,K=null){K===null&&(K=M),N!==null&&N.renderStart(M,F,K),b=V.get(K),b.init(F),R.push(b),K.traverseVisible(function(W){W.isLight&&W.layers.test(F.layers)&&(b.pushLight(W),W.castShadow&&b.pushShadow(W))}),M!==K&&M.traverseVisible(function(W){W.isLight&&W.layers.test(F.layers)&&(b.pushLight(W),W.castShadow&&b.pushShadow(W))}),b.setupLights(),N!==null&&N.updateLights(b.state.lightsArray),Ee=this.localClippingEnabled,le=oe.init(this.clippingPlanes,Ee),le===!0&&oe.setGlobalState(this.clippingPlanes,F),N!==null&&ye.render(b.state.shadowsArray,K,F);let Y=new Set;return M.traverse(function(W){if(!(W.isMesh||W.isPoints||W.isLine||W.isSprite))return;let we=W.material;if(we)if(Array.isArray(we))for(let Ie=0;Ie<we.length;Ie++){let Oe=we[Ie];Nu(Oe,K,F,W),Y.add(Oe)}else Nu(we,K,F,W),Y.add(we)}),b=R.pop(),N!==null&&N.renderEnd(),Y},this.compileAsync=function(M,F,K=null){let Y=this.compile(M,F,K);return new Promise(W=>{function we(){if(Y.forEach(function(Ie){let Oe=A.get(Ie).currentProgram;(Oe===void 0||Oe.isReady())&&Y.delete(Ie)}),Y.size===0){W(M);return}setTimeout(we,10)}G.get("KHR_parallel_shader_compile")!==null?we():setTimeout(we,10)})};let $l=null;function $v(M){$l&&$l(M)}function Uu(){Di.stop()}function Du(){Di.start()}let Di=new Mc;Di.setAnimationLoop($v),typeof self<"u"&&Di.setContext(self),this.setAnimationLoop=function(M){$l=M,Ce.setAnimationLoop(M),M===null?Di.stop():Di.start()},Ce.addEventListener("sessionstart",Uu),Ce.addEventListener("sessionend",Du),this.render=function(M,F){if(F!==void 0&&F.isCamera!==!0){Ye("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(H===!0)return;N!==null&&N.renderStart(M,F);let K=Ce.enabled===!0&&Ce.isPresenting===!0,Y=S!==null&&(z===null||K)&&S.begin(T,z);if(M.matrixWorldAutoUpdate===!0&&M.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),Ce.enabled===!0&&Ce.isPresenting===!0&&(S===null||S.isCompositing()===!1)&&(Ce.cameraAutoUpdate===!0&&Ce.updateCamera(F),F=Ce.getCamera()),M.isScene===!0&&M.onBeforeRender(T,M,F,z),b=V.get(M,R.length),b.init(F),b.state.textureUnits=D.getTextureUnits(),R.push(b),te.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),Ke.setFromProjectionMatrix(te,Ur,F.reversedDepth),Ee=this.localClippingEnabled,le=oe.init(this.clippingPlanes,Ee),E=de.get(M,w.length),E.init(),w.push(E),Ce.enabled===!0&&Ce.isPresenting===!0){let we=T.xr.getDepthSensingMesh();we!==null&&Jl(we,F,-1/0,T.sortObjects)}Jl(M,F,0,T.sortObjects),E.finish(),N!==null&&N.updateLights(b.state.lightsArray),T.sortObjects===!0&&E.sort(Se,Ue),he=Ce.enabled===!1||Ce.isPresenting===!1||Ce.hasDepthSensing()===!1,he&&be.addToRenderList(E,M),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),le===!0&&oe.beginShadows();let W=b.state.shadowsArray;if(ye.render(W,M,F),le===!0&&oe.endShadows(),(Y&&S.hasRenderPass())===!1){let we=E.opaque,Ie=E.transmissive;if(b.setupLights(),F.isArrayCamera){let Oe=F.cameras;if(Ie.length>0)for(let Be=0,Xe=Oe.length;Be<Xe;Be++){let it=Oe[Be];Fu(we,Ie,M,it)}he&&be.render(M);for(let Be=0,Xe=Oe.length;Be<Xe;Be++){let it=Oe[Be];Ou(E,M,it,it.viewport)}}else Ie.length>0&&Fu(we,Ie,M,F),he&&be.render(M),Ou(E,M,F)}z!==null&&ae===0&&(D.updateMultisampleRenderTarget(z),D.updateRenderTargetMipmap(z)),Y&&S.end(T),M.isScene===!0&&M.onAfterRender(T,M,F),Re.resetDefaultState(),ge=-1,Z=null,R.pop(),R.length>0?(b=R[R.length-1],D.setTextureUnits(b.state.textureUnits),le===!0&&oe.setGlobalState(T.clippingPlanes,b.state.camera)):b=null,w.pop(),w.length>0?E=w[w.length-1]:E=null,N!==null&&N.renderEnd()};function Jl(M,F,K,Y){if(M.visible===!1)return;if(M.layers.test(F.layers)){if(M.isGroup)K=M.renderOrder;else if(M.isLOD)M.autoUpdate===!0&&M.update(F);else if(M.isLightProbeGrid)b.pushLightProbeGrid(M);else if(M.isLight)b.pushLight(M),M.castShadow&&b.pushShadow(M);else if(M.isSprite){if(!M.frustumCulled||M.intersectsFrustum(Ke)){Y&&se.setFromMatrixPosition(M.matrixWorld).applyMatrix4(te);let we=P.update(M),Ie=M.material;Ie.visible&&E.push(M,we,Ie,K,se.z,null,F)}}else if((M.isMesh||M.isLine||M.isPoints)&&(!M.frustumCulled||M.intersectsFrustum(Ke))){let we=P.update(M),Ie=M.material;if(Y&&(M.boundingSphere!==void 0?(M.boundingSphere===null&&M.computeBoundingSphere(),se.copy(M.boundingSphere.center)):(we.boundingSphere===null&&we.computeBoundingSphere(),se.copy(we.boundingSphere.center)),se.applyMatrix4(M.matrixWorld).applyMatrix4(te)),Array.isArray(Ie)){let Oe=we.groups;for(let Be=0,Xe=Oe.length;Be<Xe;Be++){let it=Oe[Be],st=Ie[it.materialIndex];st&&st.visible&&E.push(M,we,st,K,se.z,it,F)}}else Ie.visible&&E.push(M,we,Ie,K,se.z,null,F)}}let W=M.children;for(let we=0,Ie=W.length;we<Ie;we++)Jl(W[we],F,K,Y)}function Ou(M,F,K,Y){let{opaque:W,transmissive:we,transparent:Ie}=M;b.setupLightsView(K),le===!0&&oe.setGlobalState(T.clippingPlanes,K),Y&&_.viewport(ee.copy(Y)),W.length>0&&Us(W,F,K),we.length>0&&Us(we,F,K),Ie.length>0&&Us(Ie,F,K),_.buffers.depth.setTest(!0),_.buffers.depth.setMask(!0),_.buffers.color.setMask(!0),_.setPolygonOffset(!1)}function Fu(M,F,K,Y){if((K.isScene===!0?K.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[Y.id]===void 0){let st=G.has("EXT_color_buffer_half_float")||G.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[Y.id]=new mr(1,1,{generateMipmaps:!0,type:st?Nr:dr,minFilter:Ei,samples:Math.max(4,J.samples),stencilBuffer:a,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:nt.workingColorSpace})}let W=b.state.transmissionRenderTarget[Y.id],we=Y.viewport||ee;W.setSize(we.z*T.transmissionResolutionScale,we.w*T.transmissionResolutionScale);let Ie=T.getRenderTarget(),Oe=T.getActiveCubeFace(),Be=T.getActiveMipmapLevel();T.setRenderTarget(W),T.getClearColor(Te),$e=T.getClearAlpha(),$e<1&&T.setClearColor(16777215,.5),T.clear(),he&&be.render(K);let Xe=T.toneMapping;T.toneMapping=Lr;let it=Y.viewport;if(Y.viewport!==void 0&&(Y.viewport=void 0),b.setupLightsView(Y),le===!0&&oe.setGlobalState(T.clippingPlanes,Y),Us(M,K,Y),D.updateMultisampleRenderTarget(W),D.updateRenderTargetMipmap(W),G.has("WEBGL_multisampled_render_to_texture")===!1){let st=!1;for(let Ge=0,dt=F.length;Ge<dt;Ge++){let Lt=F[Ge],{object:mt,geometry:gt,material:Et,group:ze}=Lt;if(Et.side===Sr&&mt.layers.test(Y.layers)){let Kt=Et.side;Et.side=Qt,Et.needsUpdate=!0,Bu(mt,K,Y,gt,Et,ze),Et.side=Kt,Et.needsUpdate=!0,st=!0}}st===!0&&(D.updateMultisampleRenderTarget(W),D.updateRenderTargetMipmap(W))}T.setRenderTarget(Ie,Oe,Be),T.setClearColor(Te,$e),it!==void 0&&(Y.viewport=it),T.toneMapping=Xe}function Us(M,F,K){let Y=F.isScene===!0?F.overrideMaterial:null;for(let W=0,we=M.length;W<we;W++){let Ie=M[W],{object:Oe,geometry:Be,group:Xe}=Ie,it=Ie.material;it.allowOverride===!0&&Y!==null&&(it=Y),Oe.layers.test(K.layers)&&Bu(Oe,F,K,Be,it,Xe)}}function Bu(M,F,K,Y,W,we){N!==null&&W.isNodeMaterial&&N.setObject(M,W),M.onBeforeRender(T,F,K,Y,W,we),M.modelViewMatrix.multiplyMatrices(K.matrixWorldInverse,M.matrixWorld),M.normalMatrix.getNormalMatrix(M.modelViewMatrix),W.onBeforeRender(T,F,K,Y,M,we),W.transparent===!0&&W.side===Sr&&W.forceSinglePass===!1?(W.side=Qt,W.needsUpdate=!0,T.renderBufferDirect(K,F,Y,W,M,we),W.side=Si,W.needsUpdate=!0,T.renderBufferDirect(K,F,Y,W,M,we),W.side=Sr):T.renderBufferDirect(K,F,Y,W,M,we),M.onAfterRender(T,F,K,Y,W,we)}function Ds(M,F,K){F.isScene!==!0&&(F=xe);let Y=A.get(M),W=b.state.lights,we=b.state.shadowsArray,Ie=W.state.version,Oe=X.getParameters(M,W.state,we,F,K,b.state.lightProbeGridArray),Be=X.getProgramCacheKey(Oe),Xe=Y.programs;Y.environment=M.isMeshStandardMaterial||M.isMeshLambertMaterial||M.isMeshPhongMaterial?F.environment:null,Y.fog=F.fog;let it=M.isMeshStandardMaterial||M.isMeshLambertMaterial&&!M.envMap||M.isMeshPhongMaterial&&!M.envMap;Y.envMap=j.get(M.envMap||Y.environment,it),Y.envMapRotation=Y.environment!==null&&M.envMap===null?F.environmentRotation:M.envMapRotation,Xe===void 0&&(M.addEventListener("dispose",Vr),Xe=new Map,Y.programs=Xe);let st=Xe.get(Be);if(st!==void 0){if(Y.currentProgram===st&&Y.lightsStateVersion===Ie)return zu(M,Oe),st}else Oe.uniforms=X.getUniforms(M),N!==null&&M.isNodeMaterial&&N.build(M,K,Oe),M.onBeforeCompile(Oe,T),st=X.acquireProgram(Oe,Be),Xe.set(Be,st),Y.uniforms=Oe.uniforms;let Ge=Y.uniforms;return(!M.isShaderMaterial&&!M.isRawShaderMaterial||M.clipping===!0)&&(Ge.clippingPlanes=oe.uniform),zu(M,Oe),Y.needsLights=ex(M),Y.lightsStateVersion=Ie,Y.needsLights&&(Ge.ambientLightColor.value=W.state.ambient,Ge.lightProbe.value=W.state.probe,Ge.sunLights.value=W.state.sun,Ge.sunLightShadows.value=W.state.sunShadow,Ge.directionalLights.value=W.state.directional,Ge.directionalLightShadows.value=W.state.directionalShadow,Ge.spotLights.value=W.state.spot,Ge.spotLightShadows.value=W.state.spotShadow,Ge.rectAreaLights.value=W.state.rectArea,Ge.ltc_1.value=W.state.rectAreaLTC1,Ge.ltc_2.value=W.state.rectAreaLTC2,Ge.pointLights.value=W.state.point,Ge.pointLightShadows.value=W.state.pointShadow,Ge.hemisphereLights.value=W.state.hemi,Ge.sunShadowMatrix.value=W.state.sunShadowMatrix,Ge.sunShadowCascade.value=W.state.sunShadowCascade,Ge.directionalShadowMatrix.value=W.state.directionalShadowMatrix,Ge.spotLightMatrix.value=W.state.spotLightMatrix,Ge.spotLightMap.value=W.state.spotLightMap,Ge.pointShadowMatrix.value=W.state.pointShadowMatrix),Y.lightProbeGrid=b.state.lightProbeGridArray.length>0,Y.currentProgram=st,Y.uniformsList=null,st}function ku(M){if(M.uniformsList===null){let F=M.currentProgram.getUniforms();M.uniformsList=ms.seqWithValue(F.seq,M.uniforms)}return M.uniformsList}function zu(M,F){let K=A.get(M);K.outputColorSpace=F.outputColorSpace,K.batching=F.batching,K.batchingColor=F.batchingColor,K.instancing=F.instancing,K.instancingColor=F.instancingColor,K.instancingMorph=F.instancingMorph,K.skinning=F.skinning,K.morphTargets=F.morphTargets,K.morphNormals=F.morphNormals,K.morphColors=F.morphColors,K.morphTargetsCount=F.morphTargetsCount,K.numClippingPlanes=F.numClippingPlanes,K.numIntersection=F.numClipIntersection,K.vertexAlphas=F.vertexAlphas,K.vertexTangents=F.vertexTangents,K.toneMapping=F.toneMapping}function Jv(M,F){if(M.length===0)return null;if(M.length===1)return M[0].texture!==null?M[0]:null;I.setFromMatrixPosition(F.matrixWorld);for(let K=0,Y=M.length;K<Y;K++){let W=M[K];if(W.texture!==null&&W.boundingBox.containsPoint(I))return W}return null}function Kv(M,F,K,Y,W){F.isScene!==!0&&(F=xe),D.resetTextureUnits();let we=F.fog,Ie=Y.isMeshStandardMaterial||Y.isMeshLambertMaterial||Y.isMeshPhongMaterial?F.environment:null,Oe=z===null?T.outputColorSpace:z.isXRRenderTarget===!0?z.texture.colorSpace:nt.workingColorSpace,Be=Y.isMeshStandardMaterial||Y.isMeshLambertMaterial&&!Y.envMap||Y.isMeshPhongMaterial&&!Y.envMap,Xe=j.get(Y.envMap||Ie,Be),it=Y.vertexColors===!0&&!!K.attributes.color&&K.attributes.color.itemSize===4,st=!!K.attributes.tangent&&(!!Y.normalMap||Y.anisotropy>0),Ge=!!K.morphAttributes.position,dt=!!K.morphAttributes.normal,Lt=!!K.morphAttributes.color,mt=Lr;Y.toneMapped&&(z===null||z.isXRRenderTarget===!0)&&(mt=T.toneMapping);let gt=K.morphAttributes.position||K.morphAttributes.normal||K.morphAttributes.color,Et=gt!==void 0?gt.length:0,ze=A.get(Y),Kt=b.state.lights;if(le===!0&&(Ee===!0||M!==Z)){let ft=M===Z&&Y.id===ge;oe.setState(Y,M,ft)}let Oi=!1;Y.version===ze.__version?(ze.needsLights&&ze.lightsStateVersion!==Kt.state.version||ze.outputColorSpace!==Oe||W.isBatchedMesh&&ze.batching===!1||!W.isBatchedMesh&&ze.batching===!0||W.isBatchedMesh&&ze.batchingColor===!0&&W._colorsTexture===null||W.isBatchedMesh&&ze.batchingColor===!1&&W._colorsTexture!==null||W.isInstancedMesh&&ze.instancing===!1||!W.isInstancedMesh&&ze.instancing===!0||W.isSkinnedMesh&&ze.skinning===!1||!W.isSkinnedMesh&&ze.skinning===!0||W.isInstancedMesh&&ze.instancingColor===!0&&W.instanceColor===null||W.isInstancedMesh&&ze.instancingColor===!1&&W.instanceColor!==null||W.isInstancedMesh&&ze.instancingMorph===!0&&W.morphTexture===null||W.isInstancedMesh&&ze.instancingMorph===!1&&W.morphTexture!==null||ze.envMap!==Xe||Y.fog===!0&&ze.fog!==we||ze.numClippingPlanes!==void 0&&(ze.numClippingPlanes!==oe.numPlanes||ze.numIntersection!==oe.numIntersection)||ze.vertexAlphas!==it||ze.vertexTangents!==st||ze.morphTargets!==Ge||ze.morphNormals!==dt||ze.morphColors!==Lt||ze.toneMapping!==mt||ze.morphTargetsCount!==Et||!!ze.lightProbeGrid!=b.state.lightProbeGridArray.length>0)&&(Oi=!0):(Oi=!0,ze.__version=Y.version);let yr=ze.currentProgram;Oi===!0&&(yr=Ds(Y,F,W),N&&Y.isNodeMaterial&&N.onUpdateProgram(Y,yr,ze));let Hr=!1,xi=!1,La=!1,pt=yr.getUniforms(),At=ze.uniforms;if(_.useProgram(yr.program)&&(Hr=!0,xi=!0,La=!0),Y.id!==ge&&(ge=Y.id,xi=!0),ze.needsLights){let ft=Jv(b.state.lightProbeGridArray,W);ze.lightProbeGrid!==ft&&(ze.lightProbeGrid=ft,xi=!0)}if(Hr||Z!==M){_.buffers.depth.getReversed()&&M.reversedDepth!==!0&&(M._reversedDepth=!0,M.updateProjectionMatrix()),pt.setValue(L,"projectionMatrix",M.projectionMatrix),pt.setValue(L,"viewMatrix",M.matrixWorldInverse);let ft=pt.map.cameraPosition;ft!==void 0&&ft.setValue(L,re.setFromMatrixPosition(M.matrixWorld)),J.logarithmicDepthBuffer&&pt.setValue(L,"logDepthBufFC",2/(Math.log(M.far+1)/Math.LN2)),(Y.isMeshPhongMaterial||Y.isMeshToonMaterial||Y.isMeshLambertMaterial||Y.isMeshBasicMaterial||Y.isMeshStandardMaterial||Y.isShaderMaterial)&&pt.setValue(L,"isOrthographic",M.isOrthographicCamera===!0),Z!==M&&(Z=M,xi=!0,La=!0)}if(ze.needsLights&&(Kt.state.sunShadowMap.length>0&&pt.setValue(L,"sunShadowMap",Kt.state.sunShadowMap,D),Kt.state.directionalShadowMap.length>0&&pt.setValue(L,"directionalShadowMap",Kt.state.directionalShadowMap,D),Kt.state.spotShadowMap.length>0&&pt.setValue(L,"spotShadowMap",Kt.state.spotShadowMap,D),Kt.state.pointShadowMap.length>0&&pt.setValue(L,"pointShadowMap",Kt.state.pointShadowMap,D)),W.isSkinnedMesh){pt.setOptional(L,W,"bindMatrix"),pt.setOptional(L,W,"bindMatrixInverse");let ft=W.skeleton;ft&&(ft.boneTexture===null&&ft.computeBoneTexture(),pt.setValue(L,"boneTexture",ft.boneTexture,D))}W.isBatchedMesh&&(pt.setOptional(L,W,"batchingTexture"),pt.setValue(L,"batchingTexture",W._matricesTexture,D),pt.setOptional(L,W,"batchingIdTexture"),pt.setValue(L,"batchingIdTexture",W._indirectTexture,D),pt.setOptional(L,W,"batchingColorTexture"),W._colorsTexture!==null&&pt.setValue(L,"batchingColorTexture",W._colorsTexture,D));let yi=K.morphAttributes;if((yi.position!==void 0||yi.normal!==void 0||yi.color!==void 0)&&De.update(W,K,yr),(xi||ze.receiveShadow!==W.receiveShadow)&&(ze.receiveShadow=W.receiveShadow,pt.setValue(L,"receiveShadow",W.receiveShadow)),(Y.isMeshStandardMaterial||Y.isMeshLambertMaterial||Y.isMeshPhongMaterial)&&Y.envMap===null&&F.environment!==null&&(At.envMapIntensity.value=F.environmentIntensity),At.dfgLUT!==void 0&&(At.dfgLUT.value=Y0()),xi){if(pt.setValue(L,"toneMappingExposure",T.toneMappingExposure),ze.needsLights&&Qv(At,La),we&&Y.fog===!0&&ie.refreshFogUniforms(At,we),ie.refreshMaterialUniforms(At,Y,pe,Q,b.state.transmissionRenderTarget[M.id]),ze.needsLights&&ze.lightProbeGrid){let ft=ze.lightProbeGrid;At.probesSH.value=ft.texture,At.probesMin.value.copy(ft.boundingBox.min),At.probesMax.value.copy(ft.boundingBox.max),At.probesResolution.value.copy(ft.resolution)}ms.upload(L,ku(ze),At,D)}if(Y.isShaderMaterial&&Y.uniformsNeedUpdate===!0&&(ms.upload(L,ku(ze),At,D),Y.uniformsNeedUpdate=!1),Y.isSpriteMaterial&&pt.setValue(L,"center",W.center),pt.setValue(L,"modelViewMatrix",W.modelViewMatrix),pt.setValue(L,"normalMatrix",W.normalMatrix),pt.setValue(L,"modelMatrix",W.matrixWorld),Y.uniformsGroups!==void 0){let ft=Y.uniformsGroups;for(let Tn=0,Ia=ft.length;Tn<Ia;Tn++){let Hu=ft[Tn];Ne.update(Hu,yr),Ne.bind(Hu,yr)}}return yr}function Qv(M,F){M.ambientLightColor.needsUpdate=F,M.lightProbe.needsUpdate=F,M.sunLights.needsUpdate=F,M.sunLightShadows.needsUpdate=F,M.directionalLights.needsUpdate=F,M.directionalLightShadows.needsUpdate=F,M.pointLights.needsUpdate=F,M.pointLightShadows.needsUpdate=F,M.spotLights.needsUpdate=F,M.spotLightShadows.needsUpdate=F,M.rectAreaLights.needsUpdate=F,M.hemisphereLights.needsUpdate=F}function ex(M){return M.isMeshLambertMaterial||M.isMeshToonMaterial||M.isMeshPhongMaterial||M.isMeshStandardMaterial||M.isShadowMaterial||M.isShaderMaterial&&M.lights===!0}this.getActiveCubeFace=function(){return k},this.getActiveMipmapLevel=function(){return ae},this.getRenderTarget=function(){return z},this.setRenderTargetTextures=function(M,F,K){let Y=A.get(M);Y.__autoAllocateDepthBuffer=M.resolveDepthBuffer===!1,Y.__autoAllocateDepthBuffer===!1&&(Y.__useRenderToTexture=!1),A.get(M.texture).__webglTexture=F,A.get(M.depthTexture).__webglTexture=Y.__autoAllocateDepthBuffer?void 0:K,Y.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(M,F){let K=A.get(M);K.__webglFramebuffer=F,K.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(M,F=0,K=0){z=M,k=F,ae=K;let Y=null,W=!1,we=!1;if(M){let Ie=A.get(M);if(Ie.__useDefaultFramebuffer!==void 0){_.bindFramebuffer(L.FRAMEBUFFER,Ie.__webglFramebuffer),ee.copy(M.viewport),ce.copy(M.scissor),He=M.scissorTest,_.viewport(ee),_.scissor(ce),_.setScissorTest(He),ge=-1;return}else if(Ie.__webglFramebuffer===void 0)D.setupRenderTarget(M);else if(Ie.__hasExternalTextures)D.rebindTextures(M,A.get(M.texture).__webglTexture,A.get(M.depthTexture).__webglTexture);else if(M.depthBuffer){let Xe=M.depthTexture;if(Ie.__boundDepthTexture!==Xe){if(Xe!==null&&A.has(Xe)&&(M.width!==Xe.image.width||M.height!==Xe.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");D.setupDepthRenderbuffer(M)}}let Oe=M.texture;(Oe.isData3DTexture||Oe.isDataArrayTexture||Oe.isCompressedArrayTexture)&&(we=!0);let Be=A.get(M).__webglFramebuffer;M.isWebGLCubeRenderTarget?(Array.isArray(Be[F])?Y=Be[F][K]:Y=Be[F],W=!0):M.samples>0&&D.useMultisampledRTT(M)===!1?Y=A.get(M).__webglMultisampledFramebuffer:Array.isArray(Be)?Y=Be[K]:Y=Be,ee.copy(M.viewport),ce.copy(M.scissor),He=M.scissorTest}else ee.copy(Ve).multiplyScalar(pe).floor(),ce.copy(Ae).multiplyScalar(pe).floor(),He=et;if(K!==0&&(Y=B),_.bindFramebuffer(L.FRAMEBUFFER,Y)&&_.drawBuffers(M,Y),_.viewport(ee),_.scissor(ce),_.setScissorTest(He),W){let Ie=A.get(M.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+F,Ie.__webglTexture,K)}else if(we){let Ie=F;for(let Oe=0;Oe<M.textures.length;Oe++){let Be=A.get(M.textures[Oe]);L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0+Oe,Be.__webglTexture,K,Ie)}}else if(M!==null&&K!==0){let Ie=A.get(M.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,Ie.__webglTexture,K)}ge=-1};function Vu(M){let F=A.get(M);return(F.__readFormat!==M.format||F.__readType!==M.type)&&(F.__readFormat=M.format,F.__readType=M.type,F.__formatReadable=J.textureFormatReadable(M.format),F.__typeReadable=J.textureTypeReadable(M.type)),F}this.readRenderTargetPixels=function(M,F,K,Y,W,we,Ie,Oe=0){if(!(M&&M.isWebGLRenderTarget)){Ye("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Be=A.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&Ie!==void 0&&(Be=Be[Ie]),Be){_.bindFramebuffer(L.FRAMEBUFFER,Be);try{let Xe=M.textures[Oe],it=Xe.format,st=Xe.type;M.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+Oe);let Ge=Vu(Xe);if(Ge.__formatReadable===!1){Ye("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ge.__typeReadable===!1){Ye("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=M.width-Y&&K>=0&&K<=M.height-W&&L.readPixels(F,K,Y,W,fe.convert(it),fe.convert(st),we)}finally{let Xe=z!==null?A.get(z).__webglFramebuffer:null;_.bindFramebuffer(L.FRAMEBUFFER,Xe)}}},this.readRenderTargetPixelsAsync=async function(M,F,K,Y,W,we,Ie,Oe=0){if(!(M&&M.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Be=A.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&Ie!==void 0&&(Be=Be[Ie]),Be)if(F>=0&&F<=M.width-Y&&K>=0&&K<=M.height-W){_.bindFramebuffer(L.FRAMEBUFFER,Be);let Xe=M.textures[Oe],it=Xe.format,st=Xe.type;M.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+Oe);let Ge=Vu(Xe);if(Ge.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ge.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let dt=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,dt),L.bufferData(L.PIXEL_PACK_BUFFER,we.byteLength,L.STREAM_READ),L.readPixels(F,K,Y,W,fe.convert(it),fe.convert(st),0),L.bindBuffer(L.PIXEL_PACK_BUFFER,null);let Lt=z!==null?A.get(z).__webglFramebuffer:null;_.bindFramebuffer(L.FRAMEBUFFER,Lt);let mt=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await Pd(L,mt,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,dt),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,we),L.bindBuffer(L.PIXEL_PACK_BUFFER,null),L.deleteBuffer(dt),L.deleteSync(mt),we}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(M,F=null,K=0){let Y=Math.pow(2,-K),W=Math.floor(M.image.width*Y),we=Math.floor(M.image.height*Y),Ie=F!==null?F.x:0,Oe=F!==null?F.y:0;D.setTexture2D(M,0),L.copyTexSubImage2D(L.TEXTURE_2D,K,0,0,Ie,Oe,W,we),_.unbindTexture()},this.copyTextureToTexture=function(M,F,K=null,Y=null,W=0,we=0){let Ie,Oe,Be,Xe,it,st,Ge,dt,Lt,mt=M.isCompressedTexture?M.mipmaps[we]:M.image;if(K!==null)Ie=K.max.x-K.min.x,Oe=K.max.y-K.min.y,Be=K.isBox3?K.max.z-K.min.z:1,Xe=K.min.x,it=K.min.y,st=K.isBox3?K.min.z:0;else{let At=Math.pow(2,-W);Ie=Math.floor(mt.width*At),Oe=Math.floor(mt.height*At),M.isDataArrayTexture?Be=mt.depth:M.isData3DTexture?Be=Math.floor(mt.depth*At):Be=1,Xe=0,it=0,st=0}Y!==null?(Ge=Y.x,dt=Y.y,Lt=Y.z):(Ge=0,dt=0,Lt=0);let gt=fe.convert(F.format),Et=fe.convert(F.type),ze;F.isData3DTexture?(D.setTexture3D(F,0),ze=L.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(D.setTexture2DArray(F,0),ze=L.TEXTURE_2D_ARRAY):(D.setTexture2D(F,0),ze=L.TEXTURE_2D),_.activeTexture(L.TEXTURE0),_.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,F.flipY),_.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),_.pixelStorei(L.UNPACK_ALIGNMENT,F.unpackAlignment);let Kt=_.getParameter(L.UNPACK_ROW_LENGTH),Oi=_.getParameter(L.UNPACK_IMAGE_HEIGHT),yr=_.getParameter(L.UNPACK_SKIP_PIXELS),Hr=_.getParameter(L.UNPACK_SKIP_ROWS),xi=_.getParameter(L.UNPACK_SKIP_IMAGES);_.pixelStorei(L.UNPACK_ROW_LENGTH,mt.width),_.pixelStorei(L.UNPACK_IMAGE_HEIGHT,mt.height),_.pixelStorei(L.UNPACK_SKIP_PIXELS,Xe),_.pixelStorei(L.UNPACK_SKIP_ROWS,it),_.pixelStorei(L.UNPACK_SKIP_IMAGES,st);let La=M.isDataArrayTexture||M.isData3DTexture,pt=F.isDataArrayTexture||F.isData3DTexture;if(M.isDepthTexture){let At=A.get(M),yi=A.get(F),ft=A.get(At.__renderTarget),Tn=A.get(yi.__renderTarget);_.bindFramebuffer(L.READ_FRAMEBUFFER,ft.__webglFramebuffer),_.bindFramebuffer(L.DRAW_FRAMEBUFFER,Tn.__webglFramebuffer);for(let Ia=0;Ia<Be;Ia++)La&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,A.get(M).__webglTexture,W,st+Ia),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,A.get(F).__webglTexture,we,Lt+Ia)),L.blitFramebuffer(Xe,it,Ie,Oe,Ge,dt,Ie,Oe,L.DEPTH_BUFFER_BIT,L.NEAREST);_.bindFramebuffer(L.READ_FRAMEBUFFER,null),_.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(W!==0||M.isRenderTargetTexture||A.has(M)){let At=A.get(M),yi=A.get(F);_.bindFramebuffer(L.READ_FRAMEBUFFER,$),_.bindFramebuffer(L.DRAW_FRAMEBUFFER,C);for(let ft=0;ft<Be;ft++)La?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,At.__webglTexture,W,st+ft):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,At.__webglTexture,W),pt?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,yi.__webglTexture,we,Lt+ft):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,yi.__webglTexture,we),W!==0?L.blitFramebuffer(Xe,it,Ie,Oe,Ge,dt,Ie,Oe,L.COLOR_BUFFER_BIT,L.NEAREST):pt?L.copyTexSubImage3D(ze,we,Ge,dt,Lt+ft,Xe,it,Ie,Oe):L.copyTexSubImage2D(ze,we,Ge,dt,Xe,it,Ie,Oe);_.bindFramebuffer(L.READ_FRAMEBUFFER,null),_.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else pt?M.isDataTexture||M.isData3DTexture?L.texSubImage3D(ze,we,Ge,dt,Lt,Ie,Oe,Be,gt,Et,mt.data):F.isCompressedArrayTexture?L.compressedTexSubImage3D(ze,we,Ge,dt,Lt,Ie,Oe,Be,gt,mt.data):L.texSubImage3D(ze,we,Ge,dt,Lt,Ie,Oe,Be,gt,Et,mt):M.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,we,Ge,dt,Ie,Oe,gt,Et,mt.data):M.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,we,Ge,dt,mt.width,mt.height,gt,mt.data):L.texSubImage2D(L.TEXTURE_2D,we,Ge,dt,Ie,Oe,gt,Et,mt);_.pixelStorei(L.UNPACK_ROW_LENGTH,Kt),_.pixelStorei(L.UNPACK_IMAGE_HEIGHT,Oi),_.pixelStorei(L.UNPACK_SKIP_PIXELS,yr),_.pixelStorei(L.UNPACK_SKIP_ROWS,Hr),_.pixelStorei(L.UNPACK_SKIP_IMAGES,xi),we===0&&F.generateMipmaps&&L.generateMipmap(ze),_.unbindTexture()},this.initRenderTarget=function(M){A.get(M).__webglFramebuffer===void 0&&D.setupRenderTarget(M)},this.initTexture=function(M){M.isCubeTexture?D.setTextureCube(M,0):M.isData3DTexture?D.setTexture3D(M,0):M.isDataArrayTexture||M.isCompressedArrayTexture?D.setTexture2DArray(M,0):D.setTexture2D(M,0),_.unbindTexture()},this.resetState=function(){k=0,ae=0,z=null,_.reset(),Re.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ur}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=nt._getDrawingBufferColorSpace(e),t.unpackColorSpace=nt._getUnpackColorSpace()}},Kc={type:"change"},wl={type:"start"},Qc={type:"end"},_s=new $a,eu=new Jr,$0=Math.cos(70*ko.DEG2RAD),Dt=new O,ir=2*Math.PI,ut={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Al=1e-6,J0=class extends $p{constructor(e,t=null){super(e,t),this.state=ut.NONE,this.target=new O,this.cursor=new O,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Fi.ROTATE,MIDDLE:Fi.DOLLY,RIGHT:Fi.PAN},this.touches={ONE:Bi.ROTATE,TWO:Bi.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="auto",this._domElementKeyEvents=null,this._lastPosition=new O,this._lastQuaternion=new er,this._lastTargetPosition=new O,this._quat=new er().setFromUnitVectors(e.up,new O(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new yc,this._sphericalDelta=new yc,this._scale=1,this._panOffset=new O,this._rotateStart=new Ze,this._rotateEnd=new Ze,this._rotateDelta=new Ze,this._panStart=new Ze,this._panEnd=new Ze,this._panDelta=new Ze,this._dollyStart=new Ze,this._dollyEnd=new Ze,this._dollyDelta=new Ze,this._dollyDirection=new O,this._mouse=new Ze,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=Q0.bind(this),this._onPointerDown=K0.bind(this),this._onPointerUp=ev.bind(this),this._onContextMenu=ov.bind(this),this._onMouseWheel=iv.bind(this),this._onKeyDown=av.bind(this),this._onTouchStart=nv.bind(this),this._onTouchMove=sv.bind(this),this._onMouseDown=tv.bind(this),this._onMouseMove=rv.bind(this),this._interceptControlDown=lv.bind(this),this._interceptControlUp=hv.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor="auto"}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.state=ut.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents();let e=this.domElement.getRootNode();e.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),e.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this.domElement.style.cursor="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Kc),this.update(),this.state=ut.NONE}pan(e,t){this._pan(e,t),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){let t=this.object.position;Dt.copy(t).sub(this.target),Dt.applyQuaternion(this._quat),this._spherical.setFromVector3(Dt),this.autoRotate&&this.state===ut.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let r=this.minAzimuthAngle,i=this.maxAzimuthAngle;isFinite(r)&&isFinite(i)&&(r<-Math.PI?r+=ir:r>Math.PI&&(r-=ir),i<-Math.PI?i+=ir:i>Math.PI&&(i-=ir),r<=i?this._spherical.theta=Math.max(r,Math.min(i,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(r+i)/2?Math.max(r,this._spherical.theta):Math.min(i,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let a=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let n=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),a=n!=this._spherical.radius}if(Dt.setFromSpherical(this._spherical),Dt.applyQuaternion(this._quatInverse),t.copy(this.target).add(Dt),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let n=null;if(this.object.isPerspectiveCamera){let s=Dt.length();n=this._clampDistance(s*this._scale);let o=s-n;this.object.position.addScaledVector(this._dollyDirection,o),this.object.updateMatrixWorld(),a=!!o}else if(this.object.isOrthographicCamera){let s=new O(this._mouse.x,this._mouse.y,0);s.unproject(this.object);let o=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),a=o!==this.object.zoom;let l=new O(this._mouse.x,this._mouse.y,0);l.unproject(this.object),this.object.position.sub(l).add(s),this.object.updateMatrixWorld(),n=Dt.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;n!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(n).add(this.object.position):(_s.origin.copy(this.object.position),_s.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(_s.direction))<$0?this.object.lookAt(this.target):(eu.setFromNormalAndCoplanarPoint(this.object.up,this.target),_s.intersectPlane(eu,this.target))))}else if(this.object.isOrthographicCamera){let n=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),n!==this.object.zoom&&(this.object.updateProjectionMatrix(),a=!0)}return this._scale=1,this._performCursorZoom=!1,a||this._lastPosition.distanceToSquared(this.object.position)>Al||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Al||this._lastTargetPosition.distanceToSquared(this.target)>Al?(this.dispatchEvent(Kc),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?ir/60*this.autoRotateSpeed*e:ir/60/60*this.autoRotateSpeed}_getZoomScale(e){let t=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){Dt.setFromMatrixColumn(t,0),Dt.multiplyScalar(-e),this._panOffset.add(Dt)}_panUp(e,t){this.screenSpacePanning===!0?Dt.setFromMatrixColumn(t,1):(Dt.setFromMatrixColumn(t,0),Dt.crossVectors(this.object.up,Dt)),Dt.multiplyScalar(e),this._panOffset.add(Dt)}_pan(e,t){let r=this.domElement;if(this.object.isPerspectiveCamera){let i=this.object.position;Dt.copy(i).sub(this.target);let a=Dt.length();a*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*a/r.clientHeight,this.object.matrix),this._panUp(2*t*a/r.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/r.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/r.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let r=this.domElement.getBoundingClientRect(),i=e-r.left,a=t-r.top,n=r.width,s=r.height;this._mouse.x=i/n*2-1,this._mouse.y=-(a/s)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientX),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(ir*this._rotateDelta.x/t.clientHeight),this._rotateUp(ir*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(ir*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-ir*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(ir*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-ir*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0;break}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),r=.5*(e.pageX+t.x),i=.5*(e.pageY+t.y);this._rotateStart.set(r,i)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),r=.5*(e.pageX+t.x),i=.5*(e.pageY+t.y);this._panStart.set(r,i)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),r=e.pageX-t.x,i=e.pageY-t.y,a=Math.sqrt(r*r+i*i);this._dollyStart.set(0,a)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let r=this._getSecondPointerPosition(e),i=.5*(e.pageX+r.x),a=.5*(e.pageY+r.y);this._rotateEnd.set(i,a)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(ir*this._rotateDelta.x/t.clientHeight),this._rotateUp(ir*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),r=.5*(e.pageX+t.x),i=.5*(e.pageY+t.y);this._panEnd.set(r,i)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),r=e.pageX-t.x,i=e.pageY-t.y,a=Math.sqrt(r*r+i*i);this._dollyEnd.set(0,a),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let n=(e.pageX+t.x)*.5,s=(e.pageY+t.y)*.5;this._updateZoomParameters(n,s)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new Ze,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,r={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:r.deltaY*=16;break;case 2:r.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(r.deltaY*=10),r}};function K0(e){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(e.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(e)&&(this._addPointer(e),e.pointerType==="touch"?this._onTouchStart(e):this._onMouseDown(e),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function Q0(e){this.enabled!==!1&&(e.pointerType==="touch"?this._onTouchMove(e):this._onMouseMove(e))}function ev(e){switch(this._removePointer(e),this._pointers.length){case 0:this.domElement.releasePointerCapture(e.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Qc),this.state=ut.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let t=this._pointers[0],r=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:r.x,pageY:r.y});break}}function tv(e){let t;switch(e.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case Fi.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(e),this.state=ut.DOLLY;break;case Fi.ROTATE:if(e.ctrlKey||e.metaKey||e.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(e),this.state=ut.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(e),this.state=ut.ROTATE}break;case Fi.PAN:if(e.ctrlKey||e.metaKey||e.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(e),this.state=ut.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(e),this.state=ut.PAN}break;default:this.state=ut.NONE}this.state!==ut.NONE&&this.dispatchEvent(wl)}function rv(e){switch(this.state){case ut.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(e);break;case ut.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(e);break;case ut.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(e);break}}function iv(e){this.enabled===!1||this.enableZoom===!1||this.state!==ut.NONE||(e.preventDefault(),this.dispatchEvent(wl),this._handleMouseWheel(this._customWheelEvent(e)),this.dispatchEvent(Qc))}function av(e){this.enabled!==!1&&this._handleKeyDown(e)}function nv(e){switch(this._trackPointer(e),this._pointers.length){case 1:switch(this.touches.ONE){case Bi.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(e),this.state=ut.TOUCH_ROTATE;break;case Bi.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(e),this.state=ut.TOUCH_PAN;break;default:this.state=ut.NONE}break;case 2:switch(this.touches.TWO){case Bi.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(e),this.state=ut.TOUCH_DOLLY_PAN;break;case Bi.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(e),this.state=ut.TOUCH_DOLLY_ROTATE;break;default:this.state=ut.NONE}break;default:this.state=ut.NONE}this.state!==ut.NONE&&this.dispatchEvent(wl)}function sv(e){switch(this._trackPointer(e),this.state){case ut.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(e),this.update();break;case ut.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(e),this.update();break;case ut.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(e),this.update();break;case ut.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(e),this.update();break;default:this.state=ut.NONE}}function ov(e){this.enabled!==!1&&e.preventDefault()}function lv(e){e.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function hv(e){e.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var Li=1/25.4,di=Math.hypot,Qr=2*Math.PI,sn=(e,t)=>(e%t+t)%t,cv=e=>sn(e+Math.PI,Qr)-Math.PI;function on(e,t){let r=e.length,i=[],a=[],n={},s=0;for(let o=0;o<(t?r:r-1);o++){let[l,h,u,d]=e[o],[c,f,x,v]=e[(o+1)%r],g=di(c-l,f-h),p=Math.atan2(f-h,c-l)-Math.asin((v*x-d*u)/g),y=-Math.sin(p),I=Math.cos(p);i.push([l-d*u*y,h-d*u*I,c-v*x*y,f-v*x*I,p])}for(let o=0;o<r;o++){let[l,h,u,d]=e[o],c=t||o?i[(o-1+i.length)%i.length]:null,f=i[o];if(c&&f&&u>0){let x=c[4]-d*Math.PI/2,v=u*sn(d*(f[4]-c[4]),Qr);a.push({arc:1,x:l,y:h,r:u,s:d,a0:x,l:v,at:s}),n[o]={pos:s,a0:x,s:d,r:u,l:v},s+=v}if(f){let x=di(f[2]-f[0],f[3]-f[1]);a.push({x:f[0],y:f[1],th:f[4],l:x,at:s}),s+=x}}return{S:a,arcs:n,L:s,closed:t}}function ar(e,t,r){let i=e.S;e.closed&&(t=sn(t,e.L));let a=0,n=i.length-1;for(;a<n;){let l=a+n+1>>1;i[l].at<=t?a=l:n=l-1}let s=i[a],o=t-s.at;if(!s.arc)r[0]=s.x+o*Math.cos(s.th),r[1]=s.y+o*Math.sin(s.th),r[2]=s.th;else{let l=s.a0+s.s*o/s.r;r[0]=s.x+s.r*Math.cos(l),r[1]=s.y+s.r*Math.sin(l),r[2]=l+s.s*Math.PI/2}return r}var tu=(e,t,r,i,a,n)=>{let s=1e9,o=0,l=[];for(let h=i;h<=a;h+=n){ar(e,h,l);let u=di(l[0]-t,l[1]-r);u<s&&(s=u,o=h)}for(let h=n/2;h>1e-6;h/=2)for(let u of[o-h,o+h]){ar(e,u,l);let d=di(l[0]-t,l[1]-r);d<s&&(s=d,o=u)}return[o,s]};function uv(e,t,r){let i=e.mech,a={info:{}};if(!i)return null;let n=le=>{let Ee=e.items[le],te=e.shapes[Ee[0]],re=(xe,he)=>new Float32Array(t,xe,he).slice();Ee[0]=e.shapes.length;let se={...te,bb:[...te.bb],dyn:{P:re(te.p,te.v*3),N:new Int16Array(t,te.n,te.v*4).slice(),E:re(te.ep,te.e*3)}};return e.shapes.push(se),se},s=le=>le.stage+le.carriage,o=le=>on(i.route.map(([Ee,te,re,se,xe])=>[Ee,te+(xe==="c"?s(le):xe==="s"?le.stage:0),re,se])),l={stage:0,carriage:0,arm:0,intake:0,climber:60},h=o(l),u=5*Li,d=-.5615*Li,c=1.17*Li,f=1.49*Li,x=2.02*Li,v=9*Li,g=-2;a.belts=i.belts.map(([le,Ee,te])=>{let re=[[0,0,d]],se=0;for(let A=te;A<h.L-.07;A+=u)if(!(A-f<.01)){se++,re.push([A,-f,d],[A,-f,d-(x-f)]);for(let D=1;D<6;D++){let j=Math.PI*(1-D/6);re.push([A,f*Math.cos(j),d-(x-f)-f*Math.sin(j)])}re.push([A,f,d-(x-f)],[A,f,d]),A+u/2<h.L&&re.push([A+u/2,0,d])}re.push([h.L,0,d]);let xe=re.length,he=xe-1,Me=e.items[le],L=new Float32Array(he*48),q=new Int16Array(he*64),G=new Uint32Array(he*24),J=new Float32Array(xe*12),_=[];for(let A=0;A<he;A++)for(let D=0;D<4;D++){let j=(A*4+D)*4;G.set([j,j+1,j+2,j,j+2,j+3],(A*4+D)*6)}for(let A=0;A<xe;A++){if(A<he)for(let j=0;j<4;j++)_.push(A*4+j,A*4+4+j);let D=A%10;(D===1||D===9)&&_.push(A*4,A*4+1)}Me[0]=e.shapes.length;let m={v:he*16,t:he*8,e:xe*4,l:_.length/2,faces:[["Belt",0,h.L,i.belt_teeth]],vol:h.L*.709*.07,solids:1,skipped:0,bb:[0,0,0,1,1,1],dyn:{P:L,N:q,E:J,I:G,EI:new Uint32Array(_),F:new Uint16Array(he*16)}};return e.shapes.push(m),r[le].identity(),{item:le,hand:Ee,st:re,s:m,teeth:se}});let p=new Float64Array(4*Math.max(...a.belts.map(le=>le.st.length))),y=[];function I(le){let Ee=o(le),te=Ee.L/h.L;a.info.belt=Ee.L;for(let re of a.belts){let{st:se,s:xe,hand:he}=re,{P:Me,N:L,E:q}=xe.dyn,G=se.length,J=1e9,_=-1e9,m=1e9,A=-1e9;for(let ue=0;ue<G;ue++){let[P,X,ie]=se[ue];ar(Ee,P*te,y);let de=Math.cos(y[2]),V=Math.sin(y[2]),oe=y[0]+X*de,ye=y[1]+X*V,be=y[0]-c*V,De=y[1]+c*de;X&&(ar(Ee,(P+X)*te,y),be=y[0]-c*Math.sin(y[2]),De=y[1]+c*Math.cos(y[2]));let U=ue*4;p[U]=(oe-ie*V)*he,p[U+1]=ye+ie*de,p[U+2]=be*he,p[U+3]=De,q.set([g-v,p[U],p[U+1],g+v,p[U],p[U+1],g-v,be*he,De,g+v,be*he,De],ue*12),J=Math.min(J,p[U],p[U+2]),_=Math.max(_,p[U],p[U+2]),m=Math.min(m,p[U+1],De),A=Math.max(A,p[U+1],De)}let D=g-v,j=g+v,me=(ue,P,X,ie,de,V,oe)=>{Me[ue*3]=P,Me[ue*3+1]=X,Me[ue*3+2]=ie,L[ue*4]=de,L[ue*4+1]=V,L[ue*4+2]=oe};for(let ue=0;ue<G-1;ue++){let P=ue*4,X=p[P],ie=p[P+1],de=p[P+2],V=p[P+3],oe=p[P+4],ye=p[P+5],be=p[P+6],De=p[P+7],U=ue*16,ne=di(oe-X,ye-ie)||1,fe=32e3*he,Re=(ye-ie)/ne*fe,Ne=-(oe-X)/ne*fe;ne=di(be-de,De-V)||1;let _e=-(De-V)/ne*fe,Ce=(be-de)/ne*fe;me(U,D,X,ie,0,Re,Ne),me(U+1,D,oe,ye,0,Re,Ne),me(U+2,j,oe,ye,0,Re,Ne),me(U+3,j,X,ie,0,Re,Ne),me(U+4,D,de,V,0,_e,Ce),me(U+5,j,de,V,0,_e,Ce),me(U+6,j,be,De,0,_e,Ce),me(U+7,D,be,De,0,_e,Ce),me(U+8,D,X,ie,-32e3,0,0),me(U+9,D,de,V,-32e3,0,0),me(U+10,D,be,De,-32e3,0,0),me(U+11,D,oe,ye,-32e3,0,0),me(U+12,j,X,ie,32e3,0,0),me(U+13,j,oe,ye,32e3,0,0),me(U+14,j,be,De,32e3,0,0),me(U+15,j,de,V,32e3,0,0)}xe.bb.splice(0,6,D,J,m,j,_,A),re.dirty?.()}return Ee}function E(le,Ee,te,re){let se=n(le),xe=r[le],he=xe.clone().invert(),Me={P:se.dyn.P.slice(),N:se.dyn.N.slice(),E:se.dyn.E.slice()},L=new Uint16Array(t,se.f,se.v),q=new Uint16Array(t,se.es,se.e),G=new Uint16Array(se.v),J=se.solids,_=Array.from({length:J},()=>new wr),m=new O;for(let ue=0;ue<se.v;ue++)G[ue]=se.fs[L[ue]],_[G[ue]].expandByPoint(m.fromArray(Me.P,ue*3));let A=0,D=_.map((ue,P)=>{let X=ue.getCenter(m).applyMatrix4(xe);if(re)return P;let[ie,de]=tu(Ee,X.x,X.z,0,Ee.L,.1);return A=Math.max(A,de),ie}),j=(ue,P,X)=>{if(re){ar(ue,Math.min(P*te,ue.L),X);let ie=X[0],de=X[1];ar(ue,Math.min((P+1)*te,ue.L-1e-6),X);let V=Math.atan2(X[1]-de,X[0]-ie);X[0]=ie,X[1]=de,X[2]=V}else{ar(ue,P-te,X);let ie=X[0],de=X[1];ar(ue,P+te,X);let V=Math.atan2(X[1]-de,X[0]-ie);X[0]=(X[0]+ie)/2,X[1]=(X[1]+de)/2,X[2]=V}return X},me=D.map(ue=>j(Ee,ue,[]).slice());return{item:le,s:se,far:A,at:D,dirty:null,move(ue,P){let X=D.map((de,V)=>{j(ue,de+P,y);let[oe,ye,be]=me[V],De=y[2]-be,U=Math.cos(De),ne=Math.sin(De);return new We().set(U,0,-ne,y[0]-U*oe+ne*ye,0,1,0,0,ne,0,U,y[1]-ne*oe-U*ye,0,0,0,1).multiply(xe).premultiply(he).elements}),ie=se.dyn;for(let de=0;de<se.v;de++){let V=X[G[de]],oe=de*3,ye=de*4,be=Me.P[oe],De=Me.P[oe+1],U=Me.P[oe+2],ne=Me.N[ye],fe=Me.N[ye+1],Re=Me.N[ye+2];ie.P[oe]=V[0]*be+V[4]*De+V[8]*U+V[12],ie.P[oe+1]=V[1]*be+V[5]*De+V[9]*U+V[13],ie.P[oe+2]=V[2]*be+V[6]*De+V[10]*U+V[14],ie.N[ye]=V[0]*ne+V[4]*fe+V[8]*Re,ie.N[ye+1]=V[1]*ne+V[5]*fe+V[9]*Re,ie.N[ye+2]=V[2]*ne+V[6]*fe+V[10]*Re}for(let de=0;de<se.e;de++){let V=X[q[de]],oe=de*3,ye=Me.E[oe],be=Me.E[oe+1],De=Me.E[oe+2];ie.E[oe]=V[0]*ye+V[4]*be+V[8]*De+V[12],ie.E[oe+1]=V[1]*ye+V[5]*be+V[9]*De+V[13],ie.E[oe+2]=V[2]*ye+V[6]*be+V[10]*De+V[14]}this.dirty?.()}}}a.chains=i.chains.map(le=>{let Ee=on(le.c.map(te=>[...te,1]),!0);return{...E(le.item,Ee,.125),P:Ee,q:le.q,k:le.k,r:le.c[0][2],mate:le.mate}});let b=a.chains.filter(le=>le.mate!=null).map(le=>{let Ee=new wr,te=e.shapes[e.items[le.mate][0]];Ee.min.fromArray(te.bb),Ee.max.fromArray(te.bb,3);let re=Ee.getCenter(new O).applyMatrix4(r[le.mate]);return{c:le,s0:tu(le.P,re.x,re.z,0,le.P.L,.1)[0]}});a.mates=b;let w=i.carrier,R=(w.xa-w.xb)/2,S=20*Li,T=le=>{let Ee=(w.ztop+w.zb+le+Math.PI*R-w.n*S)/2;return on([[w.xa,w.ztop,0,1],[w.xa-R,Ee,R,-1],[w.xb,w.zb+le,0,1]])};a.carrier=E(w.item,T(0),S,!0);let H=i.rope,N=10,B=132,$=.06,C=.375+$,k=2,ae=180,[z,ge]=e.piv.climber,Z=e.items[e.items.findIndex(le=>e.parts[le[1]].n==="P613-R2")][4],ee=Z[3]+.75,ce=[1.5417,-1],He=34,Te=[[1.44,-.358],[1.146+$,1.127],...Array.from({length:8},(le,Ee)=>{let te=(91.8+2.8*Ee)*Math.PI/180,re=1.98513+$;return[.7245+re*Math.cos(te),-.23445+re*Math.sin(te)]})],$e=(()=>{let le=B+14+He+28,Ee=e.items[H.item],te=[];for(let se=0;se<le-1;se++)for(let xe=0;xe<N;xe++){let he=se*N+xe,Me=se*N+(xe+1)%N;te.push(he,Me,Me+N,he,Me+N,he+N)}Ee[0]=e.shapes.length;let re={v:le*N,t:te.length/3,e:0,l:0,faces:[["Rope",0]],vol:0,solids:1,skipped:0,bb:[0,0,0,1,1,1],nS:le,dyn:{P:new Float32Array(le*N*3),N:new Int16Array(le*N*4),E:new Float32Array(0),I:new Uint32Array(te),EI:new Uint32Array(0),F:new Uint16Array(le*N)}};return e.shapes.push(re),r[H.item].identity(),re})();a.rope={item:H.item,s:$e};function ke(le){let Ee=(le-60)*Math.PI/180,te=Math.cos(Ee),re=Math.sin(Ee),se=([_,m])=>{let A=Z[4]*_+Z[6]*m+Z[7]-z,D=Z[8]*_+Z[10]*m+Z[11]-ge;return[z+A*te-D*re,ge+A*re+D*te]},xe=Te.map(se),he=.379,Me=1;for(;Me<xe.length-1;Me++){let[_,m]=xe[Me],A=di(H.idler[0]-_,H.idler[1]-m),D=Math.atan2(H.idler[1]-m,H.idler[0]-_)+Math.asin(he/A),j=sn(le*Math.PI/180-D,Qr),me=Math.atan2(Te[Me+1][1]-Te[Me][1],Te[Me+1][0]-Te[Me][0]);if(j<sn(me,Qr))break}let L=on([[...H.spool,C,1],[...H.idler,he,1],...xe.slice(1,Me+1).reverse().map(_=>[..._,0,1]),[...xe[0],0,1]]),q=L.S[2],G=[Math.cos(q.th),Math.sin(q.th)],J=xe[Me];return{R:L,k:Me,G:xe,W:se,lever:Math.abs((J[0]-z)*G[1]-(J[1]-ge)*G[0])}}let Q=ke(ae).R.L,pe=ke(60).R.L;a.climb=le=>{let Ee=ke(le);return{lever:Ee.lever,out:Ee.R.L-ke(43.5).R.L,wraps:k+(Q-Ee.R.L)/(Qr*C),left:Ee.k}};function Se(le){let{R:Ee,G:te,W:re}=ke(le.climber),se=$e.dyn,xe=$e.nS,he=[],Me=k+(Q-Ee.L)/(Qr*C),L=.46,q=L+.125*Me,G=Ee.S[0].th-Math.PI/2;for(let oe=0;oe<B;oe++){let ye=oe/(B-1),be=G-(1-ye)*Qr*Me;he.push([L+(q-L)*ye,H.spool[0]+C*Math.cos(be),H.spool[1]+C*Math.sin(be)])}let J=Ee.S[0].l,_=J+Ee.S[1].l;for(let oe=0;oe<14;oe++)ar(Ee,J+(_-J)*oe/13,y),he.push([.65,y[0],y[1]]);let m=Ee.S.slice(3),A=m.length,D=He-A-1,j=Ee.S[2];for(let oe=1;oe<=D;oe++){let ye=oe/(D+1);he.push([.65+(ee-.65)*ye,j.x+Math.cos(j.th)*j.l*ye,j.y+Math.sin(j.th)*j.l*ye])}for(let oe of m)he.push([ee,oe.x,oe.y]);he.push([ee,...te[0]]);let me=Math.atan2(Te[0][1]-ce[1],Te[0][0]-ce[0]),ue=Math.acos(C/di(Te[0][0]-ce[0],Te[0][1]-ce[1]));for(let oe=0;oe<27;oe++){let ye=oe/26,be=me+ue+(Qr-2*ue)*ye;he.push([ee+.13*ye,...re([ce[0]+C*Math.cos(be),ce[1]+C*Math.sin(be)])])}he.push([ee+.13,...te[0]]);let P=new wr,X=new O,ie=new O,de=new O(1,0,0),V=new O;for(let oe=0;oe<xe;oe++){let ye=he[Math.max(0,oe-1)],be=he[Math.min(xe-1,oe+1)];ie.set(be[0]-ye[0],be[1]-ye[1],be[2]-ye[2]).normalize(),de.set(1,0,0).addScaledVector(ie,-ie.x).normalize(),V.crossVectors(ie,de);for(let De=0;De<N;De++){let U=De/N*Qr,ne=Math.cos(U),fe=Math.sin(U),Re=oe*N+De,Ne=de.x*ne+V.x*fe,_e=de.y*ne+V.y*fe,Ce=de.z*ne+V.z*fe;X.set(he[oe][0]+$*Ne,he[oe][1]+$*_e,he[oe][2]+$*Ce),P.expandByPoint(X),X.toArray(se.P,Re*3),se.N.set([Ne*32e3,_e*32e3,Ce*32e3],Re*4)}}return a.ropeC=he,$e.bb.splice(0,6,...P.min.toArray(),...P.max.toArray()),a.rope.dirty?.(),Ee.L}let Ue={},Ve=(le,Ee,te)=>{if(Ue[le]!==Ee)return Ue[le]=Ee,te()},Ae=h,et=pe,Ke=i.spins.flatMap(le=>le.items.map(Ee=>[Ee,le]));return a.update=le=>{Ve("belt",le.stage+","+le.carriage,()=>{Ae=I(le)}),Ve("carrier",s(le),()=>a.carrier.move(T(s(le)),0)),Ve("rope",le.climber,()=>{et=Se(le)});for(let[te,re]of a.chains.entries())Ve("c"+te,le[re.q],()=>re.move(re.P,re.k*le[re.q]*Math.PI/180*re.r));let Ee=new Map;for(let[te,re]of Ke){let se;if(re.q[0]==="b"){let xe=+re.q[1],he=Ae.arcs[xe],Me=h.arcs[xe];se=cv(he.a0-Me.a0)-he.s*(he.pos-Me.pos)/he.r}else se=re.q==="rope"?(et-pe)/C:le[re.q]*Math.PI/180;Ee.set(te,[re.ax,re.c,se*re.k*(re.ax==="y"?-1:1)])}for(let{c:te,s0:re}of b){let se=te.k*le[te.q]*Math.PI/180*te.r,[xe,he,Me]=ar(te.P,re,[]),[L,q,G]=ar(te.P,re+se,[]);Ee.set(te.mate,["y",[xe,he],-(G-Me),[L-xe,q-he]])}return Ee},a.list=[...a.belts,...a.chains,a.carrier,a.rope],a.route=o,a.R0=h,a}var dv=5/25.4,ln=8,hn=2*Math.PI,cn=["in","sl","sr","gr"];function pv(e,t,r){let i=e.mech.drive;if(!i)return null;let a=c=>new O(...c),n=i.spins.map(c=>({...c,a:a(c.n),at:new We().makeTranslation(...c.c),back:new We().makeTranslation(...c.c.map(f=>-f)),m:new We})),s=i.belts.map(c=>{let f=e.items[c.item],x=e.shapes[f[0]],v=(p,y)=>new Float32Array(t,p,y).slice();f[0]=e.shapes.length;let g={...x,bb:[...x.bb],dyn:{P:v(x.p,x.v*3),N:new Int16Array(t,x.n,x.v*4).slice(),E:v(x.ep,x.e*3)}};return e.shapes.push(g),{...c,s:g,dirty:null,now:0,sets:[],P:on([[0,0,c.r[0],1],[c.D,0,c.r[1],1]],!0)}});function o(c){let f=r[c.item],x=a(c.u),v=a(c.n),g=v.clone().cross(x),p=a(c.o),y=new We().makeBasis(x,g,v).setPosition(p),I=y.clone().invert().multiply(f),E=c.P.S,b=c.P.L,w=(H,N)=>{let B=1e9,$=[0,0];for(let C of E){let k,ae;if(C.arc){let z=Math.hypot(H-C.x,N-C.y);ae=((Math.atan2(N-C.y,H-C.x)-C.a0)%hn+hn)%hn*C.r,ae>C.l&&(ae=ae-C.l<hn*C.r-ae?C.l:0);let ge=C.a0+ae/C.r;k=Math.abs(Math.hypot(H-C.x-C.r*Math.cos(ge),N-C.y-C.r*Math.sin(ge))),k<B&&(B=k,$=[C.at+ae,C.r-z])}else{let z=Math.cos(C.th),ge=Math.sin(C.th);ae=Math.min(C.l,Math.max(0,(H-C.x)*z+(N-C.y)*ge)),k=Math.hypot(H-C.x-ae*z,N-C.y-ae*ge),k<B&&(B=k,$=[C.at+ae,-(H-C.x)*ge+(N-C.y)*z])}}return $},R=new O,S=[],T=H=>{let N=H.length/3,B=new Float32Array(N*4);for(let $=0;$<N;$++){R.fromArray(H,$*3).applyMatrix4(I);let[C,k]=w(R.x,R.y);ar(c.P,C,S),B.set([C,k,R.z,S[2]],$*4)}return B};c.toW=I.clone().invert(),c.R=new Je().setFromMatrix4(I),c.Ri=c.R.clone().invert(),c.pv=T(c.s.dyn.P),c.pe=T(c.s.dyn.E),c.sets[0]={P:c.s.dyn.P.slice(),N:c.s.dyn.N.slice(),E:c.s.dyn.E.slice()},c.L=b}function l(c,f){if(c.sets[f])return c.sets[f];let x=(f>ln/2?f-ln:f)/ln*c.L/c.N,v=[],g=new O,p=c.sets[0],y=(E,b)=>{for(let w=0;w<b.length/3;w++){let R=w*4;ar(c.P,E[R]+x,v);let S=E[R+1];g.set(v[0]-S*Math.sin(v[2]),v[1]+S*Math.cos(v[2]),E[R+2]).applyMatrix4(c.toW).toArray(b,w*3)}return b},I=new Int16Array(p.N.length);for(let E=0;E<I.length/4;E++){ar(c.P,c.pv[E*4]+x,v);let b=v[2]-c.pv[E*4+3],w=Math.cos(b),R=Math.sin(b),S=E*4;g.set(p.N[S],p.N[S+1],p.N[S+2]).applyMatrix3(c.R),g.set(g.x*w-g.y*R,g.x*R+g.y*w,g.z).applyMatrix3(c.Ri),I[S]=g.x,I[S+1]=g.y,I[S+2]=g.z}return c.sets[f]={P:y(c.pv,new Float32Array(p.P.length)),N:I,E:y(c.pe,new Float32Array(p.E.length))}}let h=Object.fromEntries(cn.map(c=>[c,0])),u=(c,f,x)=>h[c]+(f?x.intake*Math.PI/180:0);function d(c,f){for(let x of n){let v=u(x.q,x.rel,c)*x.k;if(v){x.m.makeRotationAxis(x.a,v%hn).premultiply(x.at).multiply(x.back);for(let g of x.items)f.set(g,["m",x.m])}}for(let x of s){let v=u(x.q,x.rel,c)*x.k*x.r[0]/(x.P.L/x.N),g=Math.round((v-Math.floor(v))*ln)%ln;if(g===x.now)continue;x.sets[0]||o(x),x.now=g;let p=l(x,g),y=x.s.dyn;y.P.set(p.P),y.N.set(p.N),y.E.set(p.E),x.dirty?.()}}return{roll:h,update:d,belts:s,spins:n,D:i,phase:l,unroll:o,PITCH:dv}}var fv=0,mv=([e,t,r])=>e+t*256+r*65536,ru={off:null,purple:[176,38,255],white:[255,250,238],green:[20,235,90],red:[255,36,30],blue:[40,90,255]},vs={green:[40,230,70],red:[255,45,35],orange:[255,140,20]},gv=[255,104,20];function _v(e,t,r){let i=[];e.items.forEach((g,p)=>{let y=e.shapes[g[0]].glow;if(y)for(let I of y)i.push([p,new O(...I)])});let a=i.length,n=new rr,s=new vt(new Float32Array(a*3),3),o=new vt(new Float32Array(a*4),4);n.setAttribute("position",s),n.setAttribute("glow",o);for(let g of[s,o])g.setUsage(Th);let l={px:{value:900},ortho:{value:0}},h=new _p(n,new cr({uniforms:l,transparent:!0,depthWrite:!1,vertexShader:"attribute vec4 glow; uniform float px,ortho; varying vec3 c; void main(){ c=glow.rgb; vec4 v=modelViewMatrix*vec4(position,1.); gl_PointSize=glow.a<=0.?0.:min(160.,glow.a*px/(ortho>.5?1.:-v.z)); if(ortho>.5) v.z+=.15; else v.xyz*=1.-.15/max(1.,-v.z); gl_Position=projectionMatrix*v; }",fragmentShader:"varying vec3 c; void main(){ float r=length(gl_PointCoord-.5)*2.; if(r>1.) discard; float a=1.-r; gl_FragColor=vec4(c,a*a*.55); }"}));h.frustumCulled=!1,h.renderOrder=4,r.add(h);let u=new Map,d=new Map(t.motors),c=new O,f={};function x(g,p,y,I,E){u.clear();let b=(w,R=.5)=>E||I/w%1<R;if(g){if((g===1||b(.4))&&u.set(t.rsl,gv),g===2&&ru[p])for(let w of t.leds)u.set(w,ru[p]);for(let[w,R]of d){if(g===1){b(.8)&&u.set(w,vs.orange);continue}let S=y[R]||0;Math.abs(S)<.01?u.set(w,vs.orange):b(.9-.55*Math.min(1,Math.abs(S)))&&u.set(w,S>0?vs.green:vs.red)}}}function v(g,p,y,I,E){e.items.forEach((b,w)=>{g[w*16+15]=1});for(let[b,w]of u)g[b*16+15]=1+(E?mv(w):fv);i.forEach(([b,w],R)=>{let S=E&&y[b]===1&&u.get(b);c.copy(w).applyMatrix4(p[b]),c.toArray(s.array,R*3);let T=I.x*c.x+I.y*c.y+I.z*c.z>I.w&&I.x**2+I.y**2+I.z**2>.5;S&&!T?o.array.set([S[0]/255,S[1]/255,S[2]/255,b===t.rsl?3.4:d.has(b)?.6:1.7],R*4):o.array[R*4+3]=0}),s.needsUpdate=o.needsUpdate=!0}return{set:x,apply:v,U:l,val:u,seen:f}}var yt={R:2.25,r:2,L:11.875},xs={R:8.125},un=-.6875;function vv(e,t,r,i){let a=e.mech.drive,n=a.slide,[s,o]=a.wheel,[l,h]=e.pivot,u=l-s,d=1.5,c=te=>new cr({glslVersion:Fn,side:Sr,uniforms:{...i,col:{value:new O(...te)}},vertexShader:"uniform vec3 col; out vec3 vW; out vec3 vV; out vec3 vN; flat out vec4 vC; flat out float vId; flat out float vF; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vec4 v=viewMatrix*w; vV=v.xyz; vN=normalMatrix*normal; vC=vec4(col,1.); vId=-9.; vF=0.; gl_Position=projectionMatrix*v; }",fragmentShader:r.fragmentShader}),f=[[yt.r,-yt.L/2],[yt.R,-yt.L/2],[yt.R,yt.L/2],[yt.r,yt.L/2],[yt.r,-yt.L/2]],x=new rr,v=[],g=[],p=[];for(let te=0;te<4;te++){let[re,se]=f[te],[xe,he]=f[te+1],Me=Math.sign(he-se),L=-Math.sign(xe-re);for(let q=0;q<=64;q++){let G=q/64*2*Math.PI,J=Math.cos(G),_=Math.sin(G),m=v.length/3;v.push(se,re*J,re*_,he,xe*J,xe*_);for(let A=0;A<2;A++)g.push(L,Me*J,Me*_);q<64&&p.push(m,m+2,m+1,m+1,m+2,m+3)}}x.setAttribute("position",new tr(v,3)),x.setAttribute("normal",new tr(g,3)),x.setIndex(p);let y=new Zt(x,c([.93,.93,.91])),I=[];for(let[te,re]of f.slice(0,4))for(let se=0;se<64;se++)for(let xe of[se,se+1]){let he=xe/64*2*Math.PI;I.push(re,te*Math.cos(he),te*Math.sin(he))}let E=new rr;E.setAttribute("position",new tr(I,3)),y.add(new ic(E,new Kh({color:3817285,transparent:!0,opacity:.55})));let b=56,w=72,R=new rr,S=new Float32Array((b+1)*(w+1)*3),T=[];for(let te=0;te<b;te++)for(let re=0;re<w;re++){let se=te*(w+1)+re;T.push(se,se+1,se+w+1,se+1,se+w+2,se+w+1)}R.setAttribute("position",new vt(S,3)),R.setIndex(T);let H=new Zt(R,c([.12,.7,.62])),N=xs.R,B=Math.sqrt((N+d)**2-o**2),$=B+.4,C=$+1.1,k=-1,ae=Math.atan2(o,$)+Math.acos((N+d)/Math.hypot($,o)),z=N*Math.cos(ae),ge=N*Math.sin(ae),Z=$-d*Math.cos(ae),ee=o-d*Math.sin(ae),ce=3.3;function He(te,re){let se=Math.sqrt(Math.max(0,N*N-(te*N/(te>0?N+(C-N)*re:N))**2));if(!re||te<=z)return[se,se,2];let xe=Math.sqrt(Math.max(0,1-Math.max(0,(te-$)/(C-$))**2)),he=Math.min(1,(te-z)/(Z-z)),Me=te<Z?ge+(ee-ge)*he:o-Math.sqrt(Math.max(0,d*d-(Math.min(te,$)-$)**2)),L=ge+(ce-ge)*Math.min(1,(te-z)/($-z));return[se+(Me*xe-se)*re,se+(L*xe-se)*re,2+3*he*re]}function Te(te){if(te=Math.round(te*40)/40,te===k)return;k=te;let re=N+(C-N)*te;for(let xe=0;xe<=b;xe++){let he=-Math.cos(Math.PI*xe/b),Me=he<0?he*N:he*re,[L,q,G]=He(Me,te);for(let J=0;J<=w;J++){let _=J/w*2*Math.PI,m=Math.cos(_),A=Math.sin(_),D=G>2.01?(Math.abs(m)**G+Math.abs(A)**G)**(-1/G):1;S.set([Me,L*m*D,q*A*D],(xe*(w+1)+J)*3)}}R.attributes.position.needsUpdate=!0,R.computeVertexNormals();let se=R.attributes.normal;for(let xe=0;xe<=b;xe++){let he=xe*(w+1),Me=he+w,L=new O().fromBufferAttribute(se,he).add(new O().fromBufferAttribute(se,Me)).normalize();se.setXYZ(he,...L),se.setXYZ(Me,...L)}se.needsUpdate=!0}for(let te of[y,H])te.matrixAutoUpdate=!1,te.visible=!1,te.frustumCulled=!1,t.add(te);Te(0);let $e=te=>{let re=Math.min(n.z.length-1.001,Math.max(0,(te-n.x0)/n.dx)),se=Math.floor(re);return n.z[se]+(n.z[se+1]-n.z[se])*(re-se)};function ke(te,re){let se=Math.cos(re),xe=Math.sin(re),he=yt.L/2*se,Me=he+yt.R*xe,L=[];for(let _=0;_<=60;_++){let m=-Me+Me*_/30,A=Math.min(1,Math.max(0,Math.abs(m)-he)/(yt.R*xe||1));L.push([m,$e(te+m)-yt.R*(1-Math.sqrt(1-A*A))])}let q=-1e9,G=0;for(let _ of L)if(_[0]<0){for(let m of L)if(m[0]>0){let A=m[0]-_[0],D=_[1]+(m[1]-_[1])*-_[0]/A;D>q&&(q=D,G=(m[1]-_[1])/A)}}let J=L[30][1];if(J>=q){let _=-9,m=9;for(let[A,D]of L)A>0&&(_=Math.max(_,(D-J)/A)),A<0&&(m=Math.min(m,(J-D)/-A));q=J,G=_+(m-_)*.2}return[q,G]}let Q=te=>te>10?8.7:te>8.2?5.4+(te-8.2)*1.83:te>4.5?2.3+(te-4.5)*.84:2.3,pe=te=>{for(let re=Math.PI/2;re>0;re-=.01){let se=Math.cos(re),xe=Math.sin(re),he=1;for(let Me of[-1,1])for(let L of[-1,1])Math.abs(Me*yt.L/2*xe+L*yt.R*se)>Q(te+Me*yt.L/2*se-L*yt.R*xe)+.02&&(he=0);if(he)return re}return 0},Se=40,Ue=-9.55,Ve=[],Ae=te=>{let re=[],se=te;for(let xe=Se;xe>=Ue-.01;xe-=.25)se=Math.min(se,pe(xe)),re.push([xe,se]);for(let xe=0;xe<14;xe++)for(let he=re.length-2;he>0;he--)re[he][1]=Math.min(re[he][1],(re[he-1][1]+2*re[he][1]+re[he+1][1])/4);for(let xe of re)xe.push(...ke(xe[0],xe[1]));for(let xe=0;xe<3;xe++)for(let he=1;he<re.length-1;he++)for(let Me of[2,3]){let L=(re[he-1][Me]+2*re[he][Me]+re[he+1][Me])/4;re[he][Me]=Me===2?Math.max(L,re[he][2]):L}return re},et={},Ke=(te,re)=>{let se=et[re]||(et[re]=Ae(re)),xe=Math.min(se.length-1.001,Math.max(0,(Se-te)/.25)),he=Math.floor(xe),Me=xe-he,L=[1,2,3].map(m=>se[he][m]+(se[he+1][m]-se[he][m])*Me),[q,G,J]=L,_=Math.atan(J)*Math.cos(q);return new We().makeTranslation(te,0,G+yt.R/Math.cos(Math.atan(J))).multiply(new We().makeRotationZ(q)).multiply(new We().makeRotationY(-_))},le=te=>new We().makeTranslation(l,0,h+te.lift).multiply(new We().makeRotationY(te.arm*Math.PI/180)).multiply(new We().makeTranslation(-u,0,0)),Ee=new We().makeRotationY(-Math.PI/2);return{section:He,coral:y,algae:H,squeeze:Te,inside:Ke,rest:ke,coralIn:(te,re=0)=>le(te).multiply(new We().makeTranslation(-re,0,0)).multiply(Ee),algaeIn:(te,re=$)=>le(te).multiply(new We().makeTranslation(-re,0,0)),mix:(te,re,se)=>{let xe=[new O,new O],he=[new er,new er],Me=new O;te.decompose(xe[0],he[0],Me),re.decompose(xe[1],he[1],Me);let L=[[0,0,0,1],[1,0,0,0],[0,1,0,0],[0,0,1,0]].map(q=>he[1].clone().multiply(new er(...q))).sort((q,G)=>Math.abs(he[0].dot(G))-Math.abs(he[0].dot(q)))[0];return he[1].copy(L),new We().compose(xe[0].lerp(xe[1],se),he[0].slerp(he[1],se),new O(1,1,1))},arm:le,FREE:B,HELD:$,reach:u,X0:Se,X1:Ue,yawMax:pe,half:Q,h:$e}}var ua=(e,t,r)=>Math.min(r,Math.max(t,e)),dn=e=>e*e*(3-2*e),xv=["lift","arm","intake","climber"],jt={in:18,sl:22,sr:22,gr:30},Rl={lift:82,arm:600,intake:400,climber:200,in:18,sl:22,sr:22,gr:30},pn=386,da={lift:0,arm:-82,intake:112},pi=3,Cl=(e,t)=>{let r=0;for(;r<e.length-1&&e[r+1][0]<=t;)r++;if(r===e.length-1||t<=e[0][0])return e[r][1];let[i,a]=e[r],[n,s]=e[r+1];return a+(s-a)*dn((t-i)/(n-i))},iu=(e,t)=>{let r=e[0][1];for(let[i,a]of e)i<=t&&(r=a);return r},yv=(e,t)=>{let r=0;for(let i=0;i<e.length;i++){let a=e[i][0],n=i+1<e.length?e[i+1][0]:1e9;t>a&&(r+=(Math.min(t,n)-a)*e[i][1])}return r},ys="pit check video",Ot="floor demo video";function Sv(e){let{M:t,el:r,$:i,pose:a,applyPose:n,curM:s,scene:o,solidMat:l,U:h,mech:u,state:d}=e,c=t.mech.drive,f=u.drive,x=_v(t,c,o),v=vv(t,o,l,h),g=matchMedia("(prefers-reduced-motion: reduce)"),p=-Math.asin((t.pivot[1]-un-xs.R)/(v.reach+v.HELD))*180/Math.PI,y={power:0,led:"off",run:null,t:0,play:!1,speed:.25,clock:0,hand:{in:0,sl:0,sr:0,gr:0},hold:null,shot:null,focus:!1,saved:null,step:-1,rate:{},was:null};function I(q,G,J,_){let m=new O,A=new er,D=new O;G.decompose(m,A,D);let j=q==="coral"?45:105,me=q==="coral"?3.6/j:1.2/j,ue=Math.min(_,me);m.addScaledVector(J,j*ue);let P=_-ue,X=J.z*j,ie=J.x*j,de=q==="algae"?xs.R:Math.abs(new O(1,0,0).applyQuaternion(A).z)*yt.L/2+yt.R*.3,V=J.z>.7&&P>X/pn,oe=0;for(;P>0&&oe<7;){let ye=m.z-de-un,be=(X+Math.sqrt(Math.max(0,X*X+2*pn*ye)))/pn;if(P<be)m.x+=ie*P,m.z+=X*P-pn*P*P/2,P=0;else if(m.x+=ie*be,m.z=de+un,P-=be,X=q==="algae"?(pn*be-X)*.62:0,ie*=q==="algae"?.85:.25,oe++,q==="coral"){let De=dn(Math.min(1,P/.35));A.slerp(new er().setFromAxisAngle(new O(0,1,0),Math.PI),De),m.z=un+de+(yt.R-de)*De,m.x+=Math.sign(ie||-1)*yt.L/2*De,P=0}}return V?null:new We().compose(m,A,new O(1,1,1))}let E=q=>new O(-1,0,0).applyAxisAngle(new O(0,1,0),q.arm*Math.PI/180);function b(q){let G={name:q,steps:[],J:{lift:[[0,0]],arm:[[0,da.arm]],intake:[[0,da.intake]]},Q:{in:[[0,0]],sl:[[0,0]],sr:[[0,0]],gr:[[0,0]]},led:[[0,"off"]],coral:[],algae:[]},J=0,_=(P,X,ie,de)=>G.J[P].push([J+X,G.J[P].at(-1)[1]],[J+ie,de]),m=(P,X,ie)=>G.Q[P].push([J+X,ie]),A=(P,X)=>G.led.push([J+P,X]),D=(P,X,ie,de,V,oe)=>{G.steps.push({t0:J,t1:J+P,title:X,text:ie,by:de,src:V,focus:oe}),J+=P},j=(P,X,ie,de)=>{let V=J+X;G[P].push({t0:V,t1:ie==null?1e9:J+ie,f:(oe,ye)=>de(oe-V,ye)})},me=P=>{let X=G[P].at(-1);X&&(X.t1=Math.min(X.t1,J))},ue={R:G,get t(){return J},j:_,q:m,led:A,step:D,pc:j,coralIn(P,X){j("coral",0,.45,()=>({m:v.inside(34,P)})),_("intake",.05,.35,0),m("in",.1,jt.in),m("sl",.1,jt.sl),m("sr",.1,jt.sr),A(.1,"purple"),D(.45,"Lower the intake",X?"The intake drops onto the front bumper while the arm keeps the algae overhead, out of the way.":"The intake drops onto the front bumper with its rollers already turning. The gripper waits with one pair of wheels on each side of the cradle.","Intake X44, 51:1 through a jackshaft and two #25 chains. Rollers: X60, 4:1 by belt.",`About .3 s in the ${ys}`,["intake","intake_mount"]);let ie=[[0,34],[.56,10.5],[.8,1],[1.2,-8.4],[1.32,v.X1]],de=V=>{let oe=0;for(;oe<ie.length-2&&ie[oe+1][0]<=V;)oe++;let[ye,be]=ie[oe],[De,U]=ie[oe+1];return be+(U-be)*ua((V-ye)/(De-ye),0,1)};return j("coral",0,1.42,V=>({m:v.inside(de(V),P)})),D(.56,"Take in the coral","The kicker turns backwards and lifts the leading edge while the front and top rollers pull. One belt chain drives all of them, and a gear pair reverses the kicker.","Rollers X60. All roller shafts turn at the same speed.","Kicker, ramp and rollers: binder. In a match the robot drives over the coral; here the coral comes to the robot",["intake","intake_mount"]),_("intake",.02,.32,da.intake),m("in",.3,0),A(.02,"off"),D(.3,"Lift the intake clear","As soon as the tail leaves the ramp the intake folds back inside the bumpers for protection.","Triggered by a beam break in the intake mount",`Binder, and the ${ys}`,["intake","intake_mount","straightenator"]),A(.4,"white"),m("sl",.46,0),m("sr",.46,0),D(.56,"Straighten and feed the cradle","Four wheel shafts on each side turn the coral in line and push it under the elevator. The sides are not coupled, so one can slip or reverse to clear a jam.","One X44 per side, 3:1, then 1:1 belts. The first cradle sensor slows the coral, the second starts the handoff.","Binder. Lights turn white once a coral is on board",["straightenator","cradle"]),me("coral"),ue},grip(){let P=G.coral.at(-1).f;return me("coral"),m("gr",0,jt.gr),m("gr",.3,0),j("coral",0,.3,(X,ie)=>({m:v.mix(v.inside(v.X1,0),v.coralIn(ie),dn(ua(X/.25,0,1)))})),D(.3,"Grip the coral in the cradle","The elevator is fully down and the arm is on its stop. Four 3 in wheels squeeze the 4.5 in tube and pull it up out of the cradle, then hold it.",`Gripper X44 in the arm, ${c.ratio.gr}:1 through the placed belts and gears (the binder says 19.5:1)`,`Same pose in the ${Ot}`,["arm","cradle"]),ue},score(){j("coral",0,1.75,(de,V)=>({m:v.coralIn(V)})),_("arm",.1,.4,90),_("lift",.02,.62,49),_("arm",.62,.9,45),A(0,"red"),A(.92,"blue"),D(1.05,"Swing out and raise","The arm swings out over the rear bumper while the elevator climbs: first the carriage, then carriage and stage together, all on one belt.","Elevator: two X60, 5:1, 49 in in about .6 s. Arm: X44, 59:1. Lights are red while aligning and blue when lined up.",`Order and timing from the ${Ot}; light codes from the binder`,["stage","carriage","arm","elevator_fixed"]),_("lift",0,.5,18),_("arm",.05,.5,0),A(.1,"red"),D(.7,"Lower onto the branch","The arm levels as the elevator drops, which would slide the coral over a reef branch. Upright coral, level arm: the wheel shafts sit square to the arm.","Elevator and arm move together",`${Ot[0].toUpperCase()+Ot.slice(1)}. The robot does this with no reef in front of it`,["stage","carriage","arm","elevator_fixed"]);let P={lift:18,arm:0},X=v.coralIn(P),ie=E(P);return m("gr",0,-jt.gr),m("gr",.35,0),A(.1,"off"),j("coral",0,null,de=>({m:I("coral",X,ie,de)})),D(.95,"Eject the coral","The wheels reverse and the coral leaves along the arm. On the field they run out at the speed the chassis backs away, so it is let go gently.","Gripper X44 in reverse",`Binder and ${Ot}`,["arm"]),_("arm",0,.35,da.arm),_("lift",0,.5,0),D(.5,"Back to the cradle","The arm folds down first, then the elevator lowers its wheels over the cradle, ready for the next coral.","Elevator and arm",Ot[0].toUpperCase()+Ot.slice(1),["stage","carriage","arm","elevator_fixed"]),ue},algaeIn(){let P=xs.R+un,X=v.algaeIn({lift:0,arm:p}),ie=X.elements[12]-.6,de=(V,oe)=>{let ye=-44+(ie+44)*dn(ua(V/.85,0,1));return{m:new We().makeTranslation(ye,0,P),q:0}};return j("algae",0,.4,()=>de(0)),_("lift",0,.1,pi),_("arm",.08,.3,p),_("lift",.25,.4,0),m("gr",.15,jt.gr*.7),D(.4,"Point the arm at the carpet",`The elevator lifts ${pi} in so the wheels clear the cradle and bumper. The arm stops ${Math.abs(p).toFixed(0)}\xB0 below level with the elevator down. At that angle the wheels meet an algae sitting just behind the rear bumper.`,"Arm X44, 59:1. Wheels already pulling in.",`${Ot[0].toUpperCase()+Ot.slice(1)}; the angle is worked out from the model`,["arm","carriage"]),j("algae",0,.9,de),D(.9,"Back up to the algae","The robot drives backwards until the 16 in ball meets the wheels. Here the ball comes to the robot.","Drivetrain (not animated)",Ot[0].toUpperCase()+Ot.slice(1),["arm","bumper"]),j("algae",0,.4,(V,oe)=>{let ye=dn(ua(V/.3,0,1));return{m:v.mix(new We().makeTranslation(ie,0,P),v.algaeIn(oe),ye),q:ye}}),m("gr",.3,jt.gr*.12),A(.3,"green"),D(.4,"Pinch it","The wheels turn inwards and draw the ball into a neck between them. Friction and squeeze hold it; nothing wraps around it.","Gripper X44. A light sensor on the gripper sees the ball, then the wheels hold with low power.","Binder: lights turn green. Ball shape is a sketch of what the video shows",["arm"]),j("algae",0,null,(V,oe)=>({m:v.algaeIn(oe),q:1})),_("arm",.05,.4,90),m("gr",.05,0),D(.65,"Carry it overhead","The arm swings straight up. The ball rides above the elevator, so the intake and cradle stay free for a coral.","Arm X44, 59:1",Ot[0].toUpperCase()+Ot.slice(1),["arm","carriage"]),ue},algaeOut(P){_("arm",.05,.4,0),D(.55,"Level the arm","The ball comes down to the rear at a height set by the elevator: lowest for the processor.","Arm X44",Ot[0].toUpperCase()+Ot.slice(1),["arm","carriage"]),me("algae");let X={lift:0,arm:0},ie=E(X),de=v.algaeIn(X,v.HELD+.8);return m("gr",0,-jt.gr),m("gr",.4,0),A(.1,P?"white":"off"),j("algae",0,null,V=>V<.05?{m:v.algaeIn(X,v.HELD+.8*V/.05),q:1-V/.05}:{m:I("algae",de,ie,V-.05),q:0}),D(P?.6:1.2,"Eject the algae","The wheels reverse and the squeezed ball springs away.","Gripper X44 in reverse",Ot[0].toUpperCase()+Ot.slice(1),["arm"]),_("lift",0,.12,pi),_("arm",0,.3,da.arm),_("lift",.28,.4,0),D(.4,P?"Come down on the coral":"Back to the cradle",P?`The arm swings down with the elevator ${pi} in up, then the wheels drop to both sides of the waiting coral.`:`The arm returns to its stop with the elevator ${pi} in up, so the wheels clear the bumper and cradle.`,"Arm X44",Ot[0].toUpperCase()+Ot.slice(1),["arm","cradle"]),ue}};return ue}function w(){let q=b("System check"),{j:G,q:J,led:_,step:m,R:A}=q;A.J.climber=[[0,62]];let D=`Pit check, as in the ${ys}`;return G("intake",.05,.35,0),J("in",.3,jt.in),_(.1,"purple"),J("in",1.1,0),m(1.2,"Intake","Down, then all rollers. Watch the kicker turn against the others.","X44 pivot, X60 rollers",D,["intake","intake_mount"]),G("intake",0,.3,112),_(0,"off"),J("sl",.35,jt.sl),J("sl",.85,0),J("sr",.85,jt.sr),J("sr",1.35,0),J("sl",1.45,jt.sl),J("sr",1.45,-jt.sr),J("sl",1.9,0),J("sr",1.9,0),m(2,"Straightenator","Left side, right side, then both in opposite directions, which is how it clears a jam.","One X44 per side, 3:1","Binder",["straightenator"]),G("lift",0,.1,pi),G("arm",.08,.43,90),G("lift",.35,.5,0),G("arm",.58,.93,0),m(1.05,"Arm",`From its stop to straight up, then level. The elevator first lifts ${pi} in: lower than about 2 in, the wheels would hit the cradle and rear bumper.`,"X44, 59:1, last stage #25 chain",D,["arm","carriage"]),J("gr",0,jt.gr),J("gr",.5,0),J("gr",.6,-jt.gr),J("gr",1.1,0),m(1.2,"Gripper wheels","In, then out. The motor sits near the pivot and a belt runs down the arm.",`X44, ${c.ratio.gr}:1`,"Binder",["arm"]),G("lift",0,.6,49),G("lift",.85,1.45,0),m(1.6,"Elevator","Carriage first, then stage and carriage together, and back.","Two X60, 5:1, 30-tooth pulleys","Binder: full travel in about .6 s",["elevator_fixed","stage","carriage"]),G("lift",0,.12,pi),G("arm",0,.3,da.arm),G("lift",.28,.4,0),A.J.climber.push([q.t+.1,62],[q.t+.8,180],[q.t+1.2,180],[q.t+2.6,62]),m(2.7,"Climber","Surgical tubing swings it out as the winch pays out rope. The winch pulls it back in against a ratchet.","X44, 18:1, 1/8 in rope",`Opening seen in the ${ys}; tubing and ratchet from the binder`,["climber","climber_arm"]),A}let R={coral:["Coral",q=>b("Coral").coralIn(q).grip().score().R],algae:["Algae",()=>b("Algae").algaeIn().algaeOut().R],both:["Algae and coral",q=>b("Algae and coral").algaeIn().coralIn(q,1).algaeOut(1).grip().score().R],check:["System check",w]},S={"End on":0,Angled:.7,Crosswise:Math.PI/2},T=.7,H=null,N=q=>q.steps.at(-1).t1;function B(q,G){let J=v[q];J.visible=!!(G&&G.m),J.visible&&(J.matrix.copy(G.m),J.matrixWorldNeedsUpdate=!0,q==="algae"&&v.squeeze(G.q||0))}function $(){let q=y.run;if(q){for(let G of["coral","algae"]){let J=q[G].find(_=>y.t>=_.t0&&y.t<_.t1)||(y.t>=N(q)?q[G].at(-1):null);B(G,J&&J.f(y.t,a))}return}for(let G of["coral","algae"])y.shot&&y.shot.k===G?B(G,{m:I(G,y.shot.m,y.shot.d,y.shot.t),q:0}):y.hold===G?B(G,G==="coral"?{m:v.coralIn(a)}:{m:v.algaeIn(a),q:1}):B(G,null)}function C(q){let G=y.run;y.t=ua(q,0,N(G));for(let m in G.J)a[m]=Cl(G.J[m],y.t),y.rate[m]=(Cl(G.J[m],y.t+.01)-Cl(G.J[m],y.t-.01))/.02/Rl[m];for(let m of cn)f.roll[m]=yv(G.Q[m],y.t),y.rate[m]=iu(G.Q[m],y.t)/Rl[m];y.led=iu(G.led,y.t),n();let J=G.steps.findIndex(m=>y.t<m.t1),_=J<0?G.steps.length-1:J;_!==y.step&&(y.step=_,xe()),i("runT").value=y.t,i("runO").textContent=`${y.t.toFixed(2)} s`}let k=!1,ae=0,z=()=>y.play||y.shot||y.power&&!g.matches||cn.some(q=>y.hand[q]);function ge(q){if(!z()){if(k=!1,!y.run)for(let J in y.rate)y.rate[J]=0;ee(),e.draw();return}let G=Math.min(.2,Math.max(0,(q-ae)/1e3||0));if(ae=q,y.clock+=G,y.play){let J=N(y.run);C(y.t+G*y.speed),y.t>=J&&(y.play=!1,C(J),se())}else if(!y.run){let J=!1;for(let m of cn)f.roll[m]+=jt[m]*y.hand[m]*G*y.speed,y.rate[m]=y.hand[m],J||(J=y.hand[m]);y.shot&&(y.shot.t+=G*y.speed,y.shot.t>1.6&&(y.shot=null),$());let _=y.was;for(let m of xv)y.rate[m]=_?(a[m]-_[m])/Math.max(G,.001)/Rl[m]:0;y.led=y.hand.in>0?"purple":y.hold?{coral:"white",algae:"green"}[y.hold]:"off",J&&n(!0)}y.was={...a},ee(),e.draw(),requestAnimationFrame(ge)}let Z=()=>{k?e.draw():(k=!0,ae=performance.now(),requestAnimationFrame(ge))};function ee(){x.set(y.power,y.led,y.rate,y.clock,g.matches),x.apply(e.texData,s,d,h.clip.value,h.multi.value>.5),e.tex.needsUpdate=!0}let ce=()=>{$(),ee()};function He(){let q=y.run,G=y.focus&&q;if(G&&!y.saved&&(y.saved=d.slice()),!G){y.saved&&(d.set(y.saved),y.saved=null,e.sync(),e.tree());return}let J=q.steps[y.step].focus;for(let _=0;_<d.length;_++)d[_]=y.saved[_]===0?0:J.includes(t.items[_][2])?1:2;e.sync()}let Te=(q,G,J={})=>r("button",{onclick:G,...J},q),$e=(q,G)=>q.setAttribute("aria-pressed",!!G),ke=(q,G,J)=>{let _=G.map(([m,A])=>Te(A,()=>J(m)));return{b:_,set:m=>G.forEach(([A],D)=>$e(_[D],A===m)),row:r("div",{className:"sg"},r("span",{},q),r("div",{className:"set"},..._))}},Q=ke("Robot",[[0,"Off"],[1,"Disabled"],[2,"Enabled"]],q=>pe(q));function pe(q){y.power=q,Q.set(q),q<2&&(y.play=!1,re("in",0),re("sl",0),re("gr",0),se()),ee(),Z()}let Se=Object.entries(R).map(([q,[G]])=>[q,Te(G,()=>Me(q))]),Ue=ke("Coral arrives",Object.entries(S).map(([q,G])=>[G,q]),q=>{if(T=q,Ue.set(q),H==="coral"||H==="both"){let G=y.t,J=y.play;he(H),C(G),y.play=J,se(),Z()}}),Ve=Te("Play",()=>{!y.play&&y.t>=N(y.run)-1e-6&&(y.t=0),y.play=!y.play,y.play&&pe(2),se(),Z()}),Ae=q=>{let G=y.run.steps,J=q<0&&y.t-G[y.step].t0>.03?y.step:ua(y.step+q,0,G.length-1);y.play=!1,se(),C(G[J].t0+1e-4),Z()},et=r("select",{"aria-label":"Speed",onchange:q=>y.speed=+q.target.value},...[[1,"1\xD7 speed"],[.5,"1/2 speed"],[.25,"1/4 speed"],[.1,"1/10 speed"]].map(([q,G])=>r("option",{value:q,selected:q===.25},G))),Ke=Te("Ghost the rest",()=>{y.focus=!y.focus,$e(Ke,y.focus),He(),e.draw()},{"aria-pressed":"false",title:"Ghosts every assembly this step does not use"}),le=r("div",{id:"deck",hidden:!0},r("div",{className:"set",style:"margin-top:8px;flex-wrap:wrap"},Te("\u25C0",()=>Ae(-1),{title:"Previous step","aria-label":"Previous step"}),Ve,Te("\u25B6",()=>Ae(1),{title:"Next step","aria-label":"Next step"}),et,Ke),r("div",{className:"sl",style:"grid-template-columns:1fr 58px"},r("input",{id:"runT",type:"range",min:0,max:1,step:.005,value:0,"aria-label":"Time in the sequence",oninput:q=>{y.play=!1,se(),y.power<2&&pe(2),C(+q.target.value),Z()}}),r("output",{id:"runO"})),r("ol",{id:"steps"}),r("div",{className:"wrap"},Te("Close the run",()=>L()))),Ee={in:ke("Intake rollers",[[1,"In"],[0,"Stop"],[-1,"Out"]],q=>re("in",q)),sl:ke("Straightenator",[[1,"In"],[0,"Stop"],[-1,"Out"],["x","Unjam"]],q=>re("sl",q)),gr:ke("Gripper wheels",[[1,"In"],[0,"Stop"],[-1,"Out"]],q=>re("gr",q))},te=ke("Gripper holds",[[null,"Nothing"],["coral","Coral"],["algae","Algae"]],q=>{L(),y.shot=null,y.hold=q,te.set(q),q&&y.hand.gr<0&&re("gr",0),q&&y.power<2&&pe(2),ce(),Z()});function re(q,G){if(G&&y.run&&L(),q==="sl"?(y.hand.sl=G==="x"?1:G,y.hand.sr=G==="x"?-1:G):y.hand[q]=G,Ee[q].set(G),G&&y.power<2&&pe(2),q==="gr"&&G<0&&y.hold){let J=y.hold;y.shot={k:J,t:0,d:E(a),m:J==="coral"?v.coralIn(a):v.algaeIn(a,v.HELD+.8)},y.hold=null,te.set(null)}G&&Z()}function se(){Ve.textContent=y.play?"Pause":"Play"}function xe(){[...i("steps").children].forEach((q,G)=>{let J=G===y.step;q.classList.toggle("on",J),q.firstChild.setAttribute("aria-current",J?"step":"false")}),y.focus&&He()}function he(q){y.saved&&(d.set(y.saved),y.saved=null);for(let J of["in","sl","gr"])re(J,0);y.hold=y.shot=null,te.set(null),H=q;let G=y.run=R[q][1](T);(a.climber<60||q==="check")&&(a.climber=62);for(let[J,_]of Se)$e(_,J===q);y.step=-1,i("deck").hidden=!1,i("runT").max=N(G),i("steps").replaceChildren(...G.steps.map((J,_)=>r("li",{},Te(`${_+1}. ${J.title}`,()=>{y.play=!1,se(),C(J.t0+1e-4),Z()}),r("div",{className:"more"},r("p",{},J.text),r("p",{className:"sub"},J.by),r("p",{className:"sub"},`Based on: ${J.src}.`)))))}function Me(q){e.stopGlide(),i("hint")?.remove(),a.explode&&(a.explode=0),he(q),pe(2),C(0),y.play=!0,se(),Z()}function L(){if(y.run){y.play=!1,y.focus=!1,$e(Ke,!1),He(),y.run=null,H=null,y.led="off";for(let[,q]of Se)$e(q,0);for(let q of cn)f.roll[q]=0;i("deck").hidden=!0,n(),e.commit()}}i("run").append(r("h2",{},"Motion review"),r("div",{className:"set",style:"flex-wrap:wrap"},...Se.map(q=>q[1])),Ue.row,le,Q.row,r("details",{style:"margin-top:8px"},r("summary",{},"Run parts by hand"),Ee.in.row,Ee.sl.row,Ee.gr.row,te.row,r("p",{className:"sub"},"Pick a piece, drag the arm or elevator, then run the wheels out to eject it.")),r("details",{style:"margin-top:6px"},r("summary",{},"What is measured and what is not"),r("p",{},"Sequence and timing follow the supplied reconstruction. Video timing and contact still need independent verification. Belts, gears and shafts turn at the ratios of the placed parts."),r("p",{},"Wheels are shown rolling at the speed of the game piece. The real rollers spin faster and slip."),r("p",{},"Coral and algae follow a path fitted to the model, not a physics simulation. The algae's squeezed shape is a sketch. Soft wheels and star arms are drawn rigid, so they cut into a piece where the real ones bend."),r("p",{},"Lights: strip colors from the binder and videos, motor colors from CTRE's Talon FX page (green forward, red reverse, orange neutral, blinking orange disabled). Which way counts as forward, and the motor blink rates, are assumed. The signal light blinks when enabled, at the .4 s period seen in the video. The swerve motors are not lit."))),Q.set(0),Ue.set(T),te.set(null);for(let q in Ee)Ee[q].set(0);return{S:y,L:x,P:v,RUNS:R,takeOver(q){L(),y.shot=null,y.hold=q,te.set(q),pe(2),ce(),Z()},place:ce,seek:C,begin:he,start:Me,stop:L,setPower:pe,hand:re,fly:I,len:N,lights:ee,wake:Z,get active(){return!!y.run},FLOOR_ARM:p}}var fi=!!window.LX_SHARE,ve=e=>document.getElementById(e),Ft=ve("stage"),Fe=(e,t={},...r)=>{let i=Object.assign(document.createElement(e),t);for(let[a,n]of Object.entries(t))a.includes("-")&&i.setAttribute(a,n);return i.append(...r.filter(a=>a!=null)),i},ei=e=>{let t=Math.abs(e).toFixed(3).replace(/^0/,"");return(e<-5e-4?"-":"")+t},pa=e=>`${ei(e)} in (${(e*25.4).toFixed(2)} mm)`,fa={drawn:["Built from its drawing","#8fa3b5"],inferred:["No drawing, shape inferred","#d9691e"],vendor:["Vendor CAD","#3f7fbf"],standard:["Modelled to standard sizes","#5aa27a"],standin:["Simplified, or no source recorded","#a04fa8"]},ma={chassis:"Chassis",elevator_fixed:"Elevator, fixed frame",stage:"Elevator, moving stage",carriage:"Carriage",arm:"Arm and gripper",straightenator:"Straightenator",intake_mount:"Intake mount",intake:"Intake",climber:"Climber",climber_arm:"Climber arm",bumper:"Bumpers",cradle:"Coral cradle"},au=["#7f8c99","#4e79a7","#76b7b2","#59a14f","#e15759","#edc948","#b07aa1","#f28e2b","#9c755f","#d37295","#3b4148","#86bcb6"],Le,Rr,Mv=0,Ev=e=>{let t=atob(e),r=new Uint8Array(t.length);for(let i=0;i<t.length;i++)r[i]=t.charCodeAt(i);return r},ix=async e=>new Uint8Array(await new Response(new Blob([Ev(e)]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()),nu={};window.LX={meta:e=>nu.meta=e,chunk:(e,t)=>nu[e]=t};var ax=e=>new Promise((t,r)=>{let i=Fe("script",{src:e});i.onload=()=>{i.remove(),t()},i.onerror=()=>r(new Error(`Could not read ${e}`)),document.head.append(i)});async function bv(){async function e(a){const n=await fetch(a+".bin");if(!n.ok)throw Error("Missing "+a);return new Uint8Array(await new Response(n.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer())}const t=e("fast").catch(()=>null);Le=JSON.parse(new TextDecoder().decode(await e("meta")));const r=new Uint8Array(Le.size);Rr=r.buffer;const i=await t;if(i){const a=new Uint32Array(i.buffer);let n=0;for(const s of Le.shapes){const o=a[n++];o&&(s.coarse=new vt(a.subarray(n,n+o),1)),n+=o}}await Promise.all(Array.from({length:Le.chunks},async(a,n)=>{const s=await e("mesh"+n);if(s.length!==Math.min(Le.chunk,Le.size-n*Le.chunk))throw Error("Incomplete mesh "+n);r.set(s,n*Le.chunk),ve("loadP").value=++Mv/Le.chunks}))}var Jt=null,su=null,Xt=null,ou=0,lu=e=>e.dyn?e.dyn.E:new Float32Array(Rr,e.ep,e.e*3),Mt,rt,vr,lt,Ct,Ss,Pl,fn,mi,ur,mn=1e3,gn=[],Pt,ga,Cr,hu,Ll=new wr,Tt={tex:{value:null},clip:{value:new bt(0,0,0,0)},selA:{value:new Ze(-1,-1)},selB:{value:new Ze(-1,-1)},selItem:{value:-1},orthoV:{value:0},multi:{value:1},edgeA:{value:.6}},Tv=e=>`
precision highp float; precision highp int;
uniform sampler2D tex; uniform float orthoV, multi; in float iId; ${e==="edge"?"":"in float face; in vec4 nrm; in vec4 tint;"}
out vec3 vW; out vec3 vV; out vec3 vN; flat out vec3 vL; flat out vec4 vC; flat out float vId; flat out float vF;
vec4 tx(int c){int q=int(iId)*4+c; return texelFetch(tex,ivec2(q%${mn},q/${mn}),0);}
void main(){ vec4 a=tx(0),b=tx(1),c=tx(2); vC=tx(3); vL=vec3(0.); vec4 p=vec4(position,1.); vec3 w=vec3(dot(a,p),dot(b,p),dot(c,p)); vW=w; vec4 v=viewMatrix*vec4(w,1.); vV=v.xyz; vId=iId;
${e==="edge"?"vF=0.; vN=vec3(0.); if(orthoV>.5) v.z+=.02; else v.xyz*=.9993;":"vF=face; if(multi>.5&&tint.a<.5){ vC.rgb=tint.rgb; if(tint.a>.2){ float q=vC.a-1.; vL=vec3(mod(q,256.),mod(floor(q/256.),256.),floor(q/65536.))/255.; } } vec3 n=nrm.xyz; vN=(viewMatrix*vec4(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n),0.)).xyz;"}
gl_Position=projectionMatrix*v; }`,cu="flat in vec3 vL; ",Ms="precision highp float; precision highp int; uniform vec4 clip; in vec3 vW; in vec3 vV; in vec3 vN; flat in vec4 vC; flat in float vId; flat in float vF; out vec4 o; void cut(){ if(dot(clip.xyz,clip.xyz)>.5 && dot(vW,clip.xyz)>clip.w) discard; }",wv={solid:Ms+`${cu}uniform vec2 selA,selB; uniform float selItem,orthoV;
void main(){ cut(); vec3 c=vC.rgb; bool A=vId==selA.x&&vF==selA.y, B=vId==selB.x&&vF==selB.y;
if(!gl_FrontFacing && dot(clip.xyz,clip.xyz)>.5){ float h=step(.5,fract((gl_FragCoord.x+gl_FragCoord.y)/9.)); o=vec4(mix(c*.42,c*.78+.05,h),1.); return; }
if(A) c=vec3(1.,.52,.12); else if(B) c=vec3(.25,.60,1.); else if(vId==selItem) c=mix(c,vec3(1.,.66,.36),.55);
vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; vec3 e=orthoV>.5?vec3(0.,0.,1.):normalize(-vV);
// Keep the exported CAD face normals, edge index and instance transform texture.
float k=max(dot(n,normalize(vec3(-.48,.72,.50))),0.);
float rim=max(dot(n,normalize(vec3(.85,.49,.18))),0.);
float sky=max(dot(n,normalize(vec3(0.,.89,.45))),0.);
float fr=pow(1.-clamp(dot(n,e),0.,1.),4.);
float light=.39+.52*k+.235*rim+.205*sky;
float glint=.25*pow(rim,20.)+.172*pow(k,28.)+.086*fr+.071*pow(sky,10.)+.008;
o=vec4(c*light+vec3(.93,1.,1.08)*glint,1.); if(vL.r+vL.g+vL.b>.01) o.rgb=vL*(.86+.14*k)+vec3(.12)*(1.-fr); }`,ghost:Ms+"void main(){ cut(); vec3 n=normalize(vN); float r=1.-abs(n.z); o=vec4(.32,.38,.45,.035+.16*r*r); }",edge:Ms+"uniform float edgeA; void main(){ cut(); o=vec4(.02,.03,.05,edgeA); }",pick:Ms+"void main(){ cut(); o=vec4(vId+1.,vF,-vV.z,1.); }"},Es=(e,t={})=>new cr({glslVersion:Fn,uniforms:Tt,vertexShader:Tv(e).replace("precision highp float; precision highp int;",""),fragmentShader:wv[e].replace("precision highp float; precision highp int;",""),side:Sr,...t});function Av(){const e=document.createElement("canvas"),t=e.getContext("2d");let r,i,a,n,s,o,l,h=new Float32Array(0),u=new Uint32Array(0),d=0;const c=new We,f=new We,x=Tt.clip.value,v=new O;function g(I,E,b,w,R,S,T,H){const N=I.attributes.position.array,B=b.array,$=N.length/3;u.length<$&&(h=new Float32Array($*4),u=new Uint32Array($)),d++;const C=f.multiplyMatrices(c,E).elements,k=E.elements,ae=rt===lt?(lt.far-lt.near)*i*lt.zoom/(2*(lt.top-lt.bottom)):Math.min(r,i)*12,z=h;for(let ge=0;ge<B.length;ge+=3){for(let q=ge;q<ge+3;q++){const G=B[q];if(u[G]===d)continue;u[G]=d;const J=N[G*3],_=N[G*3+1],m=N[G*3+2],A=4*G,D=1/(C[3]*J+C[7]*_+C[11]*m+C[15]);z[A]=(1+D*(C[0]*J+C[4]*_+C[8]*m+C[12]))*r*.5,z[A+1]=(1-D*(C[1]*J+C[5]*_+C[9]*m+C[13]))*i*.5,z[A+2]=D*(C[2]*J+C[6]*_+C[10]*m+C[14]),z[A+3]=sr?x.x*(k[0]*J+k[4]*_+k[8]*m+k[12])+x.y*(k[1]*J+k[5]*_+k[9]*m+k[13])+x.z*(k[2]*J+k[6]*_+k[10]*m+k[14])-x.w:0}const Z=B[ge]*4,ee=B[ge+1]*4,ce=B[ge+2]*4,He=z[Z],Te=z[Z+1],$e=z[Z+2],ke=z[ee]-He,Q=z[ee+1]-Te,pe=z[ce]-He,Se=z[ce+1]-Te,Ue=ke*Se-Q*pe;if(Math.abs(Ue)<.05||$e>1||$e<-1)continue;const Ve=Math.max(0,Math.ceil(Math.min(He,z[ee],z[ce]))),Ae=Math.min(r-1,Math.max(He,z[ee],z[ce])),et=Math.max(0,Math.ceil(Math.min(Te,z[ee+1],z[ce+1]))),Ke=Math.min(i-1,Math.max(Te,z[ee+1],z[ce+1]));if(Ae<Ve||Ke<et)continue;const le=z[ee+2]-$e,Ee=z[ce+2]-$e,te=(Q*Ee-Se*le)*ae/Ue,re=(pe*le-ke*Ee)*ae/Ue,se=1/Math.sqrt(te*te+re*re+1),xe=Math.max(0,(.48*te+.72*re+.5)*se),he=Math.max(0,(-.85*te+.49*re+.18)*se),Me=H?188:117+115*xe+56*he+48*Math.max(0,(.45+.89*re)*se),L=H?1098079046:4278190080|Math.min(255,Me*T)<<16|Math.min(255,Me*S)<<8|Math.min(255,Me*R);for(let q=et;q<=Ke;q++)for(let G=Ve;G<=Ae;G++){const J=q*r+G,_=((G-He)*Se-(q-Te)*pe)/Ue,m=((q-Te)*ke-(G-He)*Q)/Ue;if(_<0||m<0||_+m>1||H&&s[J]>=0||sr&&z[Z+3]*(1-_-m)+z[ee+3]*_+z[ce+3]*m>0)continue;const A=$e+_*le+m*Ee;!H&&A>=n[J]||(H||(n[J]=A,s[J]=w),o[J]=L)}}}function p(I,E){if(!(!r||!Cr||!Pt)){E.updateMatrixWorld(),c.multiplyMatrices(E.projectionMatrix,E.matrixWorldInverse),n.fill(2),s.fill(-1),o.fill(0);for(const b of gn){const w=b.solid.geometry;for(const R of b.ids){if(!Pt[R])continue;const S=R*16+12,T=Tt.selItem.value===R;g(w,Cr[R],ve("quality").value==="fast"&&b.coarse||b.full,R,T?1:mi[S],T?.54:mi[S+1],T?.12:mi[S+2],Pt[R]===2)}}for(const[b,w]of[[Jt?.P.coral,[.96,.96,.94]],[Jt?.P.algae,[.08,.71,.62]]])b?.visible&&g(b.geometry,b.matrix,b.geometry.index,-2,...w,!1);if(Ea)for(let b=r;b<o.length;b++)s[b]!==-1&&(s[b]!==s[b-1]||s[b]!==s[b-r])&&(o[b]=o[b]&4278190080|o[b]>>2&4144959);t.putImageData(a,0,0)}}function y(I,E){if(!s)return null;const b=s[Math.floor(E)*r+Math.floor(I)];if(!(b>=0))return null;const w=gn.find(H=>H.ids.includes(b)),R=new Zt(w.pick.geometry,w.pick.material);R.matrixWorld.copy(Cr[b]);const S=new gl;S.setFromCamera(new Ze((I+.5)/r*2-1,1-(E+.5)/i*2),rt);const T=S.intersectObject(R,!1).find(H=>!sr||H.point.dot(x)<=x.w);return T?{i:b,face:R.geometry.attributes.face.array[T.face.a],p:T.point}:null}return{domElement:e,pick:y,render:p,getPixelRatio:()=>1,setSize(I,E){r=e.width=I,i=e.height=E,a=t.createImageData(r,i),o=new Uint32Array(a.data.buffer),n=new Float32Array(r*i),s=new Int32Array(r*i)}}}function Rv(){const e=document.createElement("canvas"),t=e.getContext("webgl2",{antialias:!0,alpha:!0,powerPreference:"high-performance"});t&&t.getExtension("EXT_color_buffer_float")?(Mt=new Z0({canvas:e,context:t,antialias:!0,alpha:!0}),Mt.setPixelRatio(Math.min(devicePixelRatio,2)),Mt.outputColorSpace=Vi):(Mt=Av(),ve("quality").replaceChildren(new Option("Motion detail \xB7 CPU","fast")),ve("quality").disabled=!0),Ft.prepend(Mt.domElement),ve("quality").onchange=Vt,new URLSearchParams(location.search).get("detail")==="motion"&&(ve("quality").value="fast"),ur=Le.items.length;let r=Math.ceil(ur*4/mn);mi=new Float32Array(mn*r*4),fn=new $h(mi,mn,r,or,pr),Tt.tex.value=fn,Ss=new Hh,Pl=new Hh;let i=su={solid:Es("solid"),ghost:Es("ghost",{transparent:!0,depthWrite:!1}),edge:Es("edge",{transparent:!0}),pick:Es("pick")};if(ga=Le.items.map(n=>new We().set(...n[4],0,0,0,1)),ou=Le.shapes.length,Xt=uv(Le,Rr,ga),Xt){let n=Xt.update,s=Xt.drive=pv(Le,Rr,ga);s&&(Xt.list.push(...s.belts),Xt.update=o=>{let l=n(o);return s.update(o,l),l}),Xt.update(at)}let a=Le.shapes.map(()=>[]);Le.items.forEach((n,s)=>a[n[0]].push(s)),Le.shapes.forEach((n,s)=>{let o=a[s].length,l=n.dyn;if(!o)return;let h={position:new vt(l?l.P:new Float32Array(Rr,n.p,n.v*3),3),nrm:new vt(l?l.N:new Int16Array(Rr,n.n,n.v*4),4,!0),face:new vt(l&&l.F?l.F:n.faces.length<65536?new Uint16Array(Rr,n.f,n.v):new Uint32Array(Rr,n.f,n.v),1)},u=new vt(l&&l.I?l.I:new Uint32Array(Rr,n.i,n.t*3),1);if(n.fc){let I=h.face.array,E=new Uint8Array(I.length*4),b=n.fc[0].map(w=>Mu(w).map(R=>Math.round(R*255)));for(let w=0;w<I.length;w++)E.set(b[n.fc[1][I[w]]],w*4);if(n.lit){let w=new Uint8Array(n.faces.length);for(let R of n.lit)w[R]=85;for(let R=0;R<I.length;R++)E[R*4+3]=w[I[R]]}h.tint=new vt(E,4,!0)}else h.tint=new ll(new Uint8Array(o*4).fill(255),4,!0);const d=!l&&globalThis.BeanFinish?.arcs(h.position.array,u.array,15e3);if(d){const{positions:I,indices:E,parents:b}=d;h.position=new vt(I,3),u=new vt(new Uint32Array(E),1);for(const w of["nrm","face","tint"]){const R=h[w];if(R.isInstancedBufferAttribute)continue;const S=R.array,T=R.itemSize,H=new S.constructor(I.length/3*T);H.set(S);for(let N=0;N<b.length;N+=3){const[B,$,C]=[b[N],b[N+1],b[N+2]];for(let k=0;k<T;k++)H[S.length+N/3*T+k]=w==="nrm"?S[B*T+k]*(1-C)+S[$*T+k]*C:S[(C<.5?B:$)*T+k]}h[w]=new vt(H,T,R.normalized)}}let c=I=>{let E=new _c;for(let b in h)E.setAttribute(b,h[b]);return E.setIndex(u),E.setAttribute("iId",I),E},f=new ll(new Float32Array(o),1),x=new ll(new Float32Array(o),1),v=c(f),g=c(x),p=new _c;if(p.setAttribute("position",new vt(lu(n),3)),p.setIndex(new vt(l&&l.EI?l.EI:new Uint32Array(Rr,n.ei,n.l*2),1)),l){let I=[h.position,h.nrm,p.attributes.position];for(let E of I)E.setUsage(Th);Xt.list.find(E=>E.s===n).dirty=()=>{for(let E of I)E.needsUpdate=!0}}p.setAttribute("iId",f);let y={ids:a[s],a:f,b:x,solid:new Zt(v,i.solid),ghost:new Zt(g,i.ghost),edge:new ic(p,i.edge),pick:new Zt(c(f),i.pick),full:u,coarse:n.coarse};for(let I of[y.solid,y.ghost,y.edge,y.pick])I.frustumCulled=!1,I.matrixAutoUpdate=!1;y.ghost.renderOrder=3,y.edge.renderOrder=2,Ss.add(y.solid,y.edge,y.ghost),Pl.add(y.pick),gn.push(y)}),Pt=new Uint8Array(ur).fill(1),Cr=ga.map(n=>n.clone()),hu=Le.items.map((n,s)=>{let o=Le.shapes[n[0]].bb;return new O((o[0]+o[3])/2,(o[1]+o[4])/2,(o[2]+o[5])/2).applyMatrix4(ga[s])}),vr=new _r(32,1,.1,1e3),lt=new pl(-1,1,1,-1,-500,1e3);for(let n of[vr,lt])n.up.set(0,0,1);rt=lt,Tt.orthoV.value=1,Ct=new J0(rt,Mt.domElement),Ct.zoomToCursor=!0,Ct.zoomSpeed=1.6,Ct.enableDamping=!1,Ct.minDistance=.2,Ct.addEventListener("change",Vt),new ResizeObserver(Nl).observe(Ft)}var nr=e=>{let t=new wr,r=new O;for(let i of e){let a=Le.shapes[Le.items[i][0]].bb;for(let n=0;n<8;n++)t.expandByPoint(r.set(a[n&1?3:0],a[n&2?4:1],a[n&4?5:2]).applyMatrix4(Cr[i]))}return t},kr=()=>[...Array(ur).keys()].filter(e=>Pt[e]===1);function _a(){for(let e of gn){let t=0,r=0;for(let i of e.ids)Pt[i]===1?e.a.array[t++]=i:Pt[i]===2&&(e.b.array[r++]=i);e.a.needsUpdate=e.b.needsUpdate=!0,e.pick.geometry.instanceCount=e.solid.geometry.instanceCount=e.edge.geometry.instanceCount=t,e.ghost.geometry.instanceCount=r,e.solid.visible=e.pick.visible=t>0,e.edge.visible=t>0&&Ea&&e.edge.geometry.index.count>0,e.ghost.visible=r>0}Gl(),xu(),Vt()}var Il=!1;function Vt(){Il||(Il=!0,requestAnimationFrame(Cv))}function Cv(){Il=!1;const e=ve("quality").value,t=Jt?.S,r=e==="fast"||e==="auto"&&(t?.run||t?.power||t?.play||t?.shot||Object.values(t?.hand||{}).some(Boolean));for(const a of gn){const n=r&&a.coarse||a.full;a.solid.geometry.setIndex(n),a.ghost.geometry.setIndex(n),a.edge.visible=!r&&Ea&&a.solid.visible&&a.edge.geometry.index.count>0}let i=rt.position.distanceTo(Ct.target);rt===vr&&(rt.near=Math.max(.02,i*.02,rt.position.distanceTo(Ll.getCenter(new O))-75),rt.far=Math.max(200,i*4+200),rt.updateProjectionMatrix()),Jt&&(Jt.L.U.ortho.value=Tt.orthoV.value,Jt.L.U.px.value=Mt.getPixelRatio()*(rt===vr?Ft.clientHeight/2/Math.tan(rt.fov*Math.PI/360):1/_n())),Tt.edgeA.value=ko.clamp(.97-_n()*2,.74,.96),Mt.render(Ss,rt),Eu()}var _n=()=>rt===vr?2*Math.tan(rt.fov*Math.PI/360)*rt.position.distanceTo(Ct.target)/Ft.clientHeight:(lt.top-lt.bottom)/lt.zoom/Ft.clientHeight;function Nl(){let e=Ft.clientWidth,t=Ft.clientHeight;if(!e||!t)return;Mt.setSize(e,t),vr.aspect=e/t,vr.updateProjectionMatrix();let r=lt.top||1;lt.left=-r*e/t,lt.right=r*e/t,lt.updateProjectionMatrix(),Vt()}var bs={Front:[1,0,0],Rear:[-1,0,0],Left:[0,1,0],Right:[0,-1,0],Top:[-1e-4,0,1],Bottom:[-1e-4,0,-1],Corner:[-.72,-.63,.53]};function xr(e,t){if(e.isEmpty())return;let r=e.getCenter(new O),i=t?new O(...t).normalize():rt.position.clone().sub(Ct.target).normalize(),a=Ft.clientWidth/Ft.clientHeight,n=Math.tan(vr.fov*Math.PI/360)/1.06,s=new O(0,0,1).cross(i).normalize(),o=i.clone().cross(s),l=new O,h=.3,u=.1;for(let d=0;d<8;d++){l.set(d&1?e.max.x:e.min.x,d&2?e.max.y:e.min.y,d&4?e.max.z:e.min.z).sub(r);let c=Math.max(Math.abs(l.dot(o)),Math.abs(l.dot(s))/a);h=Math.max(h,l.dot(i)+c/n),u=Math.max(u,c*1.06)}Ct.target.copy(r),rt.position.copy(r).addScaledVector(i,h),rt===lt&&(lt.zoom=1,lt.top=u,lt.bottom=-u,lt.right=u*a,lt.left=-lt.right,lt.updateProjectionMatrix()),Ct.update(),Vt()}function uu(e){let t=rt,r=e?lt:vr;if(t===r)return;let i=t.position.clone().sub(Ct.target),a=_n()*Ft.clientHeight/2;r.position.copy(t.position),e?(lt.zoom=1,lt.top=a,lt.bottom=-a,lt.right=a*Ft.clientWidth/Ft.clientHeight,lt.left=-lt.right,lt.updateProjectionMatrix()):r.position.copy(Ct.target).addScaledVector(i.normalize(),a/Math.tan(vr.fov*Math.PI/360)),rt=r,Ct.object=r,Tt.orthoV.value=e?1:0,ve("bOrtho").setAttribute("aria-pressed",e),Ct.update(),Vt()}var Ul=20.5,du=28.5,at={lift:0,stage:0,carriage:0,arm:10,intake:112,climber:62,explode:0},Dl=112,Ol=60,Fl=[["lift","Elevator",0,Ul+du,.1," in"],["arm","Arm",-82,90,1,"\xB0"],["intake","Intake",0,136,1,"\xB0"],["climber","Climber",43.5,180,.5,"\xB0"],["explode","Pull apart",0,1.5,.01,"\xD7"]],Pv=Object.fromEntries(Fl.map(e=>[e[0],[e[2],e[3]]])),pu=(e,t,r)=>Math.min(r,Math.max(t,e)),Lv={"As modelled":{},"Inside the frame":{arm:-82,intake:136,climber:62},"Climber out":{arm:-82,intake:112,climber:180},Climbed:{arm:-82,intake:112,climber:43.5},"Fully raised":{lift:Ul+du}};function vn(e,t,r){let i=new We().makeTranslation(...t);return i.multiply(e==="x"?new We().makeRotationX(r*Math.PI/180):new We().makeRotationY(r*Math.PI/180)),i.multiply(new We().makeTranslation(-t[0],-t[1],-t[2]))}var Iv=(e,t,r)=>new We().makeTranslation(e==="x"?0:t[0],e==="x"?t[0]:0,t[1]).multiply(e==="x"?new We().makeRotationX(r):new We().makeRotationY(r)).multiply(new We().makeTranslation(e==="x"?0:-t[0],e==="x"?-t[0]:0,-t[1]));function Ii(e){at.carriage=Math.min(at.lift,Ul),at.stage=at.lift-at.carriage;let t=Xt?Xt.update(at):new Map,[r,i]=Le.pivot,[a,n]=Le.piv.intake,[s,o]=Le.piv.climber,l=v=>new We().makeTranslation(0,0,v),h=at.lift,u={stage:l(at.stage),carriage:l(h),arm:l(h).multiply(vn("y",[r,0,i],at.arm)),intake:vn("y",[a,0,n],-at.intake),climber_arm:vn("x",[0,s,o],at.climber-60)},d=new O(0,0,14),c=new We,f=new O;for(let v=0;v<ur;v++){let g=Cr[v].copy(ga[v]),p=u[Le.items[v][2]],y=t.get(v);y&&y[0]==="m"?g.premultiply(y[1]):y&&(y[2]&&g.premultiply(Iv(...y)),y[3]&&g.premultiply(new We().makeTranslation(y[3][0],0,y[3][1]))),p&&g.premultiply(p),at.explode&&(f.copy(hu[v]),p&&f.applyMatrix4(p),f.sub(d).multiplyScalar(at.explode),g.premultiply(c.makeTranslation(f.x,f.y,f.z)));let I=g.elements,E=v*16;for(let b=0;b<3;b++)for(let w=0;w<4;w++)mi[E+b*4+w]=I[w*4+b]}if(fn.needsUpdate=!0,Jt?.place(),e){_t&&Sa(),Vt();return}Ll=nr([...Array(ur).keys()]),_t&&Sa(),sr&&Ma();let x=[];if(at.intake>=Dl&&at.climber<=Ol&&x.push("The intake folds past 112\xB0 only with the climber at 60\xB0 or more. Otherwise it hits the climber horn."),Xt){let v=Xt.climb(at.climber);x.push(`Climber rope: ${v.out<.05?"fully wound in":v.out.toFixed(1)+" in let out"}, pulling ${v.lever.toFixed(1)} in from the pivot.`)}ve("jointNote").textContent=x.join(" ");for(let v of Fl)ve("j_"+v[0]).value=at[v[0]],ve("o_"+v[0]).textContent=(+at[v[0]]).toFixed(v[4]<1?v[4]<.1?2:1:0)+v[5];Vt()}function Bl(e,t){Jt?.wake(),t=pu(t,...Pv[e]),e==="intake"&&at.climber<Ol&&(t=Math.min(t,Dl)),e==="climber"&&at.intake>Dl&&(t=Math.max(t,Ol)),at[e]=t,Ii()}var kl=0,va=null;function fu(e,t=900,r=!0){let i={...at},a=performance.now(),n=++kl;va=e,matchMedia("(prefers-reduced-motion: reduce)").matches&&(t=0);let s=()=>{if(n!==kl)return;let o=t?Math.min(1,(performance.now()-a)/t):1,l=o*o*(3-2*o);for(let h in e)at[h]=o<1?i[h]+(e[h]-i[h])*l:e[h];Ii(),o<1?requestAnimationFrame(s):(va=null,r&&xr(nr(kr())),xn())};s()}var Ts=()=>{kl++,va=null},xa=[],ws=[],Ni=null,Nv=()=>{let{stage:e,carriage:t,...r}=at;return{vis:Pt.join(""),pose:JSON.stringify(r),cut:sr?`${sr},${gi},${ve("cutPos").value}`:"",aud:JSON.stringify(wt)}},Uv=(e,t)=>["vis","pose","cut","aud"].every(r=>e[r]===t[r]);function xn(){if(ti||va||Jt?.active)return;let e=Nv();Ni&&!Uv(e,Ni)&&(xa.push(Ni),xa.length>200&&xa.shift(),ws.length=0),Ni=e,mu()}function mu(){ve("bUndo").disabled=!xa.length,ve("bRedo").disabled=!ws.length}function gu(e,t,r){if(ti)return;Jt?.active&&Jt.stop(),va&&(Object.assign(at,va),Ts(),Ii()),xn();let i=e.pop();if(!i){As(`Nothing to ${r.toLowerCase()}`);return}t.push(Ni);let a=Ni,n=[];if(Ni=i,i.vis!==a.vis){n.push("hiding or showing parts");for(let o=0;o<ur;o++)Pt[o]=+i.vis[o];En=null;let s=kr();s.length<ur&&(En=nr(s))}if(i.cut!==a.cut){n.push("the section cut");let[s,o,l]=i.cut.split(",");sr=s,s&&(gi=+o,ve("cutPos").value=l)}if(i.aud!==a.aud){n.push("a review note"),wt=JSON.parse(i.aud);try{localStorage.setItem(jl,i.aud)}catch{}Xl(),Ns(),ve("colour").value==="audit"&&Rs()}Ma(),_a(),_i(),i.pose!==a.pose&&(n.push("a move"),fu(JSON.parse(i.pose),250,!1)),mu(),As(`${r}: ${n.join(", ")}`)}var _u=()=>gu(xa,ws,"Undo"),vu=()=>gu(ws,xa,"Redo");function As(e){ve("hint")?.remove(),ve("msg").textContent=e,clearTimeout(As.t),As.t=setTimeout(()=>{!ti&&ve("msg").textContent===e&&(ve("msg").textContent="")},2e3)}function xu(){let e=Pt.reduce((r,i)=>r+(i!==1),0),t=[e&&`${e.toLocaleString()} of ${ur.toLocaleString()} pieces hidden${Pt.includes(2)?" or ghosted":""}`,sr&&"section cut on"].filter(Boolean).join(", ");ve("gone").hidden=!t,ve("goneT").textContent=t&&t[0].toUpperCase()+t.slice(1)}var Dv={stage:"lift",carriage:"lift",arm:"arm",intake:"intake",climber_arm:"climber"},Ov={lift:"Elevator",arm:"Arm",intake:"Intake",climber:"Climber"},yn=!0,ti=null,zl=(e,t,r)=>{let i=r.clone();if(e==="lift")i.z+=t;else{let[a,n]=e==="intake"?Le.piv.intake:e==="arm"?[Le.pivot[0],Le.pivot[1]+at.lift]:Le.piv.climber;i.applyMatrix4(e==="climber"?vn("x",[0,a,n],t):vn("y",[a,0,n],e==="intake"?-t:t))}return i};function yu(e,t){let r=ti,i=r.j==="lift"?.05:.2,a=i===.05?6:12,n=0;for(let l=0;l<8;l++){let h=ya(zl(r.j,n,r.p)),u=ya(zl(r.j,n+i,r.p)),d=(u[0]-h[0])/i,c=(u[1]-h[1])/i,f=pu(((e-h[0])*d+(t-h[1])*c)/(d*d+c*c+.04),-a,a);if(n+=f,Math.abs(f)<.001)break}if(Math.abs(n)<1e-4)return;let s=at[r.j];Bl(r.j,s+n),r.p=zl(r.j,at[r.j]-s,r.p);let o=r.j==="lift"?`${at.lift.toFixed(1)} in up`:`${at[r.j].toFixed(0)}\xB0`;ve("msg").textContent=`${Ov[r.j]}: ${o}`}var Su=(e,t)=>{if(!yn||ri)return null;let r=Cs(e,t),i=r&&Dv[Le.items[r.i][2]];return i?{j:i,p:r.p,x:e,y:t}:null},Mu=e=>{let t=new ot;return t.setStyle(e,Vi),[t.r,t.g,t.b]},Fv=e=>e.c,Bv=e=>e.we==null||/not usable/.test(e.st)?"#c9ced3":Math.abs(e.we)<=3?"#4f9d6b":Math.abs(e.we)<=10?"#e2b33c":"#cf3f34",kv=e=>({ok:"#4f9d6b",issue:"#cf3f34"})[(wt[e.n]||{}).v]||"#c9ced3",zv={mat:[],src:Object.values(fa).map(e=>[e[1],e[0]]),weight:[["#4f9d6b","Within 3%"],["#e2b33c","3 to 10% off"],["#cf3f34","Over 10% off"],["#c9ced3","No usable weight to compare"]],audit:[["#4f9d6b","Looks right"],["#cf3f34","Issue"],["#c9ced3","Not reviewed"]]},Vv=(e,t,r=ve("colour").value)=>r==="mat"?Fv(e):r==="src"?fa[e.src][1]:r==="weight"?Bv(e):r==="audit"?kv(e):au[Object.keys(ma).indexOf(t)];function Rs(){let e=ve("colour").value;Tt.multi.value=e==="mat"?1:0,Gl();for(let r=0;r<ur;r++){let i=Mu(Vv(Le.parts[Le.items[r][1]],Le.items[r][2],e));mi.set([...i,1],r*16+12)}fn.needsUpdate=!0,Jt?.lights();let t=e==="group"?Object.values(ma).map((r,i)=>[au[i],r]):zv[e];ve("legend").replaceChildren(...t.map(([r,i])=>Fe("span",{},Fe("i",{className:"dot",style:`background:${r}`}),i))),Vt()}var Vl,Sn=new Float32Array(4);function Cs(e,t){if(Mt.pick)return Mt.pick(e,t);Vl||(Vl=new mr(1,1,{type:pr,format:or,minFilter:It,magFilter:It}));let r=Ft.clientWidth,i=Ft.clientHeight;rt.setViewOffset(r,i,e,t,1,1),Mt.setRenderTarget(Vl);let a=Mt.getClearAlpha();if(Mt.setClearColor(0,0),Mt.clear(),Mt.render(Pl,rt),Mt.readRenderTargetPixels(Vl,0,0,1,1,Sn),Mt.setRenderTarget(null),Mt.setClearAlpha(a),rt.clearViewOffset(),!Sn[0])return null;let n=Math.round(Sn[0])-1,s=new Ze((e+.5)/r*2-1,1-(t+.5)/i*2),o=new gl;o.setFromCamera(s,rt);let l=rt.getWorldDirection(new O),h=rt.position.clone(),u=o.ray.origin.clone().sub(h).dot(l),d=o.ray.origin.clone().addScaledVector(o.ray.direction,(Sn[2]-u)/o.ray.direction.dot(l));return{i:n,face:Math.round(Sn[1]),p:d}}var ya=e=>{let t=e.clone().project(rt);return[(t.x+1)/2*Ft.clientWidth,(1-t.y)/2*Ft.clientHeight,t.z]};function Hv(e,t,r){let i=Le.shapes[Le.items[e.i][0]],a=lu(i),n=new O,s=_n()*40,o=9,l=null;for(let h=0;h<i.e;h++){if(n.set(a[h*3],a[h*3+1],a[h*3+2]).applyMatrix4(Cr[e.i]),n.distanceTo(e.p)>s)continue;let u=ya(n),d=Math.hypot(u[0]-t,u[1]-r);d<o&&(o=d,l=n.clone())}return l}function Gv(e,t,r){if(r&&Le.shapes[Le.items[r.i][0]].faces[r.face][0]!=="Plane"&&r.i===xt)return r;let i=new Ze((e+.5)/Ft.clientWidth*2-1,1-(t+.5)/Ft.clientHeight*2),a=new gl;a.setFromCamera(i,rt);let n=a.ray,s=rt.getWorldDirection(new O),o=d=>d.clone().sub(rt.position).dot(s),l=_n()*6,h=1e9,u=r;for(let d of new Set([r&&r.i,xt>=0&&Pt[xt]===1?xt:null])){if(d==null)continue;let c=Le.shapes[Le.items[d][0]].faces;for(let f=0;f<c.length;f++){let x=c[f];if(x[0]!=="Cylinder"||!x[5]||x[7]<175)continue;let v=ii({i:d,face:f}),g=v.d.dot(n.direction);if(Math.abs(g)<.5)continue;let p=v.o.clone().addScaledVector(v.d,-Math.sign(g)*v.len/2),y=p.clone().sub(n.origin).dot(v.d)/g,I=n.origin.clone().addScaledVector(n.direction,y),E=I.distanceTo(p);if(E>v.r+l||r&&o(I)>o(r.p)+.02)continue;let b=Math.abs(E-v.r)<l?Math.abs(E-v.r):v.r+l;b<h&&(h=b,u={i:d,face:f,p,hole:!0})}}return u}var xt=-1,_t=null,qt=null,ri=!1;function ii(e){let t=Le.shapes[Le.items[e.i][0]].faces[e.face],r=Cr[e.i],i=t[0],a=s=>new O(...s).applyMatrix4(r),n=s=>new O(...s).transformDirection(r);return i==="Plane"?{t:i,area:t[1],o:a(t[2]),d:n(t[3])}:i==="Cylinder"?{t:i,area:t[1],o:a(t[2]),d:n(t[3]),r:t[4],hole:t[5],len:t[6],ang:t[7]}:i==="Cone"?{t:i,area:t[1],o:a(t[2]),d:n(t[3]),cone:t[4]}:i==="Torus"?{t:i,area:t[1],R:t[4],r:t[5]}:i==="Sphere"?{t:i,area:t[1],r:t[3]}:{t:i,area:t[1],teeth:t[3]}}var Wv=e=>{let t=Math.round(e*64);if(!t||Math.abs(e-t/64)>6e-4)return"";let r=t,i=64;for(;r%2===0&&i>1;)r/=2,i/=2;let a=Math.floor(r/i),n=r%i;return`${a||""}${a&&n?" ":""}${n?n+"/"+i:""} in`};function jv(e){if(e.t==="Belt")return["HTD-5 belt, 18 mm wide",`${Xt.info.belt.toFixed(1)} in long, ${e.teeth} teeth, both ends clamped to the carriage`];if(e.t==="Rope")return["Winch rope","winds on the spool, runs round idler P614 and over guide P613-R2. How it ties off is inferred"];if(e.t==="Cylinder"){let t=e.ang>359,r=t||e.ang>175&&e.hole;return[r?`\xD8 ${ei(e.r*2)} in`:`R ${ei(e.r)} in`,[`${t?e.hole?"Hole":"Round outside":(e.hole?"Inside":"Outside")+` arc, ${e.ang.toFixed(0)}\xB0`}, ${ei(e.len)} in long`,`${((r?2:1)*e.r*25.4).toFixed(2)} mm`,Wv((r?2:1)*e.r)].filter(Boolean).join(" \xB7 ")]}return e.t==="Plane"?["Flat face",`${e.area.toFixed(3)} sq in`]:e.t==="Cone"?[`${e.cone.toFixed(1)}\xB0 cone`,"included angle, such as a countersink or chamfer"]:e.t==="Torus"?[`R ${ei(e.r)} in round`,`swept on a ${ei(e.R)} in radius`]:e.t==="Sphere"?[`R ${ei(e.r)} in sphere`,""]:["Freeform face",`${e.area.toFixed(3)} sq in`]}function Hl(e,t){let r=[],i=Math.min(1,Math.abs(e.d&&t.d?e.d.dot(t.d):0)),a=i>.999995,n=t.o&&e.o?t.o.clone().sub(e.o):null;if(e.t==="Plane"&&t.t==="Plane")r.push(a?["Between the faces",pa(Math.abs(n.dot(e.d)))]:["Angle",`${(Math.acos(i)*180/Math.PI).toFixed(2)}\xB0`]);else if(e.t==="Cylinder"&&t.t==="Cylinder")if(a)r.push(["Centre to centre",pa(n.addScaledVector(e.d,-n.dot(e.d)).length())]);else{let s=e.d.clone().cross(t.d);r.push(["Angle between axes",`${(Math.acos(i)*180/Math.PI).toFixed(2)}\xB0`],["Closest axis distance",pa(Math.abs(n.dot(s.normalize())))])}else if(e.t&&t.t&&[e.t,t.t].sort().join()==="Cylinder,Plane"){let s=e.t==="Plane"?e:t,o=e.t==="Plane"?t:e;Math.abs(s.d.dot(o.d))<.003?r.push(["Centre to face",pa(Math.abs(o.o.clone().sub(s.o).dot(s.d)))]):a&&r.push(["Axis is square to the face",""])}return r}function Sa(){_t=qt=null,Tt.selA.value.set(-1,-1),Tt.selB.value.set(-1,-1),Mn()}function Mn(){let e=ve("meas"),t=[Fe("h2",{},ri?"Measure":"Clicked face")];_t||t.push(Fe("p",{className:"sub",style:"margin:0"},ri?"Click two holes, faces or corners. A click in a hole takes its centre, and other points snap to true edges.":"Click any hole, edge radius or face to read its exact size."));for(let r of[_t,qt])if(r){let[i,a]=jv(ii(r));t.push(Fe("div",{className:"big"},i),Fe("div",{className:"sub"},`${Le.items[r.i][3]} \xB7 ${a}`))}if(_t&&qt){let r=qt.p.clone().sub(_t.p),i=Fe("dl",{style:"margin-top:8px"});for(let[a,n]of[...Hl(ii(_t),ii(qt)),["Point to point",pa(r.length())],["Along X, Y, Z",[r.x,r.y,r.z].map(ei).join(", ")+" in"]])i.append(Fe("dt",{},a),Fe("dd",{},n));t.push(i)}_t&&t.push(Fe("div",{className:"wrap"},Fe("button",{onclick:()=>{Sa(),Vt()}},"Clear"))),e.replaceChildren(...t),Eu()}var Ps=document.createElementNS("http://www.w3.org/2000/svg","svg");Ps.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none",Ps.innerHTML='<line stroke="#12304f" stroke-width="2"/><circle r="4" fill="#ff851f" stroke="#fff"/><circle r="4" fill="#409aff" stroke="#fff"/>',ve("tip").before(Ps);function Eu(){let[e,t,r]=Ps.children,i=(u,d)=>u.style.display=d?"":"none",a=ri&&_t,n=a&&qt;if(i(e,n),i(t,a),i(r,n),ve("tip").style.display=n?"block":"none",!a)return;let s=ya(_t.p);if(t.setAttribute("cx",s[0]),t.setAttribute("cy",s[1]),!n)return;let o=ya(qt.p);r.setAttribute("cx",o[0]),r.setAttribute("cy",o[1]),e.setAttribute("x1",s[0]),e.setAttribute("y1",s[1]),e.setAttribute("x2",o[0]),e.setAttribute("y2",o[1]);let l=ve("tip"),h=Hl(ii(_t),ii(qt))[0];l.textContent=h&&h[1]?`${h[0]}: ${h[1]}`:pa(_t.p.distanceTo(qt.p)),l.style.left=(s[0]+o[0])/2+"px",l.style.top=(s[1]+o[1])/2+"px"}var sr="",gi=1,Xv={X:[1,0,0],Y:[0,1,0],Z:[0,0,1]};function Ma(){let e=ve("cutPos");if(!sr)Tt.clip.value.set(0,0,0,0),ve("cutO").textContent="Off",e.disabled=!0;else{e.disabled=!1;let t="XYZ".indexOf(sr),r=En||Ll,i=r.min.getComponent(t),a=r.max.getComponent(t),n=i-.01+(a-i+.02)*e.value,s=Xv[sr];Tt.clip.value.set(s[0]*gi,s[1]*gi,s[2]*gi,n*gi),ve("cutO").textContent=n.toFixed(2)+" in"}[...ve("axes").children].forEach(t=>t.setAttribute("aria-pressed",t.dataset.a===sr)),xu(),Vt()}var En=null,Ea=!0,zr=null,bu={},Ls=e=>Le.items.flatMap((t,r)=>t[1]===e?[r]:[]);function Is(e){for(let r=0;r<ur;r++)Pt[r]=e(r);En=null;let t=kr();t.length<ur&&(En=nr(t)),Ma(),_a(),_i()}function ba(e,t,r){xt=e,Gl(),zr=e<0?null:Le.items[e][1],r||(Sa(),e>=0&&t!=null&&(_t=t,Tt.selA.value.set(_t.i,_t.face),Mn())),Ns(),Lu(),Vt()}var Gl=()=>Tt.selItem.value=xt>=0&&ve("colour").value==="mat"&&kr().some(e=>e!==xt)?xt:-1;function Tu(e){if(xt<0)return;let t=_t&&_t.i===xt&&ii(_t),r=rt.position.clone().sub(Ct.target).normalize(),i=Le.shapes[Le.items[xt][0]].bb,a=[0,1,2].map(o=>i[o+3]-i[o]),n=a.indexOf(Math.min(...a)),s=null;e&&t&&t.t==="Plane"?s=t.d.clone():(e||a[n]<.4*[...a].sort((o,l)=>o-l)[1])&&(s=new O().setComponent(n,1).transformDirection(Cr[xt]),s.dot(r)<0&&s.negate()),s&&(e?s.add(new O(-1e-4,0,0)):s.lerp(r,.22)),xr(nr([xt]),s?s.toArray():null)}var bn=(e=0)=>{if(xt<0)return;let t=zr;Is(r=>Le.items[r][1]===t&&(e||r===xt)?1:e),Tu(!1)};function wu(e,t){let r=Ls(e).filter(i=>!t||Le.items[i][2]===t);ba(r.find(i=>Pt[i]===1)??r[0])}function Au(e){let t=new Map;e.faces.forEach((i,a)=>{if(i[0]!=="Cylinder"||!i[5])return;let[n,s,o]=[i[2],i[3],i[4]],l=s.findIndex(v=>Math.abs(v)>.5),h=Math.sign(s[l]),u=s.map(v=>v*h),d=n[0]*u[0]+n[1]*u[1]+n[2]*u[2],c=n.map((v,g)=>(v-u[g]*d).toFixed(2)),f=[o.toFixed(3),...c,...u.map(v=>v.toFixed(2))].join().replace(/-0\.00\b/g,"0.00"),x=t.get(f)||{r:o,a:0,k:a};x.a+=i[7],t.set(f,x)});let r=new Map;for(let i of t.values())if(i.a>355){let a=(i.r*2).toFixed(3);(r.get(a)||r.set(a,[]).get(a)).push(i.k)}return[...r].sort((i,a)=>i[0]-a[0])}function Ns(){let e=ve("info");if(xt<0){e.replaceChildren(Fe("h3",{},"Nothing selected"),Fe("p",{className:"sub",style:"margin:4px 0 0"},fi?"Click a part in the model or the list.":"Click a part in the model or the list. Next to review isolates each custom part in turn and opens its drawing."));return}let t=Le.items[xt],r=Le.parts[zr],i=Le.shapes[t[0]],a=Ls(zr),n=wt[r.n]||{},s=Fe("dl",{style:"margin-top:8px"}),o=(c,f)=>f!==""&&f!=null&&s.append(Fe("dt",{},c),Fe("dd",{},f)),l=[i.bb[3]-i.bb[0],i.bb[4]-i.bb[1],i.bb[5]-i.bb[2]].sort((c,f)=>f-c);o("Source",Fe("span",{},Fe("i",{className:"dot",style:`display:inline-block;margin-right:5px;background:${fa[r.src][1]}`}),fa[r.src][0])),o("Material",r.mat),o("In",ma[t[2]]),o("On the robot",`${a.length} placed${r.listed!==""?`, ${r.listed} listed`:""}`),o("Size",l.map(ei).join(" \xD7 ")+" in"),o("Volume",i.vol.toFixed(3)+" cu in"),r.w&&o("Sheet weight",`${r.w} lb`+(r.we==null?"":/not usable/.test(r.st)?" (not a usable check)":`, model ${r.we>0?"+":""}${r.we}%`)),i.skipped&&o("Mesh","One faulty face could not be drawn"),i.solids!==1&&o("Solids",i.solids);let h=[Fe("h3",{},t[3]),Fe("div",{className:"sub"},r.title||(r.custom?"No title found":"Bought part")),s],u=Au(i);u.length&&h.push(Fe("div",{style:"margin-top:8px"},Fe("div",{className:"sub"},"Round holes in this piece. Holes in line with each other count once. Click to step through."),Fe("div",{className:"holes",style:"margin-top:3px"},...u.slice(0,24).map(([c,f])=>Fe("button",{onclick:()=>Wl(c,f)},`${f.length}\xD7 \xD8${c.replace(/^0/,"")}`))))),h.push(Fe("div",{className:"wrap"},Fe("button",{onclick:()=>bn()},"Isolate"),Fe("button",{onclick:()=>bn(2)},"Ghost the rest"),Fe("button",{onclick:Ru},"Hide"),Fe("button",{onclick:()=>xr(nr([xt]))},"Zoom to it"),Fe("button",{onclick:()=>Tu(!0),title:"Uses the clicked flat face if there is one"},"Look square at it")));let d=Fe("div",{className:"wrap"});r.page&&d.append(Fe("button",{onclick:()=>vi(r.page,`${r.n} drawing, page ${r.page}`)},"Open its drawing"));for(let[c,f]of r.used)f&&d.append(Fe("button",{onclick:()=>vi(f,`Assembly sheet ${c}, page ${f}`)},`Sheet ${c}`));if(d.children.length&&h.push(d),fi||h.push(Fe("h2",{style:"margin:14px 0 6px"},"My verdict"),Fe("div",{className:"set"},...[["ok","Looks right"],["issue","Issue"],["","Not reviewed"]].map(([c,f])=>Fe("button",{className:"v","data-v":c,"aria-pressed":(n.v||"")===c,onclick:()=>{Cu(r.n,{v:c}),Ns()}},f))),Fe("textarea",{placeholder:"What did you notice?",value:n.note||"","aria-label":"Note",oninput:c=>Cu(r.n,{note:c.target.value})})),r.notes.length||r.cl.length){h.push(Fe("h2",{style:"margin:12px 0 2px"},"Already known"));for(let[c,f]of r.notes)h.push(Fe("p",{className:"note"},f.length>330&&/^21 custom/.test(f)?"2056 published no drawing for this part. Its shape was worked out from assembly views and the parts it meets.":f.replace(/`/g,"")));r.cl.length&&h.push(Fe("p",{className:"note"},"Overlaps found by the clash check, at rest or in travel: "+r.cl.map(c=>`${c[0]} (${c[1].toFixed(3)} cu in${c[2]>1?`, ${c[2]} places`:""})`).join(", ")+". Screws in tapped holes and pressed inserts overlap on purpose."))}e.replaceChildren(...h),ve("right").scrollTop=0}function Wl(e,t){let r=bu[e]=((bu[e]??-1)+1)%t.length,i={i:xt,face:t[r]},a=ii(i);i.p=a.o.clone(),_t=i,qt=null,Tt.selA.value.set(i.i,i.face),Tt.selB.value.set(-1,-1);let n=Math.max(.5,a.r*6),s=rt.position.clone().sub(Ct.target).normalize(),o=a.d.clone().multiplyScalar(a.d.dot(s)<0?-1:1).lerp(s,.3);xr(new wr().setFromCenterAndSize(a.o,new O(n,n,n)),o.toArray()),Mn(),ve("msg").textContent=`\xD8${e.replace(/^0/,"")} hole ${r+1} of ${t.length}`,clearTimeout(Wl.t),Wl.t=setTimeout(()=>ve("msg").textContent="",2500)}function Ru(){xt<0||(Pt[xt]=0,ba(-1),_a(),_i())}var jl="lightning-2056-audit",wt={};try{wt=JSON.parse(localStorage.getItem(jl))||{}}catch{}function Cu(e,t){wt[e]={...wt[e],...t,t:new Date().toISOString().slice(0,10)},!wt[e].v&&!wt[e].note&&delete wt[e];try{localStorage.setItem(jl,JSON.stringify(wt))}catch{ve("msg").textContent="This browser is not letting the page save. Export your review before closing."}"v"in t&&(_i(),ve("colour").value==="audit"&&Rs()),Xl()}function Xl(){if(fi)return;let e=Le.parts.filter(i=>i.custom),t=e.filter(i=>(wt[i.n]||{}).v),r=Object.values(wt).filter(i=>i.v==="issue").length;ve("prog").textContent=`${t.length} of ${e.length} custom parts reviewed, ${r} marked as an issue`}function Pu(){let e=["# 2056 Lightning model review","",`Model built ${Le.built}. Exported ${new Date().toLocaleString()}.`];for(let[t,r]of[["issue","Issues"],["","Notes without a verdict"],["ok","Looks right"]]){let i=Le.parts.filter(a=>wt[a.n]&&(wt[a.n].v||"")===t);if(i.length){e.push("",`## ${r}`,"");for(let a of i)e.push(`- **${a.n}**${a.title?` ${a.title}`:""}${a.page?` (drawing page ${a.page})`:""}${wt[a.n].note?`: ${wt[a.n].note.replace(/\s*\n\s*/g," ")}`:""}`)}}return e.join(`
`)+`
`}var Ta=new Set,ql=[];function _i(){let e=ve("q").value.trim().toLowerCase(),t=ve("filter").value,r={},i=n=>(!e||(n.n+" "+n.title).toLowerCase().includes(e))&&{all:!0,custom:n.custom,bought:!n.custom,inferred:n.src==="inferred",weight:n.we!=null&&Math.abs(n.we)>3&&!/not usable/.test(n.st),todo:n.custom&&!(wt[n.n]||{}).v,issue:(wt[n.n]||{}).v==="issue"}[t];Le.items.forEach((n,s)=>{var o;i(Le.parts[n[1]])&&((r[o=n[2]]||(r[o]=new Map)).get(n[1])||r[n[2]].set(n[1],[]).get(n[1])).push(s)});let a=[];ql=[];for(let n of Object.keys(ma)){if(!r[n])continue;let s=Le.items.flatMap((u,d)=>u[2]===n?[d]:[]),o=s.some(u=>Pt[u]===1),l=(u,d)=>{for(let c of u)Pt[c]=d?0:1;_a(),_i()};a.push(Fe("div",{className:"grp"},Fe("button",{className:"name","aria-expanded":!Ta.has(n),onclick:()=>{Ta.has(n)?Ta.delete(n):Ta.add(n),_i()}},`${Ta.has(n)?"\u25B8":"\u25BE"} ${ma[n]}`),Fe("button",{className:"eye",title:"Show only this assembly",onclick:()=>{Is(u=>Le.items[u][2]===n?1:0),xr(nr(s))}},"Only"),Fe("button",{className:"eye",onclick:()=>l(s,o)},o?"Hide":"Show")));let h=[...r[n]].sort((u,d)=>Le.parts[u[0]].n.localeCompare(Le.parts[d[0]].n,"en",{numeric:!0}));for(let[u]of h)ql.includes(u)||ql.push(u);if(!Ta.has(n))for(let[u,d]of h){let c=Le.parts[u],f=(wt[c.n]||{}).v,x=d.some(g=>Pt[g]===1),v=Fe("div",{className:"row"+(x?"":" off")},Fe("i",{className:"dot",style:`background:${fa[c.src][1]}`,title:fa[c.src][0]}),Fe("button",{className:"pick",title:c.title||c.n,onclick:()=>wu(u,n),ondblclick:()=>{wu(u,n),xr(nr([xt]))}},Fe("b",{},c.n),Fe("span",{},(d.length>1?`\xD7${d.length} `:"")+c.title)),Fe("i",{className:"mk "+(f||"")},f==="ok"?"\u2713":f==="issue"?"!":""),Fe("button",{className:"eye",onclick:()=>l(d,x)},x?"Hide":"Show"));v.dataset.p=u,v.dataset.g=n,a.push(v)}}a.length||a.push(Fe("p",{className:"pad sub"},"No parts match.")),ve("tree").replaceChildren(...a),Lu()}function Lu(){let e;for(let t of ve("tree").querySelectorAll(".row")){let r=zr!=null&&+t.dataset.p===zr;t.classList.toggle("on",r),r&&(!e||t.dataset.g===Le.items[xt][2])&&(e=t)}if(e){let t=e.getBoundingClientRect(),r=ve("tree").getBoundingClientRect();(t.top<r.top+30||t.bottom>r.bottom)&&e.scrollIntoView({block:"center"})}}function Iu(){let e=[...new Set(Object.keys(ma).flatMap(a=>Le.items.flatMap(n=>n[2]===a&&Le.parts[n[1]].custom?[n[1]]:[])))],t=e.indexOf(zr),r=[...e.slice(t+1),...e.slice(0,t+1)].find(a=>!(wt[Le.parts[a].n]||{}).v&&a!==zr);if(r==null){ve("msg").textContent="Every custom part has a verdict.";return}ba(Ls(r)[0]),bn();let i=Le.parts[r];if(i.page)vi(i.page,`${i.n} drawing, page ${i.page}`);else if(i.used.some(a=>a[1])){let a=i.used.find(n=>n[1]);vi(a[1],`${i.n} has no drawing. Assembly sheet ${a[0]}, page ${a[1]}`)}else vi(0)}var Bt={x:0,y:0,k:1},Pr=ve("sheetI"),Yl=()=>Pr.style.transform=`translate(${Bt.x}px,${Bt.y}px) scale(${Bt.k})`,Zl=()=>{let e=ve("sheetBox");Pr.naturalWidth&&(Bt.k=Math.min(e.clientWidth/Pr.naturalWidth,e.clientHeight/Pr.naturalHeight),Bt.x=(e.clientWidth-Pr.naturalWidth*Bt.k)/2,Bt.y=(e.clientHeight-Pr.naturalHeight*Bt.k)/2,Yl())};function vi(e,t){let r=ve("sheet").classList.contains("on");ve("sheet").classList.toggle("on",!!e),r!==!!e&&(Nl(),kr().length<ur&&xr(nr(kr()))),e&&(ve("sheetT").textContent=t,ve("sheetErr").style.display="none",Pr.alt=t,Pr.src=`../render/drawings/p${String(e).padStart(3,"0")}.png`,Pr.complete&&Zl())}Pr.onload=Zl,Pr.onerror=()=>ve("sheetErr").style.display="grid",ve("sheetBox").onwheel=e=>{e.preventDefault();let t=ve("sheetBox").getBoundingClientRect(),r=e.clientX-t.left,i=e.clientY-t.top,a=Math.exp(-e.deltaY*.0015),n=ko.clamp(Bt.k*a,.1,8),s=n/Bt.k;Bt.x=r-(r-Bt.x)*s,Bt.y=i-(i-Bt.y)*s,Bt.k=n,Yl()},ve("sheetBox").onpointerdown=e=>{ve("sheetBox").setPointerCapture(e.pointerId);let t=[e.clientX-Bt.x,e.clientY-Bt.y];ve("sheetBox").onpointermove=r=>{Bt.x=r.clientX-t[0],Bt.y=r.clientY-t[1],Yl()},ve("sheetBox").onpointerup=ve("sheetBox").onpointercancel=()=>ve("sheetBox").onpointermove=null};function qv(e,t){let r=null,i=null,a=!1,n=!1,s=0,o=null,l=u=>{let d=e.getBoundingClientRect();return[u.clientX-d.left,u.clientY-d.top]},h=()=>{ti=null,r=null,o=null,e.style.cursor="",clearTimeout(h.t),h.t=setTimeout(()=>{ti||(ve("msg").textContent="")},1500)};Ft.addEventListener("pointerdown",u=>{if(u.target!==e||n)return;if(r!==null){let x=i;h(),u.pointerType==="touch"&&(n=!0,e.dispatchEvent(new PointerEvent("pointerdown",{pointerId:x.id,pointerType:"touch",clientX:x.cx,clientY:x.cy,button:0,buttons:1,bubbles:!0})),n=!1);return}if(u.button||u.ctrlKey||u.metaKey||u.shiftKey)return;let[d,c]=l(u),f=Su(d,c);if(f){u.stopPropagation(),Ts(),r=u.pointerId,i={id:r,x:d,y:c,cx:u.clientX,cy:u.clientY},a=!1,ti=f;try{e.setPointerCapture(r)}catch{}e.style.cursor="grabbing"}},!0),e.addEventListener("pointermove",u=>{let[d,c]=l(u);if(r!==null){if(u.pointerId!==r||(i.cx=u.clientX,i.cy=u.clientY,!a&&Math.hypot(d-i.x,c-i.y)<4))return;a||(a=!0,at.explode&&(at.explode=0,Ii()),ve("hint")?.remove()),o||requestAnimationFrame(()=>{ti&&o&&yu(...o),o=null}),o=[d,c];return}if(u.buttons||u.pointerType==="touch"||!yn)return;let f=++s;requestAnimationFrame(()=>{f===s&&r===null&&(e.style.cursor=Su(d,c)?"grab":"")})}),e.addEventListener("pointerup",u=>{if(u.pointerId!==r)return;ti&&a&&yu(...l(u));let d=a;h(),d||t(...l(u))}),e.addEventListener("pointercancel",u=>{u.pointerId===r&&h()})}function Yv(){ve("views").append(...Object.keys(bs).map(l=>Fe("button",{onclick:()=>xr(nr(kr()),bs[l])},l)),Fe("button",{title:"F",onclick:()=>xr(nr(kr()))},"Fit")),ve("axes").append(...[["","Off"],["X","Front/rear"],["Y","Side"],["Z","Height"]].map(([l,h])=>Fe("button",{"data-a":l,onclick:()=>{sr=l,Ma()}},h)),Fe("button",{onclick:()=>{gi=-gi,Ma()}},"Flip")),ve("cutPos").oninput=Ma,ve("joints").append(...Fl.map(([l,h,u,d,c])=>Fe("div",{className:"sl"},Fe("label",{htmlFor:"j_"+l},h),Fe("input",{id:"j_"+l,type:"range",min:u,max:d,step:c,value:at[l],oninput:f=>{Ts(),Bl(l,+f.target.value)}}),Fe("output",{id:"o_"+l})))),ve("poses").append(...Object.entries(Lv).map(([l,h])=>Fe("button",{onclick:()=>{Jt?.stop(),fu({lift:0,arm:0,intake:0,climber:60,explode:0,...h})}},l)));let e=l=>{ri=l,ve("bMeasure").setAttribute("aria-pressed",l),Sa(),Vt()},t=()=>{Ea=!Ea,ve("bEdges").setAttribute("aria-pressed",Ea),_a()},r=()=>{sr="",Is(()=>1)},i=()=>{yn=!yn,ve("bGrab").setAttribute("aria-pressed",yn),ve("hint")?.remove(),Mt.domElement.style.cursor=""};ve("bGrab").onclick=i,ve("bEdges").onclick=t,ve("bOrtho").onclick=()=>uu(rt===vr),ve("bMeasure").onclick=()=>e(!ri),ve("bAll").onclick=ve("goneB").onclick=r,ve("bUndo").onclick=_u,ve("bRedo").onclick=vu;for(let l of["click","pointerup","change","keyup"])addEventListener(l,h=>{l==="keyup"&&/TEXTAREA|INPUT/.test(h.target.tagName)&&h.target.type!=="range"||setTimeout(xn)});ve("colour").onchange=Rs,ve("q").oninput=ve("filter").onchange=_i,fi||(ve("next").onclick=Iu),ve("sheetX").onclick=()=>vi(0),ve("sheetFit").onclick=Zl,fi||(ve("exp").onclick=()=>{let l=Fe("a",{href:URL.createObjectURL(new Blob([Pu()],{type:"text/markdown"})),download:"lightning-review.md"});l.click(),setTimeout(()=>URL.revokeObjectURL(l.href),5e3)}),fi||(ve("copy").onclick=async()=>{try{await navigator.clipboard.writeText(Pu()),ve("copy").textContent="Copied"}catch{ve("copy").textContent="Copy was blocked"}setTimeout(()=>ve("copy").textContent="Copy",1800)}),fi||ve("known").append(...Le.notes.filter(l=>/Inferred|Corners|Left out|Conflicts/.test(l[0])).map(l=>Fe("p",{className:"note"},l[1].replace(/`/g,"")))),ve("built").textContent=`Model built ${Le.built}. ${Le.items.length} pieces, ${ou} distinct shapes. Units are inches.`;let a=null,n=Mt.domElement;n.addEventListener("pointerdown",l=>a=[l.clientX,l.clientY,l.button]),qv(n,(l,h)=>o(l,h));let s=l=>{let h=n.getBoundingClientRect();return[l.clientX-h.left,l.clientY-h.top]};n.addEventListener("pointerup",l=>{let h=a;a=null,!(!h||h[2]!==0||Math.hypot(l.clientX-h[0],l.clientY-h[1])>4)&&o(...s(l))});let o=(l,h)=>{let u=Gv(l,h,Cs(l,h));if(ri){if(!u)return;let d=!u.hole&&Hv(u,l,h);d&&(u.p=d),!_t||qt?(_t=u,qt=null):qt=u,Tt.selA.value.set(_t.i,_t.face),qt?Tt.selB.value.set(qt.i,qt.face):Tt.selB.value.set(-1,-1),Mn(),Vt()}else ba(u?u.i:-1,u)};n.addEventListener("dblclick",l=>{let h=Cs(...s(l));if(h){let u=h.p.clone().sub(Ct.target);Ct.target.copy(h.p),rt.position.add(u),Ct.update(),Vt()}}),addEventListener("keydown",l=>{let h=/INPUT|TEXTAREA|SELECT/.test(l.target.tagName)&&l.target.type!=="range",u=l.key.toLowerCase();if((l.ctrlKey||l.metaKey)&&!l.altKey&&!h&&(u==="z"||u==="y")){l.preventDefault(),u==="y"||l.shiftKey?vu():_u();return}if(l.ctrlKey||l.metaKey||l.altKey||/INPUT|TEXTAREA|SELECT/.test(l.target.tagName)&&l.target.type!=="range")return;let d=l.key.toLowerCase(),c=zr!=null&&Le.parts[zr],f={f:()=>xr(nr(kr())),i:()=>bn(),g:()=>bn(2),h:Ru,a:r,v:i,m:()=>e(!ri),e:t,o:()=>uu(rt===vr),n:()=>fi||Iu(),d:()=>ve("sheet").classList.contains("on")?vi(0):c&&c.page&&vi(c.page,`${c.n} drawing, page ${c.page}`),escape:()=>{ri&&_t?(Sa(),Vt()):ba(-1)}}[d];f&&(l.preventDefault(),f())})}(async()=>{try{await bv(),ve("loadT").textContent="Preparing the view",await new Promise(e=>setTimeout(e,30)),Rv(),Yv(),Xt?.drive&&ve("run")&&(Jt=Sv({M:Le,el:Fe,$:ve,pose:at,applyPose:Ii,curM:Cr,scene:Ss,solidMat:{fragmentShader:su.solid.fragmentShader.replace(cu,"const vec3 vL=vec3(0.); ")},U:Tt,mech:Xt,state:Pt,texData:mi,tex:fn,draw:Vt,sync:_a,tree:_i,commit:xn,stopGlide:Ts})),Ii(),Rs(),Xl(),Ns(),Mn(),Is(()=>1),Nl(),xr(nr(kr()),bs.Corner),xn(),ve("load").remove(),window.LV={buf:Rr,get run(){return Jt},DIR:bs,frame:xr,mech:Xt,applyPose:Ii,setJoint:Bl,bb:nr,M:Le,state:Pt,pose:at,pick:Cs,geo:ii,relate:Hl,select:ba,itemsOf:Ls,holes:Au,curM:Cr,get cam(){return rt},get sel(){return xt},scr:ya,R:Mt},window.dispatchEvent(new Event("lightning-ready"))}catch(e){console.error(e),ve("loadT").textContent="The model could not load. "+e.message,ve("loadP").remove()}})()})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
