/**
 * Copyright 2026 the Operaton contributors.
 *
 * Licensed under the MIT license. See the LICENSE file in the project root.
 */

import { Linter } from '@camunda/linting';

/**
 * Camunda 7 rule set applied to Operaton diagrams.
 *
 * bpmnlint-plugin-camunda-compat ships no Operaton configurations. Operaton
 * continues the Camunda 7 engine and reads the same extension properties, so
 * the latest Camunda 7 rule set applies to every Operaton version.
 */
export const OPERATON_LINT_CONFIG = 'camunda-platform-7-24';

const OPERATON_CONFIG_NAME = /^operaton-\d+-\d+$/;

/**
 * Map the configuration name derived from the execution platform of a
 * diagram to a configuration bundled with bpmnlint-plugin-camunda-compat.
 *
 * @param {string} configName name derived from execution platform and version,
 *   for example `operaton-2-2` or `camunda-platform-7-22`
 *
 * @return {string}
 */
export function getLintConfigName(configName) {
  return OPERATON_CONFIG_NAME.test(configName) ? OPERATON_LINT_CONFIG : configName;
}

/**
 * Create a BPMN linter class that applies the Camunda 7 rule set to Operaton
 * diagrams.
 *
 * Without this mapping, `@camunda/linting` finds no configuration named
 * `operaton-x-y` and silently lints Operaton diagrams with the generic
 * correctness rules only. Reports keep the Operaton execution platform.
 *
 * @param {typeof Linter} BaseLinter
 *
 * @return {typeof Linter}
 */
export function createOperatonLinter(BaseLinter) {

  return class OperatonLinter extends BaseLinter {

    _createConfig(configName) {
      return super._createConfig(getLintConfigName(configName));
    }

    _createResolver(configName) {
      return super._createResolver(getLintConfigName(configName));
    }
  };
}

const OperatonLinter = createOperatonLinter(Linter);

export default OperatonLinter;
