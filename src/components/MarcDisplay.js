import React from 'react';
import PropTypes from 'prop-types';
import { parseMarcXml } from '../marc';
import css from './MarcDisplay.css';


// Each line is a two-column flex row: the tag (and indicators) on the left,
// the content on the right. Wrapped content stays in the right-hand column,
// so continuation lines align exactly with the start of the content,
// whatever the actual widths of the characters before it.
const MarcLine = ({ prefix, children }) => (
  <div className={css.line}>
    <span className={css.prefix}>{prefix}{' '}</span>
    <span className={css.content}>{children}</span>
  </div>
);

MarcLine.propTypes = {
  prefix: PropTypes.node.isRequired,
  children: PropTypes.node,
};

const MarcRecord = ({ record }) => (
  <pre className={css.record}>
    {record.leader !== undefined && (
      <MarcLine prefix={<span className={css.tag}>LDR</span>}>
        <span className={css.value}>{record.leader}</span>
      </MarcLine>
    )}
    {record.controlFields.map((field, i) => (
      <MarcLine key={`c${i}`} prefix={<span className={css.tag}>{field.tag}</span>}>
        <span className={css.value}>{field.value}</span>
      </MarcLine>
    ))}
    {record.dataFields.map((field, i) => (
      <MarcLine
        key={`d${i}`}
        prefix={
          <>
            <span className={css.tag}>{field.tag}</span>
            {' '}
            <span className={css.indicators}>{field.ind1}{field.ind2}</span>
          </>
        }
      >
        {field.subfields.map((sf, j) => (
          <React.Fragment key={j}>
            {j > 0 && ' '}
            <span className={css.code}>${sf.code}</span>
            {' '}
            <span className={css.value}>{sf.value}</span>
          </React.Fragment>
        ))}
      </MarcLine>
    ))}
  </pre>
);

MarcRecord.propTypes = {
  record: PropTypes.shape({
    leader: PropTypes.string,
    controlFields: PropTypes.arrayOf(PropTypes.shape({
      tag: PropTypes.string,
      value: PropTypes.string,
    })).isRequired,
    dataFields: PropTypes.arrayOf(PropTypes.shape({
      tag: PropTypes.string,
      ind1: PropTypes.string,
      ind2: PropTypes.string,
      subfields: PropTypes.arrayOf(PropTypes.shape({
        code: PropTypes.string,
        value: PropTypes.string,
      })).isRequired,
    })).isRequired,
  }).isRequired,
};


// Renders a MARCXML document (a single <record> or a <collection>) in the
// line-based form: one line per field, with tag, indicators and $-subfields.
const MarcDisplay = ({ marcxml }) => {
  let records;
  try {
    records = parseMarcXml(marcxml || '');
  } catch (e) {
    return <pre className={css.error}>{e.message}</pre>;
  }

  return (
    <div className={css.marc}>
      {records.map((record, i) => <MarcRecord key={i} record={record} />)}
    </div>
  );
};

MarcDisplay.propTypes = {
  marcxml: PropTypes.string.isRequired,
};

export default MarcDisplay;
