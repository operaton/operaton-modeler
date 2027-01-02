/**
 * Copyright Camunda Services GmbH and/or licensed to Camunda Services GmbH
 * under one or more contributor license agreements. See the NOTICE file
 * distributed with this work for additional information regarding copyright
 * ownership.
 *
 * Camunda licenses this file to you under the MIT; you may not use this file
 * except in compliance with the MIT License.
 */

import TestContainer from 'mocha-test-container-support';

import BpmnModeler from '../../../src/app/tabs/bpmn/modeler/BpmnModeler';

import diagramXML from './diagram.bpmn';
import labelXML from './label.bpmn';
import activitiPrefixXML from './activiti-prefix.bpmn';

import Flags, { ENABLE_NEW_CONTEXT_PAD } from '../../../src/util/Flags';

const DEFAULT_OPTIONS = {
  exporter: {
    name: 'my-tool',
    version: '120-beta.100'
  }
};


inlineCSS(require('camunda-bpmn-js/dist/assets/camunda-platform-modeler.css'));

inlineCSS(`
  .test-content-container {
    display: flex;
    flex-direction: row;
  }

  .modeler-container {
    height: 100%;
  }
`);


describe('BpmnModeler', function() {

  this.timeout(10000);

  let modelerContainer;

  beforeEach(function() {
    modelerContainer = document.createElement('div');
    modelerContainer.classList.add('modeler-container');

    const container = TestContainer.get(this);

    container.appendChild(modelerContainer);
  });


  it('should bootstrap', async function() {

    // when
    const modeler = await createModeler({
      container: modelerContainer
    });

    // then
    expect(modeler).to.exist;
  });


  describe('new context pad', function() {

    beforeEach(function() {
      Flags.reset();
    });


    it('should disable new context pad by default', async function() {

      // when
      const modeler = await createModeler();

      // then
      expect(modeler.get('improvedCanvas', false)).not.to.exist;
    });


    it('should enable new context pad if enabled through flag', async function() {

      // when
      Flags.init({
        [ ENABLE_NEW_CONTEXT_PAD ]: true
      });

      const modeler = await createModeler();

      // then
      expect(modeler.get('improvedCanvas', false)).to.exist;
    });


    it('should not fail when append element is triggered', async function() {

      // when
      Flags.init({
        [ ENABLE_NEW_CONTEXT_PAD ]: true
      });

      const modeler = await createModeler();

      // then
      const editorActions = modeler.get('editorActions'),
            event = new KeyboardEvent('keydown', { target: modelerContainer });

      expect(() => editorActions.trigger('appendElement', event)).not.to.throw();
    });

  });


  describe('label layout', function() {

    it('should layout text that exactly fits a fractional width', async function() {

      // given
      const modeler = await createModeler({ container: modelerContainer });
      const textRenderer = modeler.get('textRenderer');

      const measure = (text, width) => textRenderer.getDimensions(text, { box: { width, height: 100 } });

      // text width that rounds down, diagram-js < 15.30 never stopped shortening such a line
      const text = [ 'Task', 'Order', 'Invoice', 'Shipment', 'Customer', 'Payment', 'Delivery' ].find(text => {
        const fraction = measure(text, 1000).width % 1;

        return fraction > 0.05 && fraction < 0.45;
      });

      expect(text).to.exist;

      const { width, height } = measure(text, 1000);

      // when
      const dimensions = measure(text, width + 0.01);

      // then
      expect(dimensions.height).to.equal(height);
    });


    it('should keep the label width stored in the diagram', async function() {

      // given
      const modeler = await createModeler({ container: modelerContainer });

      // when
      await modeler.importXML(labelXML);

      // then
      const label = modeler.get('elementRegistry').get('StartEvent_1_label');

      expect(label.width).to.equal(40);
      expect(label.x).to.equal(98);
    });

  });


  describe('export', function() {

    // bpmn-io/moddle-xml#87
    it('should keep attributes that re-use the camunda prefix for another namespace', async function() {

      // given
      const modeler = await createModeler({ container: modelerContainer });

      await modeler.importXML(activitiPrefixXML);

      // when
      const { xml } = await modeler.saveXML();

      // then
      expect(xml).to.include('xmlns:camunda="http://activiti.org/bpmn"');
      expect(xml).to.include('camunda:assignee="demo"');
      expect(xml).to.include('camunda:formKey="review-form"');
    });

  });

});

// helpers //////////

/**
 * Create modeler and wait for modeler and overview import to finish before returning modeler.
 *
 * @param {Object} [options]
 *
 * @returns {Object}
 */
async function createModeler(options = {}) {
  const modeler = new BpmnModeler({
    ...DEFAULT_OPTIONS,
    ...options
  });

  return modeler.importXML(diagramXML).then(() => modeler);
}

function inlineCSS(css) {
  var head = document.head || document.getElementsByTagName('head')[ 0 ],
      style = document.createElement('style');

  style.type = 'text/css';

  if (style.styleSheet) {
    style.styleSheet.cssText = css;
  } else {
    style.appendChild(document.createTextNode(css));
  }

  head.appendChild(style);
}
