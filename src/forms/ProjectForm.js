import React from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Field } from 'react-final-form';
import arrayMutators from 'final-form-arrays';
import { TitleManager } from '@folio/stripes/core';
import { Pane, Paneset, Icon, Row, Select, Button, PaneFooter } from '@folio/stripes/components';
import stripesFinalForm from '@folio/stripes/final-form';
import { CKV } from '../components/CKV';
import { CF, RCF, CLF } from '../components/CF';


function renderPaneFooter(handleSubmit, onCancel, pristine, submitting) {
  return (
    <PaneFooter
      renderStart={(
        <Button
          buttonStyle="default mega"
          id="clickable-cancel"
          marginBottom0
          onClick={onCancel}
        >
          <FormattedMessage id="stripes-components.cancel" />
        </Button>
      )}
      renderEnd={(
        <Button
          buttonStyle="primary mega"
          disabled={pristine || submitting}
          id="clickable-update-harvestable"
          marginBottom0
          onClick={handleSubmit}
          type="submit"
        >
          <FormattedMessage id="stripes-components.saveAndClose" />
        </Button>
      )}
    />
  );
}


function validate(values) {
  const errors = {};
  const requiredTextMessage = <FormattedMessage id="ui-cyclops.fillIn" />;

  ['id', 'name'].forEach(fieldName => {
    if (!values[fieldName]) {
      errors[fieldName] = requiredTextMessage;
    }
  });

  if (!values.action?.id) {
    errors.action = { id: requiredTextMessage };
  }

  return errors;
}


const ACTION_NAMES = ['acquire', 'retire', 'digitize', 'move', 'other'];

const LOCATION_OPTIONS = [
  { value: 'clockss', label: 'CLOCKSS' },
  { value: 'lehigh', label: 'LeHigh' },
  { value: 'nyu', label: 'New York University' },
];

function ProjectForm({ loaded, project, initialValues, handleSubmit, onClose, pristine, submitting, funds = [], tracks = [], filters = [] }) {
  const intl = useIntl();
  const name = initialValues?.name;
  const fundOptions = funds.map(f => ({ value: f.id, label: f.name }));
  const trackOptions = tracks.map(t => ({ value: t.id, label: t.name }));

  // The object filter must be one of the project's own filters, or none. A
  // project's current filter that is no longer defined is still offered, so
  // that saving the form does not silently discard it.
  const filterNames = filters.map(f => f.filter);
  const currentFilter = initialValues?.object_filter;
  if (currentFilter && !filterNames.includes(currentFilter)) filterNames.push(currentFilter);
  const filterOptions = [
    { value: '', label: '' },
    ...filterNames.map(f => ({ value: f, label: f })),
  ];
  const actionOptions = [
    // Leading empty option so the dropdown reads as empty until a value is
    // chosen, rather than defaulting to displaying the first action name.
    { value: '', label: '' },
    ...ACTION_NAMES.map(action => ({ value: action, label: action.charAt(0).toUpperCase() + action.slice(1) })),
  ];
  const paneTitle = initialValues?.id
    ? <FormattedMessage id="ui-cyclops.project.edit" values={{ project: name }} />
    : <FormattedMessage id="ui-cyclops.project.new" />;

  return (
    <Paneset static>
      <Pane defaultWidth="20%" paneTitle="">
        {/* Nothing to go here, unless we want an "About" text or something */}
      </Pane>
      <Pane
        defaultWidth="80%"
        paneTitle={paneTitle}
        footer={renderPaneFooter(handleSubmit, onClose, pristine, submitting)}
      >
        {!loaded
          ? <Icon icon="spinner-ellipsis" />
          : (
            <TitleManager record={name}>
              <form>
                <Row>
                  <CF tag="name" xs={6} />
                  <CF tag="id" xs={3} />
                  <CF tag="action.id" i18nTag="action" xs={3} component={Select} dataOptions={actionOptions} />
                </Row>
                <RCF tag="mou_link" />
                <RCF
                  tag="object_filter"
                  component={Select}
                  dataOptions={filterOptions}
                  disabled={filterNames.length === 0}
                />
                <Row>
                  <CLF
                    tag="funds"
                    xs={6}
                    emptyValue={{ id: '' }}
                    renderEntry={(subname, ariaLabel) => (
                      <Field
                        name={`${subname}.id`}
                        component={Select}
                        aria-label={ariaLabel}
                        dataOptions={fundOptions}
                        placeholder={intl.formatMessage({ id: 'ui-cyclops.project.field.funds.placeholder' })}
                      />
                    )}
                  />
                  <CLF
                    tag="tracks"
                    xs={6}
                    emptyValue={{ id: '' }}
                    renderEntry={(subname, ariaLabel) => (
                      <Field
                        name={`${subname}.id`}
                        component={Select}
                        aria-label={ariaLabel}
                        dataOptions={trackOptions}
                        placeholder={intl.formatMessage({ id: 'ui-cyclops.project.field.tracks.placeholder' })}
                      />
                    )}
                  />
                </Row>
                <Row>
                  <CKV
                    xs={6}
                    rec={project}
                    tag="people"
                    formatFn={() => <FormattedMessage id="ui-cyclops.to-come" />}
                  />
                </Row>
                <Row>
                  <CLF
                    tag="origins"
                    xs={6}
                    emptyValue={{ id: '' }}
                    renderEntry={(subname, ariaLabel) => (
                      <Field
                        name={`${subname}.id`}
                        component={Select}
                        aria-label={ariaLabel}
                        dataOptions={LOCATION_OPTIONS}
                        placeholder={intl.formatMessage({ id: 'ui-cyclops.project.field.locations.placeholder' })}
                      />
                    )}
                  />
                  <CLF
                    tag="destinations"
                    xs={6}
                    emptyValue={{ id: '' }}
                    renderEntry={(subname, ariaLabel) => (
                      <Field
                        name={`${subname}.id`}
                        component={Select}
                        aria-label={ariaLabel}
                        dataOptions={LOCATION_OPTIONS}
                        placeholder={intl.formatMessage({ id: 'ui-cyclops.project.field.locations.placeholder' })}
                      />
                    )}
                  />
                </Row>
              </form>
            </TitleManager>
          )
        }
      </Pane>
    </Paneset>
  );
}


export default stripesFinalForm({
  // initialValuesEqual: (a, b) => isEqual(a, b),
  validate,
  navigationCheck: true,
  mutators: {
    ...arrayMutators,
  },
  subscription: {
    values: true,
  },
})(ProjectForm);
