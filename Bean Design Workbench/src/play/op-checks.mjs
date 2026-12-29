import { robot, chassis } from "./models.mjs";
import { Match, lineup, library } from "./engine.mjs";
import { Box3, Vector3 } from "three";
import assert from "node:assert/strict";
for (const id of ["op25", "op26"]) {
  const g = library[id].game,
    s = lineup(g);
  s[0].id = id;
  const b = new Match(g, s).bots[0];
  chassis.inspect = true;
  const root = await robot(b);
  let previous = Infinity;
  for (const f of [0, 0.25, 0.5, 0.75, 1]) {
    Object.assign(b, {
      inspector: {
        climber: 32 + 64 * f,
        height: 0.39 + 1.33 * f,
        intake: 125 * f,
        float: 0,
      },
      deploy: id === "op25" ? 1 - f : f,
      roller: f,
      rotor: f,
      belt: f,
      wristAngle: 0.25 - f,
      elevator: 0.49 + f * 1.32,
      turretYaw: f * 6.4 - 3.2,
      hoodAngle: 0.29 + 0.59 * f,
    });
    root.tick(b);
    root.updateMatrixWorld(true);
    if (id === "op25") {
      const hand = root.getObjectByName("Lightning gripper");
      const wheelCenters = hand.children
        .filter((o) => o.name === "grip")
        .map((o) => o.getWorldPosition(new Vector3()));
      assert.equal(wheelCenters.length, 2);
      assert(
        Math.abs(wheelCenters[0].distanceTo(wheelCenters[1]) - 0.184) < 1e-6,
      );
      assert(
        Math.abs(
          hand.getWorldPosition(new Vector3()).x -
            (0.195 + 0.362 * Math.cos(b.wristAngle)),
        ) < 1e-6,
      );
      const rear = root.getObjectByName("Lightning pickup");
      if (f === 0) {
        const guides = new Box3().setFromObject(
          root.getObjectByName("Climber arm"),
          true,
        );
        assert(
          guides.max.y > b.hy && guides.min.x > -b.hx && guides.max.x < b.hx,
          "side-mounted cage guides",
        );
      }
      const mouth = new Box3().setFromObject(rear, true);
      if (f === 0)
        assert(mouth.min.x < -0.62 && mouth.min.z < 0.015 && mouth.min.z >= 0);
      if (f === 1)
        assert(
          mouth.min.x > -b.hx && mouth.max.z < 0.59,
          JSON.stringify(mouth),
        );
      const [span, lever] = root.children[0].userData.line;
      assert(span < previous && lever > 0.01);
      previous = span;
    } else {
      assert(Math.abs(b.teamFuel.assembly.pivotY + 7.25 * 0.0254) < 1e-8);
      assert(Math.abs(b.teamFuel.x + 5.25 * 0.0254) < 1e-8);
    }
    const size = new Box3().setFromObject(root).getSize(new Vector3());
    let pieces = 0;
    root.traverse((o) => {
      assert(
        o.matrixWorld.elements.every(Number.isFinite),
        o.name + " matrix invalid",
      );
      if (o.isMesh) {
        pieces += o.userData.records?.length || 1;
        assert(
          o.geometry.attributes.position.array.every(Number.isFinite),
          o.name,
        );
      }
    });
    assert(pieces > 500 && size.z > 0 && size.z < 3);
    console.log(
      id,
      f,
      pieces,
      size.toArray().map((v) => v.toFixed(2)),
      root.children[0].userData.line,
    );
  }
}
