// @ts-check

/** @param {unknown} waarde @returns {waarde is Record<string, unknown>} */
function isObject(waarde) {
  return waarde !== null && typeof waarde === 'object' && !Array.isArray(waarde);
}

/** @param {...unknown} bronnen @returns {Record<string, unknown>} */
function voegSamen(...bronnen) {
  /** @type {Record<string, unknown>} */
  const resultaat = Object.create(null);

  /** @param {Record<string, unknown>} doel @param {unknown} bron @param {string} pad */
  function voegToe(doel, bron, pad) {
    if (!isObject(bron)) {
      throw new Error(`MijnServices-model: '${pad || 'bron'}' moet een object zijn.`);
    }
    for (const [sleutel, waarde] of Object.entries(bron)) {
      const locatie = pad ? `${pad}.${sleutel}` : sleutel;
      if (Object.hasOwn(doel, sleutel)) {
        if (isObject(doel[sleutel]) && isObject(waarde)) {
          voegToe(doel[sleutel], waarde, locatie);
        } else {
          throw new Error(`MijnServices-model: dubbele definitie van '${locatie}'.`);
        }
      } else if (isObject(waarde)) {
        /** @type {Record<string, unknown>} */
        const onderdeel = Object.create(null);
        voegToe(onderdeel, waarde, locatie);
        doel[sleutel] = onderdeel;
      } else {
        doel[sleutel] = Array.isArray(waarde) ? structuredClone(waarde) : waarde;
      }

    }
  }

  for (const bron of bronnen) {
    voegToe(resultaat, bron, '');
  }
  return resultaat;
}

module.exports = {voegSamen};