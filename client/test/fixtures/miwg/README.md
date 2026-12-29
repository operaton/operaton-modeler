# BPMN MIWG reference models

The `.bpmn` files in this folder are the reference models of the
[BPMN MIWG test suite](https://github.com/bpmn-miwg/bpmn-miwg-test-suite),
maintained by the OMG BPMN Model Interchange Working Group.

* Source: `Reference/*.bpmn` at commit
  [`4d7d9ffd`](https://github.com/bpmn-miwg/bpmn-miwg-test-suite/tree/4d7d9ffd33387613bf865d791c84c0c67ced03a3/Reference)
* License: [Creative Commons Attribution 3.0 Unported](https://creativecommons.org/licenses/by/3.0/),
  © the BPMN MIWG contributors. The files are copied unchanged.

[`MiwgSpec.js`](../../bpmn-io-modelers/bpmn/MiwgSpec.js) imports every model into the
Operaton BPMN modeler, saves it the way the editor does and imports it again. It runs
with the real modelers (`npm run bpmn-io-modelers:test`).

## Results

| Model | Import | Round trip |
|-------|--------|------------|
| A.1.0 – A.3.0, A.4.1 | ✔ | ✔ |
| A.4.0 | ✔ | ✖ save fails: lanes drawn on the collaboration without a participant |
| B.1.0, B.2.0 | ✔ | ✔ |
| C.1.0, C.1.1 | ✔ | ✖ save fails: `camunda` prefix bound to the Activiti namespace |
| C.2.0 – C.10.0 | ✔ | ✔ |

Known differences that the round trip check tolerates:

* Saving moves the diagram to the origin. Coordinates are compared relative to the
  top left corner of the diagram.
* bpmn-js re-wraps the text of external labels. Labels are compared by their
  horizontal center and top edge.
* bpmn-js adds a `bpmn:Property` as target of data input associations that have none.

Import warnings expected per model, such as the unsupported `ISO-8859-1` encoding,
are listed in the spec.

## Updating

Download the `.bpmn` files of the `Reference` folder at a newer commit, update the
commit above and run the modeler tests.
