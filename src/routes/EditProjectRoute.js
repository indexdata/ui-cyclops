import React from 'react';
import { useHistory } from 'react-router-dom';
import { stripesConnect, useCallout } from '@folio/stripes/core';
import ProjectForm from '../forms/ProjectForm';
import { mutateWithCallout, withoutEmptyListEntries } from '../util';

function EditProjectRoute({ resources, mutator, match }) {
  const history = useHistory();
  const callout = useCallout();

  const handleClose = () => {
    history.push(`../${match.params.projectId}`);
  };

  const handleSubmit = async (record) => {
    const updated = await mutateWithCallout(callout, () => mutator.project.PUT(withoutEmptyListEntries(record)), {
      values: { name: record.name || record.id },
      successId: 'ui-cyclops.project.update.success',
      failureId: 'ui-cyclops.project.update.failure',
    });
    if (updated) handleClose();
  };

  const projectResource = resources.project;
  const fundsResource = resources.funds;
  const tracksResource = resources.tracks;
  const filtersResource = resources.filters;
  const loaded = (projectResource && projectResource.hasLoaded &&
                  fundsResource && fundsResource.hasLoaded &&
                  tracksResource && tracksResource.hasLoaded &&
                  filtersResource && filtersResource.hasLoaded);
  const funds = (fundsResource.records[0] || {}).funds || [];
  const tracks = (tracksResource.records[0] || {}).tracks || [];
  const filters = (filtersResource.records[0] || {}).filters || [];
  const project = projectResource.records[0];

  return <ProjectForm
    loaded={loaded}
    initialValues={project}
    funds={funds}
    tracks={tracks}
    filters={filters}
    onSubmit={handleSubmit}
    onClose={handleClose}
  />;
}

EditProjectRoute.manifest = Object.freeze({
  project: {
    type: 'okapi',
    path: 'cyclops/projects/:{projectId}',
    PUT: {
      throwErrors: false,
    },
  },
  funds: {
    type: 'okapi',
    path: 'cyclops/funds',
  },
  tracks: {
    type: 'okapi',
    path: 'cyclops/tracks',
  },
  filters: {
    type: 'okapi',
    path: 'cyclops/filters',
    params: { project: ':{projectId}' },
  },
});

export default stripesConnect(EditProjectRoute);
