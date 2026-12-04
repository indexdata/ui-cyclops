import React, { useState, useEffect } from 'react';
import { FormattedMessage } from 'react-intl';
import { IconButton, Row, Col, Button, Select } from '@folio/stripes/components';
import { useNav } from '../NavContext';

// The dropdowns all offer the same thing: one of the { id, name } entries
// defined on the project, or nothing at all, which the leading empty option
// represents. A project need not define any of them.
const options = (entries) => [
  { value: '', label: '' },
  ...(entries || []).map(x => ({ value: x.id, label: x.name })),
];

function ActionSection({ project, spectre, onChangeFund, onChangeTrack, onDecide }) {
  const nav = useNav();
  const actionName = nav?.project?.action?.name;
  // Fund and track values from the server may be of the form "id:description";
  // we only care about the id, which is what the dropdown options are keyed on.
  const currentFund = spectre?.fund?.replace(/:.*/, '') || '';
  const currentTrack = spectre?.track?.replace(/:.*/, '') || '';

  // Seed from the spectre's current fund, falling back to an empty selection
  // when none is defined. The leading empty option lets that state be shown.
  const [fund, setFund] = useState(currentFund);
  const [track, setTrack] = useState(currentTrack);

  // Re-sync when the underlying spectre changes — either navigating between
  // spectres or the resource finishing an asynchronous refetch. Without this,
  // the locally-held value stays stale whenever the component is reused before
  // the new spectre's data has arrived.
  useEffect(() => { setFund(currentFund); }, [currentFund]);
  useEffect(() => { setTrack(currentTrack); }, [currentTrack]);

  const handleChangeFund = (e) => {
    setFund(e.target.value);
    onChangeFund(e.target.value);
  };

  const handleChangeTrack = (e) => {
    setTrack(e.target.value);
    onChangeTrack(e.target.value);
  };

  // A dropdown is shown only if the project defines values for it.
  const selects = {
    fund: project.funds?.length > 0 &&
      <Select label={<FormattedMessage id="ui-cyclops.field.fund" />} dataOptions={options(project.funds)} value={fund} onChange={handleChangeFund} />,
    origin: project.origins?.length > 0 &&
      <Select label={<FormattedMessage id="ui-cyclops.action.origin" />} dataOptions={options(project.origins)} />,
    track: project.tracks?.length > 0 &&
      <Select label={<FormattedMessage id="ui-cyclops.field.track" />} dataOptions={options(project.tracks)} value={track} onChange={handleChangeTrack} />,
    destination: project.destinations?.length > 0 &&
      <Select label={<FormattedMessage id="ui-cyclops.action.destination" />} dataOptions={options(project.destinations)} />,
  };

  // The dropdowns sit in a two-by-two grid, each keeping its place when others
  // are missing. But if both dropdowns on one diagonal are missing, the two
  // that remain are on different rows and in different columns, so they are
  // brought together on a single row, still in their own columns.
  let layout;
  if (!selects.track && !selects.origin) {
    layout = [['fund', 'destination']];
  } else if (!selects.fund && !selects.destination) {
    layout = [['origin', 'track']];
  } else {
    layout = [['fund', 'track'], ['origin', 'destination']];
  }

  return (
    <Row>
      <Col xs={2} style={{ paddingTop: '1.7em' }}>
        <Button
          type="button"
          disabled={!!spectre?.decision || (!!selects.fund && !fund)}
          onClick={onDecide}
        >
          {actionName || <FormattedMessage id="ui-cyclops.action.default" />}
        </Button>
      </Col>
      <Col xs={8}>
        {layout.filter(row => row.some(name => selects[name])).map(row => (
          <Row key={row.join()}>
            {row.map(name => <Col key={name} xs={6}>{selects[name]}</Col>)}
          </Row>
        ))}
      </Col>
      <Col xs={2} style={{ paddingTop: '1.7em' }}>
        <div>
          <IconButton icon="envelope" />
        </div>
        <br />
        <div>
          <Button type="button">...</Button>
        </div>
      </Col>
    </Row>
  );
}

export default ActionSection;
