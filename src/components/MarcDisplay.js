import React from 'react';
import PropTypes from 'prop-types';
import css from './MarcDisplay.css';


// Elements are matched by local name in any namespace, so this works
// whether or not the document uses the MARC21 slim namespace or a prefix.
const childElements = (node, localName) => Array.from(node.children)
  .filter(n => n.localName === localName);

// Blank indicators are shown as '#', following Library of Congress convention.
const indicator = (s) => (!s || s === ' ' ? '#' : s);

const parseMarcXml = (xml) => {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  const error = doc.getElementsByTagName('parsererror')[0];
  if (error) throw new Error(error.textContent);

  return Array.from(doc.getElementsByTagNameNS('*', 'record')).map(record => ({
    leader: childElements(record, 'leader')[0]?.textContent,
    controlFields: childElements(record, 'controlfield').map(cf => ({
      tag: cf.getAttribute('tag'),
      value: cf.textContent,
    })),
    dataFields: childElements(record, 'datafield').map(df => ({
      tag: df.getAttribute('tag'),
      ind1: indicator(df.getAttribute('ind1')),
      ind2: indicator(df.getAttribute('ind2')),
      subfields: childElements(df, 'subfield').map(sf => ({
        code: sf.getAttribute('code'),
        value: sf.textContent,
      })),
    })),
  }));
};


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
