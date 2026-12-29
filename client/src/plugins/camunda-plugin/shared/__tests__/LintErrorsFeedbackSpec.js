/**
 * Copyright 2026 the Operaton contributors.
 *
 * Licensed under the MIT license. See the LICENSE file in the project root.
 */

/* global sinon */

import React from 'react';

import { fireEvent, render } from '@testing-library/react';

import LintErrorsFeedback, { hasLintErrors } from '../ui/LintErrorsFeedback';


describe('<LintErrorsFeedback>', function() {

  it('should render hint', function() {

    // when
    const { getByText } = render(<LintErrorsFeedback onShowErrors={ noop } />);

    // then
    expect(getByText(/Diagram has linting errors/)).to.exist;
    expect(getByText('Show errors.')).to.exist;
  });


  it('should call <onShowErrors> on click', function() {

    // given
    const onShowErrors = sinon.spy();

    const { getByText } = render(<LintErrorsFeedback onShowErrors={ onShowErrors } />);

    // when
    const notPrevented = fireEvent.click(getByText('Show errors.'));

    // then
    expect(onShowErrors).to.have.been.calledOnce;
    expect(notPrevented).to.be.false;
  });

});


describe('hasLintErrors', function() {

  const tab = { id: 'tab' };

  function getFromApp(lintingState) {
    return (name) => name === 'getLintingState' ? () => lintingState : undefined;
  }


  it('should be true for errors', function() {

    // given
    const results = [
      { category: 'info' },
      { category: 'error' }
    ];

    // then
    expect(hasLintErrors(getFromApp(results), tab)).to.be.true;
  });


  it('should be false for warnings and infos', function() {

    // given
    const results = [
      { category: 'warn' },
      { category: 'info' }
    ];

    // then
    expect(hasLintErrors(getFromApp(results), tab)).to.be.false;
  });


  it('should be false without results', function() {
    expect(hasLintErrors(getFromApp([]), tab)).to.be.false;
    expect(hasLintErrors(getFromApp(undefined), tab)).to.be.false;
  });


  it('should be false without app accessor or tab', function() {
    expect(hasLintErrors(undefined, tab)).to.be.false;
    expect(hasLintErrors(() => undefined, tab)).to.be.false;
    expect(hasLintErrors(getFromApp([ { category: 'error' } ]), undefined)).to.be.false;
  });

});


// helpers //////////

function noop() {}
