import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

// Procedural 3D runner scene: original low-poly PPG jungle assets built from meshes.
export default function Runner3D({ lane = 1, objects = [], running = false, paused = false, onMove, onPause }) {
  const host = useRef(null);
  const live = useRef({ lane, objects, running, paused });
  useEffect(() => { live.current = { lane, objects, running, paused }; }, [lane, objects, running, paused]);

  useEffect(() => {
    const root = host.current;
    if (!root) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#68caff');
    scene.fog = new THREE.Fog('#68caff', 24, 105);
    const camera = new THREE.PerspectiveCamera(58, 1, .1, 160);
    camera.position.set(0, 5.3, 10.8);
    camera.lookAt(0, 2.1, -8);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    root.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xdaf4ff, 0x41613c, 2.1));
    const sun = new THREE.DirectionalLight(0xffedc2, 3.1);
    sun.position.set(-7, 13, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);
    const fill = new THREE.PointLight(0x7a58ff, 65, 35); fill.position.set(0,5,-12); scene.add(fill);

    const mat = (color, roughness=.78, metalness=0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
    const green = mat('#22b94f'), leaf = mat('#087b43'), wood = mat('#a95b22'), stone = mat('#b98b61'), tile = mat('#d4a878'), gold = new THREE.MeshStandardMaterial({color:'#ffbf16',metalness:.72,roughness:.22,emissive:'#9c5700',emissiveIntensity:.25});
    const water = new THREE.MeshStandardMaterial({color:'#22c9ef',roughness:.18,metalness:.15,transparent:true,opacity:.9});
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(150,180),mat('#188b52')); ground.rotation.x=-Math.PI/2; ground.position.set(0,-.18,-48); ground.receiveShadow=true; scene.add(ground);

    // Stone bridge and individually bevelled-looking paving slabs.
    const road = new THREE.Mesh(new THREE.BoxGeometry(8,.28,112),mat('#8c6247')); road.position.set(0,0,-43); road.receiveShadow=true; scene.add(road);
    const slabs=[];
    for(let z=10;z>-100;z-=2.8){const m=new THREE.Mesh(new THREE.BoxGeometry(7.85,.09,2.65),tile);m.position.set(0,.17,z);m.receiveShadow=true;m.castShadow=true;scene.add(m);slabs.push(m);}
    for(const x of [-2.62,2.62]){const rail=new THREE.Mesh(new THREE.BoxGeometry(.22,.7,112),wood);rail.position.set(x,.48,-43);rail.castShadow=true;scene.add(rail);for(let z=9;z>-98;z-=5){const post=new THREE.Mesh(new THREE.BoxGeometry(.38,1,.38),mat('#c47a32'));post.position.set(x,.58,z);post.castShadow=true;scene.add(post);}}

    // Tropical river, waterfalls and layered jungle foliage.
    for(const side of [-1,1]){
      const river=new THREE.Mesh(new THREE.PlaneGeometry(24,112),water);river.rotation.x=-Math.PI/2;river.position.set(side*15,-.08,-44);scene.add(river);
      const cliff=new THREE.Mesh(new THREE.BoxGeometry(5,5,90),mat('#56834c'));cliff.position.set(side*8,-1.7,-43);scene.add(cliff);
      const falls=new THREE.Mesh(new THREE.PlaneGeometry(3.2,8),new THREE.MeshBasicMaterial({color:'#b9f6ff',transparent:true,opacity:.85}));falls.position.set(side*8,2.1,-8);scene.add(falls);
      for(let i=0;i<17;i++){
        const z=7-i*6.1, x=side*(5.6+(i%3)*1.5);
        const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.16,.28,2.3,7),wood);trunk.position.set(x,1,z);trunk.castShadow=true;scene.add(trunk);
        for(let j=0;j<4;j++){const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.05-(j%2)*.18,1),j%2?green:leaf);crown.position.set(x+(Math.random()-.5)*1.2,2.1+(j%2)*.7,z+(Math.random()-.5)*1.1);crown.scale.set(1.1,.9,1);crown.castShadow=true;scene.add(crown);}
      }
    }
    // Distant stone temple and glowing star portal.
    const temple=new THREE.Group();
    const base=new THREE.Mesh(new THREE.BoxGeometry(7,3,1.2),stone);base.position.y=2;temple.add(base);
    const top=new THREE.Mesh(new THREE.BoxGeometry(8, .65,1.6),mat('#d0a878'));top.position.y=3.8;temple.add(top);
    for(const x of [-2.7,2.7]){const pillar=new THREE.Mesh(new THREE.BoxGeometry(.65,3.2,1.5),mat('#d9b88a'));pillar.position.set(x,2.3,0);temple.add(pillar);}
    temple.position.set(0,0,-40);scene.add(temple);
    const portal=new THREE.Mesh(new THREE.TorusGeometry(1.25,.12,12,48),new THREE.MeshStandardMaterial({color:'#c66bff',emissive:'#a52cff',emissiveIntensity:2}));portal.position.set(0,2.4,-39.15);scene.add(portal);
    const star=new THREE.Mesh(new THREE.OctahedronGeometry(.65,1),gold);star.position.set(0,2.4,-39);scene.add(star);

    // Original stylised turtle runner assembled from rounded 3D meshes.
    const turtle=new THREE.Group();
    const sphere=(g,m,p,s)=>{const o=new THREE.Mesh(g,m);o.position.set(...p);o.scale.set(...s);o.castShadow=true;turtle.add(o);return o;};
    sphere(new THREE.SphereGeometry(1,24,16),green,[0,1.35,0],[.72,.86,.52]);
    sphere(new THREE.SphereGeometry(1,24,16),mat('#27cf58'),[0,2.15,-.05],[.52,.53,.48]);
    sphere(new THREE.SphereGeometry(1,20,12),mat('#8b4b22'),[0,1.48,.4],[.68,.76,.25]);
    sphere(new THREE.SphereGeometry(1,16,12),mat('#d28a3c'),[0,1.48,.61],[.53,.61,.09]);
    for(let i=0;i<4;i++){const a=i%2?-.34:.34,b=i<2?1.05:1.75;sphere(new THREE.SphereGeometry(.18,12,10),mat('#b96a2b'),[a,b,.68],[.12,.13,.07]);}
    const band=sphere(new THREE.TorusGeometry(.52,.09,8,28),mat('#7524d5'),[0,2.42,-.02],[1,1,.8]);band.rotation.x=Math.PI/2;
    sphere(new THREE.SphereGeometry(.13,12,12),mat('#111827'),[-.2,2.2,.38],[.06,.08,.04]);
    sphere(new THREE.SphereGeometry(.13,12,12),mat('#111827'),[.2,2.2,.38],[.06,.08,.04]);
    for(const side of [-1,1])for(const z of [-.28,.36])sphere(new THREE.SphereGeometry(.25,12,10),green,[side*.52,.72,z],[.27,.42,.28]);
    turtle.position.set(0,.2,5.1);scene.add(turtle);

    const coinGroup=new THREE.Group();scene.add(coinGroup);
    for(let i=0;i<7;i++){const c=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.12,32),gold);c.rotation.x=Math.PI/2;c.position.set(0,1.15,-i*3.1-2);coinGroup.add(c);const ring=new THREE.Mesh(new THREE.TorusGeometry(.3,.045,8,24),mat('#fff08a',.3,.5));ring.position.copy(c.position);ring.position.z+=.08;coinGroup.add(ring);}

    const obstacleGroup=new THREE.Group();scene.add(obstacleGroup);
    for(let i=0;i<3;i++){const crate=new THREE.Mesh(new THREE.BoxGeometry(1.45,1.5,1.2),wood);crate.position.set(i===0?-2: i===1?2:0,.95,-13-i*8);crate.castShadow=true;obstacleGroup.add(crate);const face=new THREE.Mesh(new THREE.BoxGeometry(1.05,1.05,.08),mat('#d52e26'));face.position.set(crate.position.x,.95,crate.position.z+.64);obstacleGroup.add(face);}

    const dynamicGroup=new THREE.Group();scene.add(dynamicGroup);
    let objectSignature='';
    const syncDynamicObjects=(items)=>{
      const signature=items.map(o=>o.id).join(',');
      if(signature===objectSignature)return;
      objectSignature=signature;
      while(dynamicGroup.children.length){const child=dynamicGroup.children.pop();dynamicGroup.remove(child);child.traverse?.(n=>{n.geometry?.dispose?.();if(n.material)n.material.dispose?.();});}
      items.forEach(item=>{
        const x=(item.lane-1)*1.72,z=-30+(Math.max(0,Math.min(100,item.y))/100)*36;
        if(item.type==='coin'){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.12,28),gold);mesh.rotation.x=Math.PI/2;mesh.position.set(x,1.15,z);mesh.castShadow=true;dynamicGroup.add(mesh);}
        else {const crate=new THREE.Mesh(new THREE.BoxGeometry(1.35,1.5,1.15),wood);crate.position.set(x,.95,z);crate.castShadow=true;dynamicGroup.add(crate);const warning=new THREE.Mesh(new THREE.BoxGeometry(.95,.95,.05),mat('#d52e26'));warning.position.set(x,.95,z+.59);dynamicGroup.add(warning);}
      });
    };
    const resize=()=>{const w=Math.max(1,root.clientWidth),h=Math.max(1,root.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};resize();
    const observer=new ResizeObserver(resize);observer.observe(root);
    const clock=new THREE.Clock();let frame=0,raf=0;
    const animate=()=>{raf=requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05),state=live.current;frame+=dt;syncDynamicObjects(state.objects||[]);
      if(state.running&&!state.paused){slabs.forEach(s=>{s.position.z+=dt*11;if(s.position.z>12)s.position.z-=112;});coinGroup.children.forEach((c,i)=>{c.rotation.y+=dt*2.4;c.position.z+=dt*1.1;if(c.position.z>8)c.position.z=-24-(i%7)*2.8;});obstacleGroup.children.forEach((o,i)=>{if(i%2===0){o.position.z+=dt*8;if(o.position.z>9)o.position.z=-34-i*5;}});turtle.position.x+=( (state.lane-1)*1.72-turtle.position.x)*Math.min(1,dt*12);turtle.position.y=.2+Math.abs(Math.sin(frame*11))*.08;turtle.rotation.z=Math.sin(frame*11)*.035;}
      renderer.render(scene,camera);
    };animate();
    const touchStart=e=>{root.dataset.touchX=String(e.touches[0].clientX);};
    const touchEnd=e=>{const start=Number(root.dataset.touchX||0),delta=e.changedTouches[0].clientX-start;if(Math.abs(delta)>28)onMove?.(delta<0?-1:1);};
    root.addEventListener('touchstart',touchStart,{passive:true});root.addEventListener('touchend',touchEnd,{passive:true});
    return ()=>{cancelAnimationFrame(raf);observer.disconnect();root.removeEventListener('touchstart',touchStart);root.removeEventListener('touchend',touchEnd);renderer.dispose();root.removeChild(renderer.domElement);scene.traverse(o=>{o.geometry?.dispose?.();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose?.());}});};
  }, []);
  return <div ref={host} className="runner-3d" role="img" aria-label="3D jungle runner with stone bridge, waterfalls, turtle, coins and temple"><button className="runner-pause" onClick={onPause} aria-label="Pause game">Ⅱ</button></div>;
}
