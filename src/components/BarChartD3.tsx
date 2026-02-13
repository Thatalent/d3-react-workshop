import * as d3 from "d3";
import { useEffect, useMemo, useRef } from "react";
import type { Datum } from "../data/sampleData";

type Props = {
  data: Datum[];
  width: number;
  height: number;
};

export function BarChartD3({ data, width, height }: Props) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  const margin = useMemo(
    () => ({ top: 20, right: 20, bottom: 40, left: 48 }),
    []
  );

  const innerW = Math.max(0, width - margin.left - margin.right);
  const innerH = Math.max(0, height - margin.top - margin.bottom);

  useEffect(() => {
    if (!svgRef.current) return;
    if (innerW === 0 || innerH === 0) return;

    const svg = d3.select(svgRef.current);

    // --- 1) Base groups (stable targets) ---
    // Create once, then reuse by selecting by class.
    // Using .join ensures idempotent "create if missing".
    svg
      .selectAll("g.frame")
      .data([null])
      .join("g")
      .attr("class", "frame")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const frame = svg.select<SVGGElement>("g.frame");

    frame.selectAll("g.plot").data([null]).join("g").attr("class", "plot");
    frame
      .selectAll("g.x-axis")
      .data([null])
      .join("g")
      .attr("class", "x-axis")
      .attr("transform", `translate(0,${innerH})`);

    frame.selectAll("g.y-axis").data([null]).join("g").attr("class", "y-axis");

    // --- 2) Scales ---
    const x = d3
      .scaleBand<string>()
      .domain(data.map(d => d.id))
      .range([0, innerW])
      .padding(0.18);

    const y = d3
      .scaleLinear()
      .domain([0, d3.max(data, d => d.value) ?? 0])
      .nice()
      .range([innerH, 0]);

    const maxValue = d3.max(data, d => d.value) ?? 0;
    const meanValue = d3.mean(data, d => d.value) ?? 0;
    const [minValue, maxFromExtent] = d3.extent(data, d => d.value) as [number, number];

    // --- 3) One transition timeline for sync ---
    const t = svg.transition().duration(700).ease(d3.easeCubicOut);

    // --- 4) Axes (sync with the same t) ---
    frame.select<SVGGElement>("g.x-axis").transition(t).call(
      d3
        .axisBottom(x)
        .tickFormat((id: any) => {
          const found = data.find(d => d.id === id);
          return found ? found.label : "";
        })
        .tickSizeOuter(0)
    );

    frame.select<SVGGElement>("g.y-axis").transition(t).call(d3.axisLeft(y).ticks(5));

    // --- 5) Bars: data join ---
    const plot = frame.select<SVGGElement>("g.plot");

    const bars = plot
      .selectAll<SVGRectElement, Datum>("rect.bar")
      .data(data, (d: any) => d.id);

    // EXIT: shrink to baseline then remove
    bars
      .exit()
      .transition(t)
      .attr("y", innerH)
      .attr("height", 0)
      .style("opacity", 0)
      .remove();

    // ENTER: start at baseline (y=innerH, height=0)
    const barsEnter = bars
      .enter()
      .append("rect")
      .attr("class", "bar")
      .attr("x", d => x(d.id) ?? 0)
      .attr("width", x.bandwidth())
      .attr("y", innerH)
      .attr("height", 0)
      .attr("rx", 6);

    // UPDATE + ENTER merged: animate to new geometry
    barsEnter
      .merge(bars as any)
      .transition(t)
      .attr("x", d => x(d.id) ?? 0)
      .attr("width", x.bandwidth())
      .attr("y", d => y(d.value))
      .attr("height", d => innerH - y(d.value))
      .style("opacity", 1);

    // --- 6) Labels (optional but great to show synced updates) ---
    const labels = plot
      .selectAll<SVGTextElement, Datum>("text.value")
      .data(data, (d: any) => d.id);

    labels
      .exit()
      .transition(t)
      .attr("y", innerH)
      .style("opacity", 0)
      .remove();

    const labelsEnter = labels
      .enter()
      .append("text")
      .attr("class", "value")
      .attr("text-anchor", "middle")
      .attr("x", d => (x(d.id) ?? 0) + x.bandwidth() / 2)
      .attr("y", innerH)
      .style("opacity", 0)
      .text(d => d.value);

    labelsEnter
      .merge(labels as any)
      .transition(t)
      .attr("x", d => (x(d.id) ?? 0) + x.bandwidth() / 2)
      .attr("y", d => y(d.value) - 8)
      .style("opacity", 1)
      .tween("text", function (d) {
        // Smooth number updates (teaches “animations synced to data” nicely)
        const node = this as SVGTextElement;
        const start = Number(node.textContent ?? "0");
        const i = d3.interpolateNumber(start, d.value);
        return (u: number) => {
          node.textContent = Math.round(i(u)).toString();
        };
      });

      const color = d3
      .scaleSequential(d3.interpolateBlues)
      .domain([0, maxValue]);

    // --- 7) Styling directly in D3 for workshop simplicity ---
    plot.selectAll<SVGRectElement, Datum>("rect.bar").attr("fill",  d => color(d.value));
  }, [data, innerW, innerH, margin]);

  return (
    <svg
      ref={svgRef}
      width={width}
      height={height}
      style={{ color: "#2563eb", background: "white", borderRadius: 12 }}
    />
  );
}