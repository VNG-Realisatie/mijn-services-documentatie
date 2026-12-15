// @ts-check
const {zoek} = require('./validation.cjs');

/** @param {import('./types').Model} model @param {string} id @param {(pad: string) => string} url */
function maakDiagram(model, id, url) {
  const weergave = zoek(model.begrippen.doorsnedes, id, 'weergave');
  /** @param {string} begrip */
  const nodeId = (begrip) => {
    if (!/^[a-z][a-z0-9-]*$/.test(begrip)) {
      throw new Error(`MijnServices-model: ongeldige begrip-ID '${begrip}'.`);
    }
    return begrip.replaceAll('-', '_');
  };
  const regels = [
    '---',
    'config:',
    '  layout: elk',
    '  class:',
    '    hideEmptyMembersBox: true',
    '---',
    'classDiagram',
    'direction TB',
  ];

  for (const begrip of weergave.diagram) {
    regels.push(`class ${nodeId(begrip)}[${JSON.stringify(model.begrippen.definities[begrip].naam)}]`);
  }
  for (const begrip of weergave.diagram) {
    const bouwsteen = Object.values(model.bouwstenen).find((item) => item.kernbegrip === begrip);
    if (bouwsteen?.pagina) {
      regels.push(`link ${nodeId(begrip)} ${JSON.stringify(url(bouwsteen.pagina))} ${JSON.stringify(`Ga naar ${bouwsteen.naam}`)}`);
    }
  }
  for (const relatieId of weergave.relaties) {
    const {van, naar, label} = model.begrippen.relaties[relatieId];
    regels.push(`${nodeId(van)} --> ${nodeId(naar)} : ${label}`);
  }
  return regels.join('\n');
}

module.exports = {maakDiagram};
