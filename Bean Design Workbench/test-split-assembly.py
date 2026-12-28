"""Dependency-free STEP graph regression tests. Run with python test-split-assembly.py."""

from hashlib import sha256
import gzip
import json
from pathlib import Path
import runpy
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch


split = runpy.run_path(str(Path(__file__).with_name("split-assembly.py")))

# A graph fixture, not a CAD kernel fixture. Two arms share the SAME drive
# definition and the left arm uses it twice, with distinct placements.
HEADER = b"ISO-10303-21;\nHEADER;\nENDSEC;\nDATA;\n"
END = b"ENDSEC;\nEND-ISO-10303-21;\n"
GRAPH = (
    HEADER
    + b"".join(
        (
            f"#{i} = PRODUCT_DEFINITION('','',#{i+1},#1);\n"
            f"#{i+1}=PRODUCT_DEFINITION_FORMATION('','',#{i+2});\n"
            f"#{i+2}=PRODUCT('{name}','{name}','',());\n"
        ).encode()
        for i, name in [
            (10, "Robot"),
            (20, "0"),
            (30, "0"),
            (40, "Drive"),
            (50, "Bolt"),
        ]
    )
    + b"""
#1=APPLICATION_CONTEXT('');
#101=NEXT_ASSEMBLY_USAGE_OCCURRENCE('1','Left <1>','',#10,#20,$);
#102=NEXT_ASSEMBLY_USAGE_OCCURRENCE('2','Right <1>','',#10,#30,$);
#103=NEXT_ASSEMBLY_USAGE_OCCURRENCE('3','','',#20,#40,$);
#104=NEXT_ASSEMBLY_USAGE_OCCURRENCE('4','','',#20,#40,$);
#105=NEXT_ASSEMBLY_USAGE_OCCURRENCE('5','','',#30,#40,$);
#106=NEXT_ASSEMBLY_USAGE_OCCURRENCE('6','Eve''s #10-32; #30',
    /* not #10 */'',#40,#50,$);
#201=PRODUCT_DEFINITION_SHAPE('','',#103);
#202=PRODUCT_DEFINITION_SHAPE('','',#104);
#203=CONTEXT_DEPENDENT_SHAPE_REPRESENTATION(#205,#201);
#204=CONTEXT_DEPENDENT_SHAPE_REPRESENTATION(#206,#202);
#205=(REPRESENTATION_RELATIONSHIP('','',#1,#1)
      REPRESENTATION_RELATIONSHIP_WITH_TRANSFORMATION(#207)SHAPE_REPRESENTATION_RELATIONSHIP());
#206=(REPRESENTATION_RELATIONSHIP('','',#1,#1)
      REPRESENTATION_RELATIONSHIP_WITH_TRANSFORMATION(#208)SHAPE_REPRESENTATION_RELATIONSHIP());
#207=ITEM_DEFINED_TRANSFORMATION('','',#1,#209);
#208=ITEM_DEFINED_TRANSFORMATION('','',#1,#210);
#209=CARTESIAN_POINT('',(1.,2.,3.));
#210=CARTESIAN_POINT('',(3.,4.,5.));
#301=PRODUCT_DEFINITION_SHAPE('','',#50);
#302=SHAPE_DEFINITION_REPRESENTATION(#301,#303);
#303=SHAPE_REPRESENTATION('',(#304),#1);
#304=MANIFOLD_SOLID_BREP('kept',#1);
#305=STYLED_ITEM('',(#1),#304);
#306=MANIFOLD_SOLID_BREP('different part',#1);
#307=STYLED_ITEM('',(#1),#306);
#308=MECHANICAL_DESIGN_GEOMETRIC_PRESENTATION_REPRESENTATION('',(#305,#307),#1);
"""
    + END
)


