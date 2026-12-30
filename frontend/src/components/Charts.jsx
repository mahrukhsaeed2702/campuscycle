import {
  Bar, BarChart, CartesianGrid, LabelList, Legend, Line, LineChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { number } from "../format.js";

const axis = { tickLine: false, axisLine: false, tick: { fill: "#52625a", fontSize: 13 } };
const whole = (value) => (value === null || value === undefined ? "No data" : number(value));

/**
 * rows:  [{ x: 0, Weekend: 97, Holiday: 66 }, ...]
 * lines: [{ key: "Weekend", color: "#f47230" }, ...]
 */
export function Lines({ rows, lines, xName, tooltipName = xName, height = 300, interval, dots = false }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={rows} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} stroke="#e1e8e4" />
        <XAxis dataKey="x" tickFormatter={xName} interval={interval} minTickGap={16} {...axis} />
        <YAxis width={48} tickFormatter={whole} {...axis} />
        <Tooltip formatter={whole} labelFormatter={tooltipName} isAnimationActive={false} />
        {lines.length > 1 && <Legend verticalAlign="top" align="left" iconType="plainline" height={32}
          itemSorter={null} formatter={(text) => <span className="legend-text">{text}</span>} />}
        {lines.map((line) => (
          <Line key={line.key} dataKey={line.key} name={line.name ?? line.key} stroke={line.color}
            strokeWidth={2} dot={dots ? { r: 4, fill: line.color, strokeWidth: 0 } : false}
            activeDot={{ r: 5 }} isAnimationActive={false} />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

/** rows: [{ x: "Clear", y: 205 }, ...] */
export function Bars({ rows, color, name, xName, labels = true, height = 260 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={rows} margin={{ top: 24, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} stroke="#e1e8e4" />
        <XAxis dataKey="x" tickFormatter={xName} {...axis} />
        <YAxis width={48} tickFormatter={whole} {...axis} />
        <Tooltip formatter={whole} labelFormatter={xName} cursor={{ fill: "#eef3f0" }} isAnimationActive={false} />
        <Bar dataKey="y" name={name} fill={color} radius={[4, 4, 0, 0]} maxBarSize={72} isAnimationActive={false}>
          {labels && <LabelList dataKey="y" position="top" formatter={whole} fill="#17231e" fontSize={13} />}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
