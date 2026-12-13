"use client";
import { useLayoutEffect, useRef } from "react";
import { init, use } from "echarts/core";
import { BarChart } from "echarts/charts";
import { GridComponent } from "echarts/components";
import { SVGRenderer } from "echarts/renderers";
import styles from "./Study.module.css";

use([BarChart, GridComponent, SVGRenderer]);

// These bars are the visual layer. The sibling buttons carry the values,
// pressed state, keyboard focus and per-measurement explanations.
export default function Telemetry({ rows, max, selected, quiet }) {
  const host = useRef(null),
    api = useRef(null);
  useLayoutEffect(() => {
    const element = host.current;
    const chart = init(element, null, { renderer: "svg" });
    api.current = chart;
    chart.setOption({
      animation: !quiet,
      grid: { left: 0, right: 0, top: 0, bottom: 0 },
      xAxis: { type: "value", show: false, min: 0, max },
      yAxis: {
        type: "category",
        inverse: true,
        show: false,
        data: rows.map((r) => r[0]),
      },
      series: [
        {
          type: "bar",
          silent: true,
          barWidth: 9,
          showBackground: true,
          backgroundStyle: { color: "#161B22" },
          itemStyle: { color: "#8B949E" },
          emphasis: { itemStyle: { color: "#2536F6" } },
          data: rows.map((r) => r[1]),
          animationDuration: 500,
          animationDelay: (i) => i * 65,
          animationEasing: "cubicOut",
          animationDurationUpdate: 0,
        },
      ],
    });
    const observer = new ResizeObserver(() =>
      chart.resize({ animation: { duration: 0 } }),
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      chart.dispose();
      api.current = null;
    };
  }, [rows, max, quiet]);
  useLayoutEffect(() => {
    api.current.dispatchAction({ type: "downplay", seriesIndex: 0 });
    api.current.dispatchAction({
      type: "highlight",
      seriesIndex: 0,
      dataIndex: selected,
    });
  }, [selected, rows, max, quiet]);
  return <div className={styles.plot} aria-hidden="true" ref={host} />;
}
