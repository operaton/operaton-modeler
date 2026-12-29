/**
 * Copyright 2026 the Operaton contributors.
 *
 * Licensed under the MIT license. See the LICENSE file in the project root.
 */

import BpmnModeler from '../../../src/app/tabs/bpmn/modeler/BpmnModeler';
import { BpmnEditor } from '../../../src/app/tabs/bpmn/BpmnEditor';

const EXPORTER = { name: 'Operaton Modeler', version: '1.0.0' };

const referenceModels = require.context('../../fixtures/miwg', false, /\.bpmn$/);

const MODELS = referenceModels.keys()
  .filter(key => key.startsWith('./'))
  .map(key => ({
    name: key.replace(/^\.\//, '').replace(/\.bpmn$/, ''),
    xml: referenceModels(key)
  }))
  .sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }));

const ENCODING_WARNING = 'unsupported document encoding <ISO-8859-1>, falling back to UTF-8';

/**
 * Import warnings the reference models produce, by model name.
 */
const KNOWN_IMPORT_WARNINGS = {
  'A.1.0': [ ENCODING_WARNING ],
  'A.2.0': [ ENCODING_WARNING ],
  'A.3.0': [ ENCODING_WARNING ],
  'A.4.0': [ ENCODING_WARNING ],
  'B.1.0': [ ENCODING_WARNING ],
  'B.2.0': [ ENCODING_WARNING ],
  'C.7.0': [ 'no bpmnElement referenced in <bpmndi:BPMNEdge id="_985753e3-a4ce-486b-908a-509d382259ed" />' ],
  'C.8.1': [
    'unresolved reference <triso:unspecified>',
    'unresolved reference <triso:unspecified>',
    'unresolved reference <triso:unspecified>'
  ]
};

/**
 * Models that cannot be saved yet, by model name.
 *
 * C.1.0 and C.1.1 bind the `camunda` prefix to the Activiti namespace
 * (http://activiti.org/bpmn). The Camunda 7 moddle extension owns that prefix,
 * so exporting extension elements of the Activiti namespace fails. This happens
 * with camunda-bpmn-js as well; plain bpmn-js is not affected.
 *
 * A.4.0 draws the lanes of a process directly on the collaboration, without a
 * participant. Moving the diagram to the origin on save makes bpmn-js look up
 * the lane set of the collaboration, which fails.
 */
const KNOWN_EXPORT_ERRORS = {
  'A.4.0': /Cannot read properties of undefined \(reading '0'\)/,
  'C.1.0': /no namespace uri given for prefix <ns0>/,
  'C.1.1': /no namespace uri given for prefix <ns0>/
};


/**
 * Runs the BPMN MIWG reference models (https://github.com/bpmn-miwg/bpmn-miwg-test-suite)
 * through the Operaton BPMN modeler: import, save through the editor and re-import.
 *
 * Every model must import with only its known warnings and keep its semantic
 * elements and diagram layout across the round trip.
 */
