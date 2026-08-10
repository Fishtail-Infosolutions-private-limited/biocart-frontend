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

interface DoughnutChartProps {
  labels: string[];
  data: number[];
  colors?: string[];
}

export function DoughnutChart({
  labels,
  data,
  colors = ["#FF9900", "#0071DC", "#F7941E", "#0046BE", "#CC0000"],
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

    chartRef.current = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels,
        datasets: [
          {
            data,
            backgroundColor: colors,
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
