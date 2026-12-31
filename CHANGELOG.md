# Changelog

All notable changes to the [Operaton Modeler](https://github.com/operaton/operaton-modeler) are documented here. Operaton Modeler follows its own [semantic versioning policy](docs/versioning.md), independently of upstream releases and Operaton engine versions.

## Operaton 1.0.0 (Unreleased)

The first Operaton Modeler release is being prepared. It has not been published.

* Established Operaton Modeler's independent release lifecycle, starting at 1.0.0.
* Integrated Fluxnova Modeler through upstream `eb719138` (1.3.3), including React 18, Electron 44, Node.js 24 CI, and fixes for clipboard, form properties, and DMN editing.
* Preserved Operaton XML namespaces, branding, deployment endpoints, and Cockpit links.
* Fixed the Operaton engine-version override and selected the released 2.1 engine series by default.
* Added the released Operaton 2.2 engine series and made it the default for new and migrated diagrams.
* Fixed XML namespace normalization to preserve scripts, documentation, comments, and attribute values.
* Added Operaton CMMN namespace support, including legacy Camunda imports and save/reopen verification.
* Fixed Electron 44 opening files in an already running application.
* Indicated linting errors in the deployment and start-instance overlays, with a link to the linting panel (ported from Camunda Modeler 5.48).
* Added auto-save of previously saved files when switching tabs or leaving the application; app dialogs and discarded changes are not auto-saved (ported from Camunda Modeler 5.44 and follow-up fixes). Start the modeler with `--disable-auto-save` to turn it off. Auto-save never overwrites a file that was changed, replaced or deleted outside of the modeler: it keeps the unsaved changes and the reload prompt resolves the conflict. Saves of the same file run one after another, and a save that completes after further edits keeps the tab marked as changed.
* Files changed outside the modeler are now reloaded without prompting if the tab has no unsaved changes; background tabs pick up the new contents when re-activated (ported from Camunda Modeler 5.44).
* Updated the forum and privacy-policy links to Operaton.
* Updated bpmn-io libraries to fix the published moddle-xml, dmn-js and form-js security advisories: `dmn-js` 18.2, `camunda-dmn-js` 4.1, `@bpmn-io/form-js` 1.26, `bpmn-moddle` 10.4 and `dmn-moddle` 12.3 (`moddle-xml` 13). The legacy CMMN editor still bundles `moddle-xml` 7.5, as `cmmn-moddle` has no maintained release.
* Updated `camunda-bpmn-js` to 5.41, `bpmn-js-properties-panel` to 5.65, `@bpmn-io/properties-panel` to 3.62, `bpmn-js-element-templates` to 2.44, `@camunda/linting` to 4.4, `camunda-bpmn-moddle` to 8 and `zeebe-bpmn-moddle` to 2, matching Camunda Modeler 5.52.
* Replaced inherited application icons with the official Operaton logo for macOS, Windows and Linux, including desktop registration and window icons.
* Prepared Operaton ad-hoc subprocess properties for engine PR [#3207](https://github.com/operaton/operaton/pull/3207) behind the disabled-by-default `enable-ad-hoc` flag; existing settings survive saves with the flag disabled.
* Omitted restricted-variable extensions and additional Fluxnova compatibility code.
* Updated `bpmn-js` and `diagram-js` to fix a freeze when opening diagrams with fractional element widths and to keep the label widths stored in the diagram.
* Updated vulnerable dependencies, migrated SVG loading and file discovery, preserved crash-report privacy settings, and removed the CI TLS-validation bypass. Production and plugin audits are clean; the remaining development-only `braces` advisory is documented in the [dependency audit](docs/dependency-audit-2026-10-15.md).
* Added the BPMN MIWG reference models to the modeler tests: every model is imported, saved and reopened. A.4.0, C.1.0 and C.1.1 cannot be saved yet and are tracked as known issues.
* Applied the Camunda 7 lint rules to Operaton BPMN diagrams, which were linted with the generic correctness rules only. Missing history time to live is reported again.
* Updated `glob` to 15 and the transitive `es-toolkit`, `fast-xml-parser`, `minimatch`, `semver` and `ua-parser-js` to fix newly published security advisories; production dependencies are audit-clean again.
* Added `.operaton/element-templates` as the local element templates folder of a project; `.camunda/element-templates` is still read.
* Stopped registering `.cmmn` files with the operating system, as the CMMN editor is disabled by default, and named the Operaton Modeler in the bundled support and plugin READMEs.

## Upstream release history

The entries below retain the inherited Fluxnova Modeler release history. These are not Operaton Modeler releases. Fluxnova-specific engine features do not imply Operaton support.

### Fluxnova 1.3.2

* Fixed form properties and form components missing on form import/create (upstream `#119`)
* Fixed DMN import and decision modification crashing (upstream `#120`)

### Fluxnova 1.3.1

* Fixed deep links to use correct Fluxnova Monitoring URL path (upstream `#108`)
* Hardened React 18 tab update-cycle and callback lifecycle behavior (upstream `#113`)
* Fixed BPMN canvas copy/paste (upstream `#114`)

### Fluxnova 1.3.0

* Updated react, react-dom, react-test-renderer from 16.14.0 to 18.3.1
* Updated formik from 2.0.4 to 2.4.9
* Updated electron from 37.0.0 to 42.3.3
* Updated electron-extension-installer from 1.2.0 to 2.0.0
* Migrated tests to `@testing-library/react` and removed enzyme dependency
* Refactored Windows code signing logic to utilize Azure trusted signing
* Fixed DMN tab state that was always marked as dirty
* Added support for 3.0.0 execution platform version
* Added support for restricted variables
* Added support for ad-hoc subprocesses

### Fluxnova 1.2.0

* Added retry time cycle functionality for element templates
* Enabled hybrid model for Karma to Jest to enable running of both suites in parallel
* Add support for 2.0.0 execution platform version

### Fluxnova 1.1.1

* Fixed issue with broken Monitoring link
* Updated puppeteer dependency from 24.0.0 to 24.28.0

### Fluxnova 1.1.0

* Updated the "Learn more" link in the change execution platform pop-up to point to <https://docs.operaton.org/docs/documentation/>
* Fixed lint errors causing `npm run lint` script to fail
* Fixed issue where running `npm run build` locally multiple times continually appends "-dev" to build artifact names
* Fixed issue where RELEASE workflow creates multiple draft releases with slightly different names
* Updated nodemailer dependency from v6 to v7

### Fluxnova 1.0.0

* Initial Fluxnova Modeler release
