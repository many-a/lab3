function normalizeChartAxis(axis) {
  if (axis === "Мощность" || axis === "Объём") return axis;
  return "Название";
}

function toChartObjects(rows) {
  return rows.map(row => ({
    "Название": row[0],
    "Стоимость": row[1],
    "Мощность": row[2],
    "Объём": row[3]
  }));
}

function groupChartData(data, axis) {
  const key = normalizeChartAxis(axis);
  const grouped = new Map();

  data.forEach(item => {
    const groupKey = item[key] ?? "—";
    if (!grouped.has(groupKey)) grouped.set(groupKey, []);
    grouped.get(groupKey).push(item["Стоимость"]);
  });

  const result = [];
  grouped.forEach((costs, labelX) => {
    result.push({
      labelX,
      minCost: Math.min(...costs),
      maxCost: Math.max(...costs)
    });
  });

  if (key !== "Название") {
    result.sort((a, b) => Number(a.labelX) - Number(b.labelX));
  }

  return result;
}

function drawChart(dataRows) {
  const chartForm = document.getElementById("chartForm");
  const svgElement = document.getElementById("chartSvg");
  if (!chartForm || !svgElement || typeof d3 === "undefined") return;

  const axisInput = document.querySelector('input[name="axisX"]:checked');
  const chartTypeSelect = document.getElementById("chartType");
  const axis = axisInput ? axisInput.value : "Название";
  const chartType = chartTypeSelect ? chartTypeSelect.value : "bar";

  const objects = toChartObjects(dataRows);
  const grouped = groupChartData(objects, axis);

  const svg = d3.select("#chartSvg");
  svg.selectAll("*").remove();

  if (grouped.length === 0) {
    return;
  }

  const width = Number(svg.attr("width"));
  const height = Number(svg.attr("height"));
  const margin = { top: 30, right: 30, bottom: 130, left: 80 };

  const x = d3.scaleBand()
    .domain(grouped.map(d => String(d.labelX)))
    .range([margin.left, width - margin.right])
    .padding(0.25);

  const minY = d3.min(grouped, d => d.maxCost);
  const maxY = d3.max(grouped, d => d.maxCost);
  const pad = (maxY - minY) * 0.1 || 1000;

  const y = d3.scaleLinear()
    .domain([minY - pad, maxY + pad])
    .nice()
    .range([height - margin.bottom, margin.top]);

  svg.append("g")
    .attr("transform", `translate(0, ${height - margin.bottom})`)
    .call(d3.axisBottom(x))
    .selectAll("text")
    .style("text-anchor", "end")
    .attr("dx", "-.8em")
    .attr("dy", ".15em")
    .attr("transform", "rotate(-45)");

  svg.append("g")
    .attr("transform", `translate(${margin.left}, 0)`)
    .call(d3.axisLeft(y));

  if (chartType === "bar") {
    svg.selectAll(".bar")
      .data(grouped)
      .enter()
      .append("rect")
      .attr("class", "bar")
      .attr("x", d => x(String(d.labelX)))
      .attr("y", d => y(d.maxCost))
      .attr("width", x.bandwidth())
      .attr("height", d => y(minY - pad) - y(d.maxCost))
      .attr("fill", "#dc143c")
      .attr("opacity", 0.85);
  } else {
    svg.selectAll(".dot")
      .data(grouped)
      .enter()
      .append("circle")
      .attr("class", "dot")
      .attr("cx", d => x(String(d.labelX)) + x.bandwidth() / 2)
      .attr("cy", d => y(d.maxCost))
      .attr("r", 5)
      .attr("fill", "#dc143c");
  }
}

function updateChartFromRows(rows) {
  drawChart(rows);
}

document.addEventListener("DOMContentLoaded", () => {
  const drawBtn = document.getElementById("drawBtn");
  if (drawBtn) {
    drawBtn.addEventListener("click", () => {
      const rows = typeof baseFilteredRows !== "undefined" ? baseFilteredRows : getAllRowsData();
      drawChart(rows);
    });
  }
});
