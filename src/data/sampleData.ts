export type Datum = { id: string; label: string; value: number };

export type DataSeries = {
  id: string;
  name: string;
  color?: string;
  data: Datum[];
};

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const COLORS = ["#2563eb", "#dc2626", "#16a34a", "#ca8a04", "#9333ea", "#c2410c", "#0891b2", "#be185d"];

export function makeInitialData(n = 8): Datum[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `item-${i}`,
    label: LETTERS[i] ?? `Item ${i + 1}`,
    value: randInt(10, 90),
  }));
}

export function randomizeValues(data: Datum[]): Datum[] {
  return data.map(d => ({ ...d, value: randInt(10, 90) }));
}

export function shuffle(data: Datum[]): Datum[] {
  const copy = [...data];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function addItem(data: Datum[]): Datum[] {
  const nextIndex = data.length;
  const label = LETTERS[nextIndex] ?? `Item ${nextIndex + 1}`;
  return [
    ...data,
    { id: `item-${nextIndex}-${Date.now()}`, label, value: randInt(10, 90) },
  ];
}

export function removeItem(data: Datum[]): Datum[] {
  if (data.length <= 2) return data;
  return data.slice(0, -1);
}

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Multi-line dataset utilities
export function makeMultiLineData(seriesCount = 3, pointsPerSeries = 8): DataSeries[] {
  const seriesNames = ["Series A", "Series B", "Series C", "Series D", "Series E"];
  
  return Array.from({ length: seriesCount }, (_, seriesIndex) => ({
    id: `series-${seriesIndex}`,
    name: seriesNames[seriesIndex] || `Series ${seriesIndex + 1}`,
    color: COLORS[seriesIndex % COLORS.length],
    data: Array.from({ length: pointsPerSeries }, (_, pointIndex) => ({
      id: `item-${pointIndex}`,
      label: LETTERS[pointIndex] ?? `Point ${pointIndex + 1}`,
      value: randInt(10, 90),
    })),
  }));
}

export function randomizeMultiLineValues(datasets: DataSeries[]): DataSeries[] {
  return datasets.map(series => ({
    ...series,
    data: randomizeValues(series.data),
  }));
}

export function shuffleMultiLineData(datasets: DataSeries[]): DataSeries[] {
  return datasets.map(series => ({
    ...series,
    data: shuffle(series.data),
  }));
}

export function addPointToAllSeries(datasets: DataSeries[]): DataSeries[] {
  return datasets.map(series => ({
    ...series,
    data: addItem(series.data),
  }));
}

export function removePointFromAllSeries(datasets: DataSeries[]): DataSeries[] {
  return datasets.map(series => ({
    ...series,
    data: removeItem(series.data),
  }));
}

export function addSeries(datasets: DataSeries[]): DataSeries[] {
  const nextIndex = datasets.length;
  const pointCount = datasets[0]?.data.length || 8;
  const seriesNames = ["Series A", "Series B", "Series C", "Series D", "Series E", "Series F", "Series G"];
  
  const newSeries: DataSeries = {
    id: `series-${nextIndex}-${Date.now()}`,
    name: seriesNames[nextIndex] || `Series ${nextIndex + 1}`,
    color: COLORS[nextIndex % COLORS.length],
    data: makeInitialData(pointCount),
  };
  
  return [...datasets, newSeries];
}

export function removeSeries(datasets: DataSeries[]): DataSeries[] {
  if (datasets.length <= 1) return datasets;
  return datasets.slice(0, -1);
}