describe('BPMN MIWG reference models', function() {

  this.timeout(30000);

  let container, modeler;

  beforeEach(function() {
    container = document.createElement('div');
    document.body.appendChild(container);

    modeler = new BpmnModeler({ container, exporter: EXPORTER });
  });

  afterEach(function() {
    modeler.destroy();
    container.remove();
  });


  it('should provide the reference models', function() {
    expect(MODELS).to.have.length(22);
  });


  MODELS.forEach(({ name, xml }) => {

    describe(name, function() {

      it('should import', async function() {

        // when
        const { warnings } = await modeler.importXML(xml);

        // then
        expect(formatWarnings(warnings)).to.eql(KNOWN_IMPORT_WARNINGS[ name ] || []);
        expect(modeler.get('elementRegistry').getAll()).not.to.be.empty;
      });


      if (KNOWN_EXPORT_ERRORS[ name ]) {

        it('should fail to save (known issue)', async function() {

          // given
          await modeler.importXML(xml);

          // when
          let error;

          try {
            await saveXML(modeler);
          } catch (e) {
            error = e;
          }

          // then
          expect(error, 'saving works now, move the model to the round trip checks').to.exist;
          expect(error.message).to.match(KNOWN_EXPORT_ERRORS[ name ]);
        });

        return;
      }


      it('should keep model and layout on round trip', async function() {

        // given
        const { warnings: importWarnings } = await modeler.importXML(xml);

        const before = snapshot(modeler);

        // when
        const exportedXML = await saveXML(modeler);

        const { warnings } = await modeler.importXML(exportedXML);

        const after = snapshot(modeler);

        // then
        // re-import must not add warnings; saving may resolve some
        formatWarnings(warnings).forEach(message => {
          expect(formatWarnings(importWarnings)).to.include(message);
        });

        expect(after.layout).to.eql(before.layout);

        // bpmn-js adds missing data input association targets as properties,
        // everything else must survive unchanged
        expect(after.semantic.filter(isNotProperty)).to.eql(before.semantic.filter(isNotProperty));
      });

    });

  });

});


// helpers //////////

/**
 * Save the diagram the way the BPMN editor does, including the Operaton
 * namespace conversion.
 */
function saveXML(modeler) {
  return BpmnEditor.prototype.getXML.call({
    getCached: () => ({ modeler }),
    isDirty: () => true,
    setCached: () => {},
    handleError: ({ error }) => { throw error; }
  });
}

function formatWarnings(warnings) {
  return warnings.map(warning => warning.message);
}

function isNotProperty(entry) {
  return !entry.endsWith(' bpmn:Property');
}

/**
 * Capture the diagram layout and the semantic model in a comparable form.
 *
 * Coordinates are relative to the top left corner of the diagram, as saving
 * moves the diagram to the origin. External labels are compared by their
 * horizontal center and top edge, as bpmn-js re-wraps label text on save.
 */
function snapshot(modeler) {
  const elements = modeler.get('elementRegistry').getAll()
    .filter(element => element.businessObject && element.parent);

  const points = elements.flatMap(element => element.waypoints || [ element ]);

  const minX = Math.min(...points.map(point => point.x));
  const minY = Math.min(...points.map(point => point.y));

  const layout = elements
    .map(element => {
      const entry = {
        id: element.id,
        type: element.businessObject.$type,
        name: element.businessObject.name
      };

      if (element.type === 'label') {
        entry.label = [
          Math.round(element.x + element.width / 2 - minX),
          Math.round(element.y - minY)
        ];
      } else if (element.waypoints) {
        entry.waypoints = element.waypoints.map(({ x, y }) => [ round(x - minX), round(y - minY) ]);
      } else {
        entry.bounds = [
          round(element.x - minX),
          round(element.y - minY),
          round(element.width),
          round(element.height)
        ];
      }

      return entry;
    })
    .sort((a, b) => a.id.localeCompare(b.id));

  return {
    layout,
    semantic: collectSemantic(modeler.getDefinitions())
  };
}

function round(value) {
  return Math.round(value * 100) / 100;
}

/**
 * Collect id and type of every semantic element with an id, including
 * elements that are not shown in the diagram.
 */
function collectSemantic(definitions) {
  const seen = new Set();
  const result = [];

  function visit(element) {
    if (!element || typeof element !== 'object' || seen.has(element)) {
      return;
    }

    seen.add(element);

    if (element.$type && element.id && !/^(bpmndi|dc|di):/.test(element.$type)) {
      result.push(`${ element.id } ${ element.$type }`);
    }

    if (!element.$descriptor || !element.$descriptor.properties) {
      return;
    }

    element.$descriptor.properties
      .filter(property => !property.isReference && !property.isAttr)
      .forEach(property => {
        const value = element.get(property.ns.name);

        if (Array.isArray(value)) {
          value.forEach(visit);
        } else {
          visit(value);
        }
      });
  }

  visit(definitions);

  return result.sort();
}
