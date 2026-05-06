function createOption(text, value) {
  const option = document.createElement("option");
  option.textContent = text;
  option.value = value;
  return option;
}

function fillSelect(select, availableHeaders, selectedValue = "0") {
  select.innerHTML = "";
  select.appendChild(createOption("Нет", "0"));

  availableHeaders.forEach(header => {
    const realIndex = headers.indexOf(header);
    select.appendChild(createOption(header, String(realIndex + 1)));
  });

  select.value = selectedValue;

  if (!Array.from(select.options).some(opt => opt.value === selectedValue)) {
    select.value = "0";
  }
}

function updateSortSelects() {
  const firstValue = sortLevel1.value;
  const secondValue = sortLevel2.value;
  const thirdValue = sortLevel3.value;

  fillSelect(sortLevel1, headers, firstValue);

  let used1 = [];
  if (sortLevel1.value !== "0") {
    used1.push(headers[Number(sortLevel1.value) - 1]);
  }

  const secondHeaders = headers.filter(h => !used1.includes(h));
  fillSelect(sortLevel2, secondHeaders, secondValue);

  sortLevel2.disabled = sortLevel1.value === "0";
  document.getElementById("sortLevel2Desc").disabled = sortLevel1.value === "0";

  let used2 = [...used1];
  if (sortLevel2.value !== "0" && !sortLevel2.disabled) {
    used2.push(headers[Number(sortLevel2.value) - 1]);
  }

  const thirdHeaders = headers.filter(h => !used2.includes(h));
  fillSelect(sortLevel3, thirdHeaders, thirdValue);

  sortLevel3.disabled = sortLevel2.value === "0" || sortLevel2.disabled;
  document.getElementById("sortLevel3Desc").disabled =
    sortLevel2.value === "0" || sortLevel2.disabled;

  if (sortLevel1.value === "0") {
    sortLevel2.value = "0";
    sortLevel3.value = "0";
  }

  if (sortLevel2.disabled) {
    sortLevel2.value = "0";
    sortLevel3.value = "0";
  }

  if (sortLevel3.disabled) {
    sortLevel3.value = "0";
  }
}

function normalizeValue(value, columnIndex) {
  const text = value.trim();

  if (columnIndex === 1 || columnIndex === 2) {
    return Number(text);
  }

  if (columnIndex === 3) {
    if (text === "—") return -Infinity;
    return Number(text.replace(",", "."));
  }

  return text.toLowerCase();
}

function createSortRules() {
  const levels = [
    { select: sortLevel1, desc: document.getElementById("sortLevel1Desc").checked },
    { select: sortLevel2, desc: document.getElementById("sortLevel2Desc").checked },
    { select: sortLevel3, desc: document.getElementById("sortLevel3Desc").checked }
  ];

  const rules = [];

  levels.forEach(level => {
    if (!level.select.disabled && level.select.value !== "0") {
      const column = Number(level.select.value) - 1;
      if (Number.isNaN(column) || column < 0 || column >= headers.length) {
        return;
      }

      rules.push({
        column,
        desc: level.desc
      });
    }
  });

  return rules;
}

function sortCurrentTable() {
  const rules = createSortRules();
  const sourceRows = baseFilteredRows.map(row => [...row]);

  if (rules.length === 0) {
    renderRows(sourceRows);
    return;
  }

  const sortedRows = sourceRows.sort((rowA, rowB) => {
    for (const rule of rules) {
      const valueA = normalizeValue(String(rowA[rule.column] ?? "—"), rule.column);
      const valueB = normalizeValue(String(rowB[rule.column] ?? "—"), rule.column);

      let compare = 0;

      if (typeof valueA === "number" && typeof valueB === "number") {
        compare = valueA - valueB;
      } else {
        compare = String(valueA).localeCompare(String(valueB), "ru");
      }

      if (compare !== 0) {
        return rule.desc ? -compare : compare;
      }
    }

    return 0;
  });

  renderRows(sortedRows);
}

function resetSortFormOnly() {
  sortForm.reset();
  fillSelect(sortLevel1, headers, "0");
  fillSelect(sortLevel2, headers, "0");
  fillSelect(sortLevel3, headers, "0");
  updateSortSelects();
}
