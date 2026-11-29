import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function Runner3D({ lane=1, objects=[], running=false, paused=false, onMove, onPause }) {
  const host=useRef(null);
  const live=useRef({lane,objects,running,paused,onMove});
  useEffect(()=>{live.current={lane,objects,running,paused,onMove};},[lane,objects,running,paused,onMove]);

  useEffect(()=>{
    const root=host.current;if(!root)return;
    const scene=new THREE.Scene();
    scene.background=new THREE.Color('#68c9f5');
    scene.fog=new THREE.Fog('#68c9f5',42,115);
    const camera=new THREE.PerspectiveCamera(52,1,.1,180);
    camera.position.set(0,5.2,12.8);camera.lookAt(0,2.2,-10);
    const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;
    root.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xdff8ff,0x53633b,2.25));
    const sun=new THREE.DirectionalLight(0xffedc9,3.3);sun.position.set(-9,16,10);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-15;sun.shadow.camera.right=15;sun.shadow.camera.top=20;sun.shadow.camera.bottom=-15;scene.add(sun);
    const bounce=new THREE.PointLight(0x8c6aff,48,34);bounce.position.set(0,5,-18);scene.add(bounce);

    const mat=(color,roughness=.82,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
    const green=mat('#31c957'),darkGreen=mat('#087d43'),skinLight=mat('#69ef55'),purple=mat('#7623d5'),purpleLight=mat('#c25aff'),wood=mat('#9a501e'),woodLight=mat('#d18a3d'),stone=mat('#9b795b'),gold=new THREE.MeshStandardMaterial({color:'#ffc21b',roughness:.2,metalness:.72,emissive:'#a95c00',emissiveIntensity:.28});
    const makeTexture=(draw,w=256,h=256)=>{
      const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d');draw(ctx,w,h);
      const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;return tex;
    };
    const stoneTex=makeTexture((c,w,h)=>{
      c.fillStyle='#b58a66';c.fillRect(0,0,w,h);
      for(let y=0;y<h;y+=64){for(let x=0;x<w;x+=84){c.fillStyle=['#c49b75','#a98160','#d0a77e','#b9906d'][Math.floor(Math.random()*4)];c.fillRect(x+2,y+2,80,60);c.strokeStyle='#76543c';c.lineWidth=4;c.strokeRect(x+2,y+2,80,60);c.strokeStyle='#e2bd91';c.lineWidth=2;c.strokeRect(x+6,y+6,72,52);}}
      for(let i=0;i<800;i++){c.fillStyle=i%2?'#795a43':'#ead0a6';c.globalAlpha=.12;c.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1+Math.random()*2);}c.globalAlpha=1;
    });
    const roadMat=new THREE.MeshStandardMaterial({map:stoneTex,roughness:.96});
    const grassMat=mat('#249b4c'),waterMat=new THREE.MeshStandardMaterial({color:'#21bde9',roughness:.16,metalness:.16,transparent:true,opacity:.92});
    const floor=new THREE.Mesh(new THREE.PlaneGeometry(180,190),grassMat);floor.rotation.x=-Math.PI/2;floor.position.set(0,-.55,-48);floor.receiveShadow=true;scene.add(floor);
    const riverGroup=new THREE.Group();scene.add(riverGroup);
    const foliage=[],waterfalls=[],riverSurfaces=[];
    for(const side of [-1,1]){
      const river=new THREE.Mesh(new THREE.PlaneGeometry(23,125),waterMat);river.rotation.x=-Math.PI/2;river.position.set(side*15,-.2,-45);riverGroup.add(river);riverSurfaces.push(river);
      const bank=new THREE.Mesh(new THREE.BoxGeometry(5,5,110),mat('#557d39'));bank.position.set(side*7.6,-1.8,-43);bank.receiveShadow=true;scene.add(bank);
      const waterfall=new THREE.Mesh(new THREE.PlaneGeometry(4.8,10),new THREE.MeshBasicMaterial({color:'#d8fbff',transparent:true,opacity:.8,side:THREE.DoubleSide}));waterfall.position.set(side*7.7,2,-7);scene.add(waterfall);waterfalls.push(waterfall);
      for(let i=0;i<15;i++){
        const z=8-i*6.6,x=side*(5.7+(i%3)*1.2);
        const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.16,.32,2.8,8),wood);trunk.position.set(x,1.1,z);trunk.castShadow=true;scene.add(trunk);
        const crown=new THREE.Group();crown.position.set(x,2.65,z);scene.add(crown);foliage.push({group:crown,phase:i*.7+side});
        for(let j=0;j<7;j++){const leafMesh=new THREE.Mesh(new THREE.SphereGeometry(.9,12,9),j%2?green:darkGreen);const a=j*Math.PI*2/7;leafMesh.position.set(Math.cos(a)*.62,Math.sin(a)*.18,Math.sin(a)*.62);leafMesh.scale.set(.95,.48,.58);leafMesh.rotation.y=-a;leafMesh.castShadow=true;crown.add(leafMesh);}
        const topLeaf=new THREE.Mesh(new THREE.SphereGeometry(.85,12,10),green);topLeaf.position.y=.4;topLeaf.scale.set(1,.7,1);crown.add(topLeaf);
      }
      for(let i=0;i<10;i++){const bush=new THREE.Mesh(new THREE.IcosahedronGeometry(.8,1),i%2?green:darkGreen);bush.position.set(side*(4.6+(i%2)*.7),.4,-i*8-2);bush.scale.set(1.5,.8,1.1);bush.castShadow=true;scene.add(bush);}
    }

    // Wide stone bridge with individual textured slabs and raised parapets.
    const bridge=new THREE.Mesh(new THREE.BoxGeometry(8.7,.32,118),mat('#76523b'));bridge.position.set(0,-.05,-43);bridge.receiveShadow=true;scene.add(bridge);
    const slabs=[];
    for(let z=14;z>-105;z-=2.65){const slab=new THREE.Mesh(new THREE.BoxGeometry(8.45,.12,2.5),roadMat);slab.position.set(0,.18,z);slab.receiveShadow=true;slab.castShadow=true;scene.add(slab);slabs.push(slab);}
    for(const side of [-1,1]){
      const rail=new THREE.Mesh(new THREE.BoxGeometry(.32,.66,116),woodLight);rail.position.set(side*4.18,.48,-43);rail.castShadow=true;scene.add(rail);
      for(let z=13;z>-104;z-=4.6){const post=new THREE.Mesh(new THREE.BoxGeometry(.5,.95,.5),woodLight);post.position.set(side*4.18,.57,z);post.castShadow=true;scene.add(post);const cap=new THREE.Mesh(new THREE.BoxGeometry(.62,.13,.62),mat('#e0a456'));cap.position.set(side*4.18,1.08,z);scene.add(cap);}
    }

    // Ancient temple silhouette and glowing portal at the far end of the bridge.
    const temple=new THREE.Group();scene.add(temple);temple.position.set(0,0,-47);
    const blockMat=mat('#8f927e');
    const base=new THREE.Mesh(new THREE.BoxGeometry(8.6,3.5,1.5),blockMat);base.position.y=2;temple.add(base);
    const lintel=new THREE.Mesh(new THREE.BoxGeometry(9.6,.75,2),mat('#c1a17b'));lintel.position.y=4;temple.add(lintel);
    for(const x of [-3.2,3.2]){const p=new THREE.Mesh(new THREE.BoxGeometry(.9,3.6,1.8),mat('#c2a47e'));p.position.set(x,2.2,0);temple.add(p);}
    const arch=new THREE.Mesh(new THREE.TorusGeometry(1.55,.22,14,48,Math.PI),new THREE.MeshStandardMaterial({color:'#d8b4ff',emissive:'#a42cff',emissiveIntensity:1.8}));arch.position.set(0,2.1,.95);temple.add(arch);
    const portal=new THREE.Mesh(new THREE.CircleGeometry(1.5,48),new THREE.MeshBasicMaterial({color:'#9e36ff',transparent:true,opacity:.72}));portal.position.set(0,2.1,.88);temple.add(portal);
    const star=new THREE.Mesh(new THREE.OctahedronGeometry(.62,1),gold);star.position.set(0,2.2,1.08);temple.add(star);

    // Detailed stylised turtle runner with shell plates, purple ninja band and articulated limbs.
    const turtle=new THREE.Group();scene.add(turtle);turtle.position.set(0,.2,5.4);
    const part=(parent,geo,material,pos,scale,rot)=>{const m=new THREE.Mesh(geo,material);m.position.set(...pos);m.scale.set(...scale);if(rot)m.rotation.set(...rot);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
    const body=part(turtle,new THREE.SphereGeometry(1,28,20),green,[0,1.28,0],[.72,.86,.53]);
    const head=new THREE.Group();head.position.set(0,2.18,-.04);turtle.add(head);
    part(head,new THREE.SphereGeometry(1,24,18),skinLight,[0,0,0],[.55,.52,.48]);
    // Expressive eyes with layered irises, pupils and catchlights.
    const eyeWhite=mat('#fff8e9',.3), irisMat=mat('#6b3a16',.28), pupilMat=mat('#10131a',.18), shineMat=new THREE.MeshBasicMaterial({color:'#ffffff'});
    for(const side of [-1,1]){
      part(head,new THREE.SphereGeometry(.145,18,14),eyeWhite,[side*.235,.105,.405],[.9,1,.48]);
      part(head,new THREE.SphereGeometry(.083,16,12),irisMat,[side*.235,.095,.472],[.9,1,.42]);
      part(head,new THREE.SphereGeometry(.047,14,10),pupilMat,[side*.235,.09,.505],[.9,1,.35]);
      part(head,new THREE.SphereGeometry(.022,10,8),shineMat,[side*.255,.125,.522],[1,1,.45]);
      part(head,new THREE.SphereGeometry(.035,12,8),mat('#438c38'),[side*.13,-.105,.443],[.8,.55,.5]);
    }
    // Purple mask and tied band tails.
    part(head,new THREE.SphereGeometry(1,20,12),purple,[0,.08,.34],[.58,.2,.19]);
    for(const x of [-.22,.22])part(head,new THREE.SphereGeometry(.12,12,10),mat('#11131c'),[x,-.03,.44],[.07,.09,.04]);
    const tail1=part(head,new THREE.BoxGeometry(.85,.1,.08),purple,[-.68,.1,-.08],[1,1,1],[0,0,.3]);
    const tail2=part(head,new THREE.BoxGeometry(.7,.09,.07),purple,[-.78,-.04,-.12],[1,1,1],[0,0,-.25]);
    // domed brown shell and segmented rim.
    part(turtle,new THREE.SphereGeometry(1,32,20),mat('#633015'),[0,1.43,.42],[.72,.79,.31]);
    part(turtle,new THREE.SphereGeometry(1,32,20),mat('#b66b2b'),[0,1.45,.55],[.63,.68,.2]);
    const shellLine=mat('#603016');
    for(let row=-1;row<=1;row++)for(let col=-1;col<=1;col++){if(row===0&&col===0)continue;const x=col*.29,y=1.45+row*.29;const plate=part(turtle,new THREE.SphereGeometry(1,16,12),mat('#c6813b'),[x,y,.69],[.145,.17,.055]);}
    part(turtle,new THREE.TorusGeometry(.67,.07,8,32),mat('#6c351a'),[0,1.45,.55],[1,1,.45],[Math.PI/2,0,0]);
    // Rounded cheek and a curved, friendly mouth give the runner a readable face.
    const smileCurve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.19,-.205,.423),new THREE.Vector3(0,-.29,.49),new THREE.Vector3(.19,-.205,.423));
    const smile=new THREE.Mesh(new THREE.TubeGeometry(smileCurve,18,.018,8,false),mat('#315b25'));
    head.add(smile);
    const limbs=[];
    for(const side of [-1,1])for(const front of [-1,1]){const limb=new THREE.Group();limb.position.set(side*.53,.82,front?-.32:.36);turtle.add(limb);part(limb,new THREE.SphereGeometry(.27,16,12),green,[side*.05,-.1,0],[.85,1.15,.9]);part(limb,new THREE.SphereGeometry(.2,16,12),skinLight,[side*.05,-.35,.02],[1.1,.55,1]);limbs.push({limb,phase:(side*front>0?0:Math.PI)});}
    const footBandMat=purple;
    limbs.forEach(({limb})=>part(limb,new THREE.TorusGeometry(.2,.055,8,18),footBandMat,[0,-.12,0],[1,1,.9],[Math.PI/2,0,0]));

    // Three-dimensional crown coins, with embossed crown silhouette.
    const makeCoin=()=>{const group=new THREE.Group();const disk=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.12,32),gold);disk.rotation.x=Math.PI/2;group.add(disk);const rim=new THREE.Mesh(new THREE.TorusGeometry(.32,.045,8,32),mat('#fff078',.2,.65));rim.position.z=.08;group.add(rim);const crown=new THREE.Group();const bar=new THREE.Mesh(new THREE.BoxGeometry(.34,.07,.035),mat('#fff08a',.2,.6));bar.position.y=-.08;crown.add(bar);for(const x of [-.14,0,.14]){const peak=new THREE.Mesh(new THREE.ConeGeometry(.07,.18,5),mat('#fff08a',.2,.6));peak.position.set(x,.03,0);crown.add(peak);}crown.position.z=.085;group.add(crown);return group;};
    const dynamic=new THREE.Group();scene.add(dynamic);let dynamicSignature='';
    const syncObjects=items=>{
      const signature=items.map(o=>o.id).join('|');if(signature===dynamicSignature){const byId=new Map(items.map(o=>[o.id,o]));dynamic.children.forEach(g=>{const item=byId.get(g.userData.id);if(item){g.userData.y=item.y;g.userData.lane=item.lane;}});return;}dynamicSignature=signature;
      while(dynamic.children.length){const child=dynamic.children[0];dynamic.remove(child);child.traverse(n=>{n.geometry?.dispose?.();if(n.material && ![wood,woodLight,gold].includes(n.material))n.material.dispose?.();});}
      items.forEach(item=>{
        const group=new THREE.Group();group.userData={id:item.id,lane:item.lane,type:item.type,y:item.y};
        if(item.type==='coin'){group.add(makeCoin());}
        else{
          const crate=new THREE.Group();group.add(crate);
          part(crate,new THREE.BoxGeometry(1.35,1.45,1.05),wood,[0,0,0],[1,1,1]);
          part(crate,new THREE.BoxGeometry(1.12,1.1,.08),mat('#c92c25'),[0,0,.56],[1,1,1]);
          for(const x of [-.58,.58])part(crate,new THREE.BoxGeometry(.14,1.55,.16),woodLight,[x,0,.59],[1,1,1]);
          for(const y of [-.68,.68])part(crate,new THREE.BoxGeometry(1.42,.14,.16),woodLight,[0,y,.59],[1,1,1]);
          const mark=part(crate,new THREE.BoxGeometry(.12,.55,.08),mat('#fff4d9'),[0,.08,.66],[1,1,1]);const dot=part(crate,new THREE.SphereGeometry(.075,10,8),mat('#fff4d9'),[0,-.35,.67],[1,1,.5]);
        }
        dynamic.add(group);
      });
    };
    const resize=()=>{const w=Math.max(1,root.clientWidth),h=Math.max(1,root.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};resize();
    const observer=new ResizeObserver(resize);observer.observe(root);
    const clock=new THREE.Clock();let raf=0,elapsed=0;
    const animate=()=>{
      raf=requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05),state=live.current;elapsed+=dt;syncObjects(state.objects||[]);
      if(state.running&&!state.paused){
        slabs.forEach(s=>{s.position.z+=dt*10.5;if(s.position.z>15)s.position.z-=119;});
        const targetX=(state.lane-1)*1.75;
        turtle.position.x+=(targetX-turtle.position.x)*Math.min(1,dt*10);
        // Camera gently tracks lane changes without losing the forward view.
        camera.position.x+=(turtle.position.x*.16-camera.position.x)*Math.min(1,dt*2.8);
        camera.lookAt(turtle.position.x*.12,2.1,-10);
        turtle.position.y=.2+Math.abs(Math.sin(elapsed*11))*.1;
        turtle.rotation.z=Math.sin(elapsed*5)*.025;
        head.rotation.x=Math.sin(elapsed*5.5)*.035;
        head.rotation.y=Math.sin(elapsed*3.2)*.035;
        limbs.forEach(({limb,phase})=>{limb.rotation.x=Math.sin(elapsed*12+phase)*.48;});
        tail1.rotation.z=.3+Math.sin(elapsed*12)*.12;tail2.rotation.z=-.25+Math.sin(elapsed*12+1)*.12;
      }
      foliage.forEach(({group,phase})=>{group.rotation.z=Math.sin(elapsed*1.25+phase)*.045;group.rotation.x=Math.cos(elapsed*.9+phase)*.025;});
      waterfalls.forEach((mesh,i)=>{mesh.material.opacity=.68+Math.sin(elapsed*5+i)*.12;mesh.position.y=2+Math.sin(elapsed*3+i)*.08;});
      riverSurfaces.forEach((mesh,i)=>{mesh.scale.x=1+Math.sin(elapsed*1.4+i)*.012;});
      portal.material.opacity=.58+Math.sin(elapsed*2.2)*.13;star.rotation.y=elapsed*1.15;star.rotation.z=Math.sin(elapsed*1.8)*.16;
      dynamic.children.forEach(g=>{const x=(g.userData.lane-1)*1.75;g.position.set(x,1.05+(g.userData.type==='coin'?Math.sin(elapsed*4+Number(g.userData.id)%7)*.12:0),-34+(Math.max(0,Math.min(100,g.userData.y))/100)*42);if(g.userData.type==='coin'){g.rotation.y=elapsed*2.5;g.rotation.z=Math.sin(elapsed*2)*.08;}else{g.rotation.z=Math.sin(elapsed*3+Number(g.userData.id)%5)*.025;}});
      renderer.render(scene,camera);
    };animate();
    const startTouch=e=>{root.dataset.touchX=String(e.touches[0].clientX);};
    const endTouch=e=>{const x=Number(root.dataset.touchX||0),d=e.changedTouches[0].clientX-x;if(Math.abs(d)>25)live.current.onMove?.(d<0?-1:1);};
    root.addEventListener('touchstart',startTouch,{passive:true});root.addEventListener('touchend',endTouch,{passive:true});
    return ()=>{cancelAnimationFrame(raf);observer.disconnect();root.removeEventListener('touchstart',startTouch);root.removeEventListener('touchend',endTouch);renderer.dispose();if(root.contains(renderer.domElement))root.removeChild(renderer.domElement);scene.traverse(o=>{o.geometry?.dispose?.();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose?.());});};
  },[]);
  return <div ref={host} className="runner-3d" aria-label="3D tropical jungle runner game"><button className="runner-pause" onClick={onPause} aria-label="Pause game">Ⅱ</button></div>;
}