class SplitTests(unittest.TestCase):
    def setUp(self):
        temporary = TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.path = Path(temporary.name) / "fixture.step"
        self.path.write_bytes(GRAPH)
        self.model = split["Assembly"](self.path)

    def test_paths_and_repeated_placements(self):
        self.assertEqual(self.model.leaves(10), 3)
        self.assertEqual(self.model.leaves(20), 2)
        drive = self.model.describe(40)
        self.assertEqual(drive["name"], "Drive")
        self.assertEqual(drive["paths"], [[10, 20, 40], [10, 30, 40]])
        self.assertEqual(drive["parent_ids"], [20, 30])
        self.assertEqual(len(drive["occurrences"]), 3)
        self.assertEqual(self.model.describe(20)["name"], "Left")
        _, records = split["parse"](self.model.extract(20))
        self.assertEqual(set(records) & self.model.occurrences.keys(), {103, 104, 106})
        for i in (201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 304):
            self.assertEqual(records[i], self.model.records[i])
        self.assertTrue({10, 30, 306, 307}.isdisjoint(records))
        self.assertEqual(split["refs"](records[308]), [305, 1])
        self.assertTrue(
            all(
                set(split["refs"](value)) <= records.keys()
                for value in records.values()
            )
        )

    def test_reject_truncated_duplicate_cycle_missing(self):
        for data in (
            GRAPH[:-12],
            GRAPH.replace(END, b"#1=FOO();\n" + END),
            GRAPH.replace(b"#40,#50,$", b"#40,#20,$"),
            GRAPH.replace(b"#40,#50,$", b"#40,#999,$"),
        ):
            with self.assertRaises(ValueError):
                self.path.write_bytes(data)
                split["Assembly"](self.path).extract(20)

    def test_manifest_and_top_only(self):
        for flag in ([], ["--top-only"]):
            target = self.path.parent / ("top" if flag else "all")
            with patch.object(
                sys, "argv", ["split", str(self.path), str(target), *flag]
            ):
                split["main"]()
            result = json.loads((target / "manifest.json").read_bytes())
            self.assertEqual(result["source"]["sha256"], sha256(GRAPH).hexdigest())
            rows = result["assemblies"]
            ids = {row["id"] for row in rows}
            self.assertEqual(ids, {20, 30} if flag else {20, 30, 40})
            for row in rows:
                self.assertTrue(set(row["children"]) <= ids)
                step = (target / row["file"]).read_bytes()
                self.assertEqual(row["sha256"], sha256(step).hexdigest())
                self.assertEqual(row["bytes"], len(step))

    def test_compact_matches_normal_and_releases_index(self):
        # A sparse product ID must not allocate all preceding ID ranges.
        self.path.write_bytes(GRAPH.replace(b"#209", b"#9000000000"))
        targets = [self.path.parent / label for label in ("normal", "compact")]
        for target, args in zip(targets, [[], ["--compact"]]):
            with patch.object(
                sys, "argv", ["split", str(self.path), str(target), *args]
            ):
                split["main"]()
        files = [
            {p.name: p.read_bytes() for p in directory.iterdir()}
            for directory in targets
        ]
        self.assertEqual(files[0], files[1])

    def test_gzip_stage_limits_and_raw_digests(self):
        target = self.path.parent / "compressed"
        args = ["split", str(self.path), str(target), "--compact", "--gzip-stage"]
        with patch.object(sys, "argv", args):
            split["main"]()
        rows = json.loads((target / "manifest.json").read_bytes())["assemblies"]
        self.assertEqual(len(rows), 3)
        for row in rows:
            path = target / row["file"]
            self.assertTrue(path.name.endswith(".step.gz"))
            raw = self.model.extract(row["id"])
            self.assertEqual(gzip.decompress(path.read_bytes()), raw)
            self.assertEqual(row["bytes"], len(raw))
            self.assertEqual(row["sha256"], sha256(raw).hexdigest())
            self.assertLess(path.stat().st_size, len(raw))
            with split["checked_step"](path, row["sha256"], len(raw)) as expanded:
                self.assertEqual(expanded.read_bytes(), raw)
            self.assertFalse(expanded.exists())
            for digest, size in [("0" * 64, len(raw)), (row["sha256"], len(raw) - 1)]:
                with self.assertRaises(ValueError):
                    with split["checked_step"](path, digest, size):
                        self.fail("Unchecked compressed contents reached the kernel")
        self.assertEqual(len(list(target.iterdir())), 4)
        self.assertEqual(self.path.read_bytes(), GRAPH)


if __name__ == "__main__":
    unittest.main()
