// Elements are matched by local name in any namespace, so this works
// whether or not the document uses the MARC21 slim namespace or a prefix.
const childElements = (node, localName) => Array.from(node.children)
  .filter(n => n.localName === localName);

// Blank indicators are shown as '#', following Library of Congress convention.
const indicator = (s) => (!s || s === ' ' ? '#' : s);

// Parses a MARCXML document (a single <record> or a <collection>) into an
// array of records. Throws if the XML is not well-formed.
export const parseMarcXml = (xml) => {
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


// Holdings are 999 fields with first indicator 1, naming their source in $i.
// The second indicator says what kind of holding it is.
const HOLDING_KINDS = {
  library: '1',
  online_database: '2',
  vendor: '3',
};

// Returns { library, online_database, vendor }, each an array of { name, count }, most
// holdings first, then by name. A missing or unparseable record yields none.
export const holdingCounts = (xml) => {
  let records;
  try {
    records = parseMarcXml(xml || '');
  } catch (e) {
    records = [];
  }

  const fields = records.flatMap(record => record.dataFields)
    .filter(f => f.tag === '999' && f.ind1 === '1');

  const countsFor = (ind2) => {
    const counts = {};
    fields.filter(f => f.ind2 === ind2).forEach(f => {
      const name = f.subfields.find(sf => sf.code === 'i')?.value;
      if (name) counts[name] = (counts[name] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  };

  return Object.fromEntries(
    Object.entries(HOLDING_KINDS).map(([kind, ind2]) => [kind, countsFor(ind2)])
  );
};
