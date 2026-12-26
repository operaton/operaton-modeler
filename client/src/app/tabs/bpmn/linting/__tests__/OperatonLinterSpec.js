/**
 * Copyright 2026 the Operaton contributors.
 *
 * Licensed under the MIT license. See the LICENSE file in the project root.
 */

import BpmnModdle from 'bpmn-moddle';

import CamundaBpmnModdle from 'camunda-bpmn-moddle/resources/camunda';

import OperatonBpmnModdle from '../../../../../moddle/operaton-bpmn-moddle';

// @camunda/linting is mocked in client tests; lint with the actual linter
import { Linter as CamundaLinter } from '@camunda/linting/lib/Linter';

import {
  OPERATON_LINT_CONFIG,
  createOperatonLinter,
  getLintConfigName
} from '../OperatonLinter';

const OperatonLinter = createOperatonLinter(CamundaLinter);

const HTTL_RULE = 'bpmnlint-plugin-camunda-compat/history-time-to-live';

// bpmnlint reports the rule under its short name, camunda-compat/history-time-to-live
const isHttlReport = report => report.rule.endsWith('/history-time-to-live');

const NAMESPACES = {
  camunda: 'http://camunda.org/schema/1.0/bpmn',
  operaton: 'http://operaton.org/schema/1.0/bpmn'
};


describe('tabs/bpmn/linting - OperatonLinter', function() {

  describe('#getLintConfigName', function() {

    [
      'operaton-1-0',
      'operaton-2-1',
      'operaton-2-2',
      'operaton-10-12'
    ].forEach(configName => {

      it(`should map <${ configName }> to the Camunda 7 rule set`, function() {
        expect(getLintConfigName(configName)).to.equal(OPERATON_LINT_CONFIG);
      });

    });


    [
      'camunda-platform-7-22',
      'camunda-cloud-8-6',
      'operaton',
      'fluxnova-1-3'
    ].forEach(configName => {

      it(`should keep <${ configName }>`, function() {
        expect(getLintConfigName(configName)).to.equal(configName);
      });

    });

  });


  describe('#lint', function() {

    it('should report missing history time to live in Operaton diagram', async function() {

      // given
      const linter = createLinter();

      const definitions = await parse(createXml());

      // when
      const reports = await linter.lint(definitions);

      // then
      const httlReports = reports.filter(isHttlReport);

      expect(httlReports).to.have.length(1);
      expect(httlReports[0]).to.include({
        id: 'Process_1',
        category: 'info',
        executionPlatform: 'Operaton',
        executionPlatformVersion: '2.1.0'
      });
    });


    it('should accept history time to live in Operaton namespace', async function() {

      // given
      const linter = createLinter();

      const definitions = await parse(createXml({
        processAttributes: 'operaton:historyTimeToLive="P180D"'
      }));

      // when
      const reports = await linter.lint(definitions);

      // then
      expect(reports.filter(isHttlReport)).to.be.empty;
    });


    it('should accept history time to live in legacy Camunda namespace', async function() {

      // given
      const linter = createLinter();

      const definitions = await parse(createXml({
        namespace: 'camunda',
        processAttributes: 'camunda:historyTimeToLive="P180D"'
      }), CamundaBpmnModdle);

      // when
      const reports = await linter.lint(definitions);

      // then
      expect(reports.filter(isHttlReport)).to.be.empty;
    });


    it('should not report history time to live in non-executable process', async function() {

      // given
      const linter = createLinter();

      const definitions = await parse(createXml({
        executable: false
      }));

      // when
      const reports = await linter.lint(definitions);

      // then
      expect(reports.filter(isHttlReport)).to.be.empty;
    });


    it('should let plug-ins turn off the history time to live rule', async function() {

      // given
      const linter = createLinter([
        {
          config: {
            rules: {
              [ HTTL_RULE ]: 'off'
            }
          }
        }
      ]);

      const definitions = await parse(createXml());

      // when
      const reports = await linter.lint(definitions);

      // then
      expect(reports.filter(isHttlReport)).to.be.empty;
    });


    it('should keep linting Camunda 7 diagrams', async function() {

      // given
      const linter = createLinter();

      const definitions = await parse(createXml({
        namespace: 'camunda',
        executionPlatform: 'Camunda Platform',
        executionPlatformVersion: '7.22.0'
      }), CamundaBpmnModdle);

      // when
      const reports = await linter.lint(definitions);

      // then
      const httlReports = reports.filter(isHttlReport);

      expect(httlReports).to.have.length(1);
      expect(httlReports[0]).to.include({
        executionPlatform: 'Camunda Platform',
        executionPlatformVersion: '7.22.0'
      });
    });

  });

});


// helpers //////////

function createLinter(plugins = []) {
  return new OperatonLinter({
    modeler: 'desktop',
    type: 'platform',
    plugins
  });
}

/**
 * Parse like App#lintTab: the extension moddle is registered as `camunda`.
 */
async function parse(xml, extension = OperatonBpmnModdle) {
  const moddle = new BpmnModdle({ camunda: extension });

  const { rootElement } = await moddle.fromXML(xml);

  return rootElement;
}

function createXml(options = {}) {
  const {
    namespace = 'operaton',
    executionPlatform = 'Operaton',
    executionPlatformVersion = '2.1.0',
    executable = true,
    processAttributes = ''
  } = options;

  return `<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL"
                  xmlns:${ namespace }="${ NAMESPACES[ namespace ] }"
                  xmlns:modeler="http://operaton.org/schema/modeler/1.0"
                  id="Definitions_1"
                  targetNamespace="http://bpmn.io/schema/bpmn"
                  modeler:executionPlatform="${ executionPlatform }"
                  modeler:executionPlatformVersion="${ executionPlatformVersion }">
  <bpmn:process id="Process_1" isExecutable="${ executable }" ${ processAttributes }>
    <bpmn:startEvent id="StartEvent_1" />
  </bpmn:process>
</bpmn:definitions>`;
}
