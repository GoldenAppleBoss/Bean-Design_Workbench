# Onyx v25 · verification records

[Assembly notes](../../src/onyx.md) · [59 integrated runs](../../onyx25-tests.json) · [CAD register](../../dist/step/Onyx-25.csv)

- [Fastener review](hardware25-review.md) and [844-pair ledger](hardware25-ledger.csv)
- [Bearing stack and inspection dimensions](bearing25-review.md)
- [Hoist interface checks](hoist25-review.md)
- [Lock and shock sensitivity](shock25-review.md) and [test data](shock25-tests.json)
- [Chain placement checks](chain-layout.json)

## Model references

- [Pololu 4054 sensor, irs16a STEP](https://www.pololu.com/product/4054/resources)
- [NI roboRIO 2.0, am-3000a STEP](https://andymark.com/products/ni-roborio-2-0)
- [Tsubaki RS25 chain table](https://www.ustsubaki.com/wp-content/uploads/general-catalog.pdf#page=9)
- [5M pitch and outside diameter](https://misbelt.com/wp-content/uploads/2018/01/htd.pdf#page=2)

The models use custom link contours, tooth pockets and machining allowances. No supplier qualification of the finished drives is implied. Pololu and NI parts were transformed into the assembly coordinate frame. The display tessellation of the controller has twelve small nonmanifold edges. The four supplier solids passed the OpenCascade validity and STEP round-trip checks.

