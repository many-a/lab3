function dataFilter(form) {
  const f = {};

  for (const el of form.elements) {
    if (!el.id) continue;

    let v = el.value;

    if (el.type === "text") {
      v = v.toLowerCase().trim();
    }

    if (el.type === "number") {
      if (v === "") {
        v = el.id.includes("From") ? -Infinity : Infinity;
      } else {
        v = Number(v);
      }
    }

    f[el.id] = v;
  }

  return f;
}

function getFilteredData(data, form) {
  const f = dataFilter(form);

  return data.filter(car => {
    let ok = true;

    ok &&= car[0].toLowerCase().includes(f.filterName);

    ok &&= car[1] >= f.filterPriceFrom && car[1] <= f.filterPriceTo;
    ok &&= car[2] >= f.filterHorseFrom && car[2] <= f.filterHorseTo;

    if (car[3] !== null) {
      ok &&= car[3] >= f.filterVolumeFrom && car[3] <= f.filterVolumeTo;
    }

    return ok;
  });
}

function applyFilter() {
  currentFilteredRows = getFilteredData(getAllRowsData(), filterForm);
  baseFilteredRows = currentFilteredRows.map(c => [...c]);
  renderRows(currentFilteredRows);
}

function resetFilter() {
  filterForm.reset();
  currentFilteredRows = getAllRowsData();
  baseFilteredRows = currentFilteredRows.map(c => [...c]);
  renderRows(currentFilteredRows);
}