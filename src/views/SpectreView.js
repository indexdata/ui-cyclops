import React, { useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useCallout } from '@folio/stripes/core';
import XMLViewer from 'react-xml-viewer';
import { Pane, LoadingPane, IconButton, Row, Col, Headline, KeyValue, Button, ButtonGroup, Icon, Modal } from '@folio/stripes/components';
import ActionSection from './ActionSection';
import MarcDisplay from '../components/MarcDisplay';
import { mutateWithCallout } from '../util';
import { holdingCounts } from '../marc';
import css from './SpectreView.css';
import packageInfo from '../../package';

function SpectreView({ loaded, match, project, spectre, mutator }) {
  const callout = useCallout();
  const intl = useIntl();
  const [showSourceRecord, setShowSourceRecord] = useState(false);
  const [sourceTab, setSourceTab] = useState('marc');

  if (!loaded) return <LoadingPane />;

  const listUrl = `${packageInfo.stripes.route}/list/${match.params.projectId}/${match.params.listId}`;

  // Every update sends the whole record, so the values that are not being
  // changed are sent along as they stand.
  const decide = (payload, messageId, values = {}) => mutateWithCallout(callout, () => (
    mutator.spectreUpdate.POST({
      decision: spectre.decision,
      fund: spectre.fund?.replace(/:.*/, ''),
      track: spectre.track?.replace(/:.*/, ''),
      ...payload,
    })
  ), {
    values,
    successId: `${messageId}.success`,
    failureId: `${messageId}.failure`,
  });

  // Report the chosen entry by its name when the project defines one,
  // falling back to the bare tag.
  const nameOf = (entries, id) => (entries || []).find(x => x.id === id)?.name || id;
  const onChangeFund = (fund) => decide({ fund }, 'ui-cyclops.spectre.set-fund', { fund: nameOf(project.funds, fund) });
  const onChangeTrack = (track) => decide({ track }, 'ui-cyclops.spectre.set-track', { track: nameOf(project.tracks, track) });
  const onDecide = () => decide({ decision: true }, 'ui-cyclops.spectre.decision');

  // e.g. "4 vendor holdings (3 HathiTrust, 1 Internet Archive)", with the
  // total from the spectre's <kind>_holdings_count and the breakdown from
  // the source record, omitted if it names no sources.
  const sourceCounts = holdingCounts(spectre.source_record);
  const holdingsWithBreakdown = (kind) => intl.formatMessage(
    { id: `ui-cyclops.spectre.holdings.${kind}${sourceCounts[kind].length ? '_with_breakdown' : ''}` },
    {
      count: spectre[`${kind}_holdings_count`],
      sources: intl.formatList(
        sourceCounts[kind].map(entry => intl.formatMessage({ id: 'ui-cyclops.spectre.holdings.source-entry' }, entry)),
        { type: 'unit' },
      ),
    },
  );

  const renderActionMenu = ({ onToggle }) => (
    <Button
      buttonStyle="dropdownItem"
      onClick={() => { onToggle(); setShowSourceRecord(true); }}
    >
      <Icon icon="report">
        <FormattedMessage id="ui-cyclops.spectre.view-source-record" />
      </Icon>
    </Button>
  );

  return (
    <Pane
      defaultWidth="40%"
      paneTitle={spectre.title}
      firstMenu={
        <IconButton
          icon="times"
          to={listUrl}
          aria-label={intl.formatMessage({ id: 'ui-cyclops.spectre.close.aria-label' })}
        />
      }
      actionMenu={renderActionMenu}
    >
      <Modal
        open={showSourceRecord}
        onClose={() => setShowSourceRecord(false)}
        dismissible
        closeOnBackgroundClick
        size="large"
        label={<FormattedMessage id="ui-cyclops.spectre.source-record.heading" />}
      >
        <div className={css.sourceTabs}>
          <ButtonGroup>
            {['marc', 'marcxml'].map(tab => (
              <Button
                key={tab}
                buttonStyle={sourceTab === tab ? 'primary' : 'default'}
                aria-pressed={sourceTab === tab}
                onClick={() => setSourceTab(tab)}
              >
                <FormattedMessage id={`ui-cyclops.spectre.source-record.tab.${tab}`} />
              </Button>
            ))}
          </ButtonGroup>
        </div>
        {sourceTab === 'marc' ?
          <MarcDisplay marcxml={spectre.source_record || ''} /> :
          <XMLViewer
            xml={spectre.source_record || ''}
            collapsible
            invalidXml={<pre className={css.sourceRecord}>{spectre.source_record}</pre>}
          />
        }
      </Modal>
      <Row>
        <Col xs={6} className={css.miniPane}>
          <Headline tag="h3"><FormattedMessage id="ui-cyclops.spectre.about.heading" /></Headline>
          <KeyValue label={<FormattedMessage id="ui-cyclops.field.title" />} value={spectre.title} />
          <KeyValue label={<FormattedMessage id="ui-cyclops.field.author" />} value={spectre.author} />
          <KeyValue label={<FormattedMessage id="ui-cyclops.field.full_vendor_name" />} value={spectre.vendor} />
          <KeyValue label={<FormattedMessage id="ui-cyclops.field.availability" />} value={spectre.availability} />
        </Col>
        <Col xs={6} className={css.miniPane}>
          <Headline tag="h3"><FormattedMessage id="ui-cyclops.spectre.media.heading" /></Headline>
          <i><FormattedMessage id="ui-cyclops.spectre.not-yet-available" /></i>
        </Col>
      </Row>
      <Row>
        <Col xs={6} className={css.miniPane}>
          <Headline tag="h3"><FormattedMessage id="ui-cyclops.spectre.identifiers.heading" /></Headline>
          <i><FormattedMessage id="ui-cyclops.spectre.not-yet-available" /></i>
        </Col>
        <Col xs={6} className={css.miniPane}>
          <Headline tag="h3"><FormattedMessage id="ui-cyclops.spectre.bisac.heading" /></Headline>
          <i><FormattedMessage id="ui-cyclops.spectre.not-yet-available" /></i>
        </Col>
      </Row>
      <Row>
        <Col xs={6} className={css.miniPane}>
          <Headline tag="h3"><FormattedMessage id="ui-cyclops.spectre.reviews.heading" /></Headline>
          <i><FormattedMessage id="ui-cyclops.spectre.not-yet-available" /></i>
        </Col>
        <Col xs={6} className={css.miniPane}>
          <Headline tag="h3"><FormattedMessage id="ui-cyclops.spectre.holdings.heading" values={{ count: spectre.holdings_count }} /></Headline>
          <ul className={css.noDecoration}>
            {['library', 'online_database', 'vendor'].map(kind => (
              <li key={kind}>{holdingsWithBreakdown(kind)}</li>
            ))}
          </ul>
        </Col>
      </Row>
      <Row>
        <Col xs={12} className={css.miniPane}>
          <Headline tag="h3"><FormattedMessage id="ui-cyclops.spectre.lists.heading" /></Headline>
          <i><FormattedMessage id="ui-cyclops.spectre.lists.unavailable" /></i>
        </Col>
      </Row>

      <Row>
        <Col xs={12} className={css.miniPane}>
          <Headline tag="h3"><FormattedMessage id="ui-cyclops.spectre.actions.heading" /></Headline>
          <ActionSection
            key={match.params.spectreId}
            project={project}
            spectre={spectre}
            onChangeFund={onChangeFund}
            onChangeTrack={onChangeTrack}
            onDecide={onDecide}
          />
        </Col>
      </Row>
    </Pane>
  );
}

export default SpectreView;
