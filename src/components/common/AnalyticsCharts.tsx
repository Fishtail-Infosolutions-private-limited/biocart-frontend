"use client";

import { useEffect, useRef } from "react";
import Chart from "chart.js/auto";

interface LineChartProps {
  labels: string[];
  data: number[];
  label?: string;
  color?: string;
}

export function LineChart({
  labels,
  data,
  label = "Clicks",
  color = "#E1306C",
}: LineChartProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return;

    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, `${color}40`);
    gradient.addColorStop(1, `${color}00`);

    chartRef.current = new Chart(ctx, {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label,
            data,
            borderColor: color,
            borderWidth: 3,
            backgroundColor: gradient,
            fill: true,
            tension: 0.4,
            pointRadius: 4,
            pointBackgroundColor: color,
            pointHoverRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#1e1e2d",
            titleFont: { size: 12, weight: "bold" },
            bodyFont: { size: 12 },
            padding: 10,
            cornerRadius: 10,
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#888888", font: { size: 10 } },
          },
          y: {
            grid: { color: "#88888820" },
            ticks: { color: "#888888", font: { size: 10 } },
            beginAtZero: true,
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
    };
  }, [labels, data, label, color]);

  return <canvas ref={canvasRef} className="w-full h-full" />;
}

interface BarChartProps {
  labels: string[];
  data: number[];
  label?: string;
  colors?: string[];
}

export function BarChart({
  labels,
  data,
  label = "Clicks",
  colors = ["#E1306C", "#0095F6", "#FCAF45", "#22c55e", "#a855f7"],
}: BarChartProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return;

    chartRef.current = new Chart(ctx, {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label,
            data,
            backgroundColor: colors,
            borderRadius: 8,
            borderSkipped: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#1e1e2d",
            padding: 10,
            cornerRadius: 10,
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#888888", font: { size: 10 } },
          },
          y: {
            grid: { color: "#88888820" },
            ticks: { color: "#888888", font: { size: 10 } },
            beginAtZero: true,
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
    };
  }, [labels, data, label, colors]);

  return <canvas ref={canvasRef} className="w-full h-full" />;
}

export const CHART_COLOR_PALETTE = [
  "#3B82F6", // 0: Royal Blue
  "#10B981", // 1: Emerald Green
  "#F97316", // 2: Vibrant Orange
  "#8B5CF6", // 3: Purple
  "#EC4899", // 4: Rose Pink
  "#06B6D4", // 5: Cyan
  "#F59E0B", // 6: Amber Gold
  "#6366F1", // 7: Indigo
  "#14B8A6", // 8: Teal
  "#EF4444", // 9: Red
  "#84CC16", // 10: Lime
  "#D946EF", // 11: Fuchsia
  "#0EA5E9", // 12: Sky Blue
  "#A855F7", // 13: Violet
];

interface DoughnutChartProps {
  labels: string[];
  data: number[];
  colors?: string[];
}

export function DoughnutChart({
  labels,
  data,
  colors = CHART_COLOR_PALETTE,
}: DoughnutChartProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return;

    // Ensure enough colors for all items by repeating palette if necessary
    const assignedColors =
      colors && colors.length >= labels.length
        ? colors
        : labels.map((_, i) => CHART_COLOR_PALETTE[i % CHART_COLOR_PALETTE.length]);

    chartRef.current = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels,
        datasets: [
          {
            data,
            backgroundColor: assignedColors,
            borderColor: "transparent",
            borderWidth: 2,
            hoverOffset: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "bottom",
            labels: { color: "#888888", font: { size: 11, weight: "bold" }, padding: 15 },
          },
          tooltip: {
            backgroundColor: "#1e1e2d",
            padding: 10,
            cornerRadius: 10,
          },
        },
        cutout: "68%",
      },
    });

    return () => {
      chartRef.current?.destroy();
    };
  }, [labels, data, colors]);

  return <canvas ref={canvasRef} className="w-full h-full" />;
}
