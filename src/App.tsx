import { useMemo, useState } from "react";
import "./App.css";
import { BarChartD3 } from "./components/BarChartD3";
import {
  addItem,
  makeInitialData,
  randomizeValues,
  removeItem,
  shuffle,
  type Datum,
} from "./data/sampleData";
import { useResizeObserver } from "./hooks/useResizeObserver";

export default function App() {
  const [data, setData] = useState<Datum[]>(() => makeInitialData(8));
  const { setNode, rect } = useResizeObserver<HTMLDivElement>();

  const w = Math.floor(rect?.width ?? 900);
  const h = 420;

  const canRender = useMemo(() => w > 50, [w]);

  return (
    <div style={{ padding: 20, fontFamily: "system-ui, sans-serif" }}>
      <h1 style={{ margin: "0 0 8px" }}>D3 + React Workshop: Bar Updates</h1>
      <p style={{ marginTop: 0, color: "#555" }}>
        Use the buttons to trigger data changes. Watch the bars/axes/labels stay in sync.
      </p>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
        <button onClick={() => setData(d => randomizeValues(d))}>Randomize values</button>
        <button onClick={() => setData(d => shuffle(d))}>Shuffle order</button>
        <button onClick={() => setData(d => addItem(d))}>Add item</button>
        <button onClick={() => setData(d => removeItem(d))}>Remove item</button>
        <button onClick={() => setData(() => makeInitialData(8))}>Reset</button>
      </div>

      <div ref={setNode} style={{ width: "100%", maxWidth: 960 }}>
        {canRender ? <BarChartD3 data={data} width={w} height={h} /> : null}
      </div>
    </div>
  );
}