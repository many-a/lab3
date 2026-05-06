const filterForm = document.getElementById("filterForm");
const sortForm = document.getElementById("sortForm");

const filterBtn = document.getElementById("filterBtn");
const resetFilterBtn = document.getElementById("resetFilterBtn");

const sortBtn = document.getElementById("sortBtn");
const resetSortBtn = document.getElementById("resetSortBtn");
const toggleTableBtn = document.getElementById("toggleTableBtn");
const carsTable = document.getElementById("carsTable");

const sortLevel1 = document.getElementById("sortLevel1");
const sortLevel2 = document.getElementById("sortLevel2");
const sortLevel3 = document.getElementById("sortLevel3");

let currentFilteredRows = [];
let baseFilteredRows = [];

filterBtn.onclick = applyFilter;
resetFilterBtn.onclick = resetFilter;

sortBtn.onclick = sortCurrentTable;

sortLevel1.addEventListener("change", updateSortSelects);
sortLevel2.addEventListener("change", updateSortSelects);
sortLevel3.addEventListener("change", updateSortSelects);

resetSortBtn.onclick = () => {
  resetSortFormOnly();
  renderRows(baseFilteredRows);
};

if (toggleTableBtn && carsTable) {
  toggleTableBtn.onclick = () => {
    const isHidden = carsTable.style.display === "none";
    carsTable.style.display = isHidden ? "table" : "none";
    toggleTableBtn.value = isHidden ? "Скрыть таблицу" : "Показать таблицу";
  };
}

currentFilteredRows = getAllRowsData();
baseFilteredRows = currentFilteredRows.map(c => [...c]);

resetSortFormOnly();

renderRows(currentFilteredRows);
