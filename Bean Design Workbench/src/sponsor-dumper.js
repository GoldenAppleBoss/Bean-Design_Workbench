// Dumper F3, native inches, X toward pickup, Z up. These are the actual
// .030 in polycarbonate returns, NOT additional sheets. At full extension
// wall=24.94. Follow each leaf with its own carriage through the 11.60 in
// stroke, including independent wall control. No decal on the fixed fence.
//
// Reverse white graphics with black backing on the inside of the clear
// stock. Keep the guide lip, upper and leading VHB lands bare. Do not add
// face hardware or increase the outside gauge at +/-13.99625. The overlay
// is an optical surface, not a new contact body.
globalThis.BeanDumperPanels=[-1,1].map(side=>{
  const hand=side>0?'l':'r'
  return {
    side,mountId:hand+'.wall.leaf',slide:1,
    outline:[[8.62,8.65],[8.97,8.30],[24.55,8.30],[25.03,8.78],[25.03,21.59],[8.97,21.59],[8.62,21.24]],
    art:[9.22,8.95,15.1,11.9],
    from:side*13.98125-.015,to:side*13.98125+.015,
    hardware:[], // existing .wall.horizontal and .wall.vertical bonds to _track_1_tip
  }
})
