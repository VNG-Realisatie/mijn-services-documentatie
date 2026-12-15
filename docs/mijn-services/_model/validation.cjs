// @ts-check

/** @template Type @param {Record<string, Type>} items @param {string} id @param {string} soort @returns {Type} */
function zoek(items, id, soort) {
  if (!Object.hasOwn(items, id)) {
    throw new Error(`MijnServices-model: onbekende ${soort} '${id}'.`);
  }
  return items[id];
}

/** @param {string[]} ids @param {string} omschrijving */
function uniekeSelectie(ids, omschrijving) {
  if (new Set(ids).size !== ids.length) {
    throw new Error(`MijnServices-model: dubbele ID in ${omschrijving}.`);
  }
}

/** @param {import('./types').Model} model */
function validateModel(model) {
  for (const [id, bouwsteen] of Object.entries(model.bouwstenen)) {
    zoek(model.begrippen.definities, bouwsteen.kernbegrip, `kernbegrip van '${id}'`);
  }
  for (const usecase of Object.values(model.usecases)) {
    zoek(model.bouwstenen, usecase.bouwsteen, 'bouwsteen');
  }
  for (const relatie of Object.values(model.begrippen.relaties)) {
    zoek(model.begrippen.definities, relatie.van, 'begrip');
    zoek(model.begrippen.definities, relatie.naar, 'begrip');
  }
  for (const [id, weergave] of Object.entries(model.begrippen.doorsnedes)) {
    const bouwsteen = zoek(model.bouwstenen, weergave.bouwsteen, 'bouwsteen');
    if (!weergave.diagram.includes(bouwsteen.kernbegrip)) {
      throw new Error(`MijnServices-model: kernbegrip ontbreekt in '${id}'.`);
    }
    for (const [naam, selectie] of /** @type {const} */ ([['diagram', weergave.diagram], ['tabel', weergave.tabel]])) {
      uniekeSelectie(selectie, `${naam} van '${id}'`);
      for (const begrip of selectie) {
        zoek(model.begrippen.definities, begrip, 'begrip');
      }

    }
    uniekeSelectie(weergave.relaties, `relaties van '${id}'`);
    for (const relatieId of weergave.relaties) {
      const relatie = zoek(model.begrippen.relaties, relatieId, 'relatie');
      if (![relatie.van, relatie.naar].every((begrip) => weergave.diagram.includes(begrip))) {
        throw new Error(`MijnServices-model: '${relatieId}' verwijst buiten diagram '${id}'.`);
      }
    }

  }
  for (const [id, scenario] of Object.entries(model.klantscenarios.scenarios)) {
    zoek(model.klantscenarios.behoeften, scenario.behoefte, 'behoefte');
    if (!scenario.stappen.length) {
      throw new Error(`MijnServices-model: scenario '${id}' heeft geen stappen.`);
    }
    const ankers = new Set();
    for (const stap of scenario.stappen) {
      for (const anker of [stap.id, ...stap.verwachtingen.map((verwachting) => verwachting.id)]) {
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(anker) || ankers.has(anker)) {
          throw new Error(`MijnServices-model: ongeldig of dubbel anker '${anker}' in '${id}'.`);
        }
        ankers.add(anker);
      }
      uniekeSelectie(stap.usecases, `use cases van '${stap.id}'`);
      uniekeSelectie(stap.bouwstenen, `bouwstenen van '${stap.id}'`);
      for (const usecase of stap.usecases) {
        zoek(model.usecases, usecase, 'use case');
      }
      for (const bouwsteen of stap.bouwstenen) {
        zoek(model.bouwstenen, bouwsteen, 'bouwsteen');
      }
    }
  }
}

module.exports = {zoek, validateModel};