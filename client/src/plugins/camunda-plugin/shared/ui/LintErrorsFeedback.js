/**
 * Copyright 2026 the Operaton contributors.
 *
 * Licensed under the MIT license. See the LICENSE file in the project root.
 */

import React from 'react';

import FormFeedback from '../../../../shared/ui/form/FormFeedback';

import * as css from './LintErrorsFeedback.less';

/**
 * Check whether the linting results of a tab contain errors.
 *
 * Warnings and infos (such as the history time to live hint)
 * do not block a deployment and are not reported here.
 *
 * @param {Function} [getFromApp] - plugin accessor for app properties
 * @param {Object} [tab]
 *
 * @return {boolean}
 */
export function hasLintErrors(getFromApp, tab) {
  const getLintingState = getFromApp && getFromApp('getLintingState');

  if (!getLintingState || !tab) {
    return false;
  }

  const results = getLintingState(tab) || [];

  return results.some(({ category }) => category === 'error');
}

/**
 * Hint shown in deployment and start instance overlays
 * when the diagram has linting errors.
 *
 * @param {Object} props
 * @param {Function} props.onShowErrors - opens the linting panel
 */
export default function LintErrorsFeedback(props) {
  const {
    onShowErrors
  } = props;

  const handleClick = (event) => {
    event.preventDefault();

    onShowErrors();
  };

  return (
    <div className={ css.LintErrorsFeedback }>
      <FormFeedback
        error={ <React.Fragment>
          Diagram has linting errors. <a href="#" onClick={ handleClick }>Show errors.</a>
        </React.Fragment> }
      />
    </div>
  );
}
