/**
 * Copyright Camunda Services GmbH and/or licensed to Camunda Services GmbH
 * under one or more contributor license agreements. See the NOTICE file
 * distributed with this work for additional information regarding copyright
 * ownership.
 *
 * Camunda licenses this file to you under the MIT; you may not use this file
 * except in compliance with the MIT License.
 */

/* global sinon */

import React from 'react';

import { fireEvent, render } from '@testing-library/react';

import StartInstanceConfigOverlay from '../StartInstanceConfigOverlay';

describe('<StartInstanceConfigOverlay>', function() {

  it('should render', function() {
    createOverlay();
  });


  it('should render with customizations', function() {

    // given
    const options = {
      title: 'title',
    };

    // when
    const { getByText } = createOverlay(options);

    // then
    expect(getByText(options.title)).to.exist;
  });


  describe('lint errors', function() {

    it('should NOT indicate by default', function() {

      // when
      const { queryByText } = createOverlay();

      // then
      expect(queryByText(/Diagram has linting errors/)).not.to.exist;
    });


    it('should indicate', function() {

      // when
      const { getByText } = createOverlay({ hasLintErrors: true });

      // then
      expect(getByText(/Diagram has linting errors/)).to.exist;
    });


    it('should close and show errors on click', function() {

      // given
      const onClose = sinon.spy();
      const onShowLintErrors = sinon.spy();

      const { getByText } = createOverlay({
        hasLintErrors: true,
        onClose,
        onShowLintErrors
      });

      // when
      fireEvent.click(getByText('Show errors.'));

      // then
      expect(onClose).to.have.been.calledOnceWith('cancel', null);
      expect(onShowLintErrors).to.have.been.calledOnce;
      expect(onClose).to.have.been.calledBefore(onShowLintErrors);
    });

  });

});


// helpers //////////

function createOverlay(props = {}) {

  const {
    configuration,
    onClose,
    title,
    hasLintErrors,
    onShowLintErrors
  } = props;

  const { container } = render(<button />);
  const anchor = container.firstChild;

  return render(
    <StartInstanceConfigOverlay
      configuration={ configuration || getDefaultConfiguration() }
      onClose={ onClose || noop }
      title={ title }
      hasLintErrors={ hasLintErrors }
      onShowLintErrors={ onShowLintErrors || noop }
      anchor={ anchor }
    />
  );
}

function noop() {}

function getDefaultConfiguration() {
  return {
    businessKey: 'default'
  };
}