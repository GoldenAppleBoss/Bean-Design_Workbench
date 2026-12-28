// Lowline product meshes. Dimensions in inches. Three.js is supplied by the viewer.
// Regenerate from the private manufacturer caches using src/lowline/vendor.py.
(function (scope) {
  'use strict';
  const catalog = /*{{vendor}}*/{};
  const buffers = new WeakMap();
  const unpack = value => {
    const raw = atob(value);
    const data = new Uint16Array(raw.length / 2);
    for (let i=0; i<data.length; ++i) data[i] = raw.charCodeAt(i*2) | raw.charCodeAt(i*2+1)<<8;
    return data;
  };
  function meshGeometry(T, piece) {
    let geometry = buffers.get(piece);
    if (geometry) return geometry;
    const source = unpack(piece.v);
    const vertices = new Float32Array(source.length);
    for (let i=0; i<vertices.length; ++i) {
      const a = i % 3;
      vertices[i] = piece.lo[a] + (piece.hi[a]-piece.lo[a]) * (source[i]/65535);
    }
    geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.BufferAttribute(vertices,3));
    geometry.setIndex(new T.BufferAttribute(unpack(piece.i),1));
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    buffers.set(piece, geometry);
    return geometry;
  }
  function make(T, key, inches) {
    const item = catalog[key];
    if (!item || !item.parts) throw new Error('Unknown Lowline product '+key);
    const group = new T.Group();
    group.name = item.sku+' · '+item.name;
    group.userData = {vendorKey:key,sku:item.sku};
    let steer;
    if (key==='swerve'||key.startsWith('mk5')) {
      steer = new T.Group();
      steer.name = 'steer';
      group.add(steer);
    }
    for(const piece of item.parts) {
      const wheel = piece.name==='wheel', fork = piece.name==='fork';
      const color = wheel ? 0x24292e : fork ? 0xadbbc3 : ['steering','drive'].includes(piece.name)?0x303842:item.color;
      const elastomer = wheel || key.startsWith('flex');
      const surface = new T.MeshStandardMaterial({
        color, metalness:elastomer ? 0.02 : 0.36, roughness:elastomer ? 0.85 : 0.49
      });
      const obj = new T.Mesh(meshGeometry(T,piece),surface);
      obj.name = piece.name;
      obj.castShadow = obj.receiveShadow = true;
      obj.userData = {vendorKey:key,sku:item.sku,member:piece.name};
      if (wheel) {
        const spin = new T.Group();
        spin.name = 'wheelSpin';
        spin.position.z = 2;
        obj.position.z = -2;
        steer.add(spin);
        spin.add(obj);
      } else (fork ? steer : group).add(obj);
    }
    if (inches!=null) {
      if (!(inches>0 && inches<=item.stockInches+1e-7)) throw new Error('Invalid stock cut for '+key);
      // Constant-section stock. OCC performs the actual plane cuts for STEP.
      group.scale.z = inches/item.stockInches;
      group.userData.cutInches = inches;
    }
    return group;
  }
  const spec = Object.fromEntries(Object.entries(catalog).map(([key, {parts,...meta}])=>[key,{
    ...meta, triangles:parts.reduce((n,p)=>n+p.triangles,0)
  }]));
  scope.LowVendor = Object.freeze({make, spec});
})(typeof window==='undefined' ? globalThis : window);
