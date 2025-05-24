
'use client';

import type { ChartConfig } from '@/components/ui/chart';
import {
  Line,
  LineChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Area,
} from 'recharts';
import {
  ChartContainer,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface EngagementRateChartProps {
  data: Array<{ platform: string; rate: number }>;
  chartConfig: ChartConfig;
}

const CustomEngagementTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="rounded-lg border bg-popover p-2.5 text-popover-foreground shadow-sm">
        <div className="grid grid-cols-1 gap-1.5">
          <p className="text-sm font-bold">{label}</p>
          <p className="text-xs text-muted-foreground">
            Engagement: {payload[0].value}%
          </p>
        </div>
      </div>
    );
  }
  return null;
};

export default function EngagementRateChart({ data, chartConfig }: EngagementRateChartProps) {
  return (
    <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
      <ResponsiveContainer width="100%" height={300}>
        <LineChart
          data={data}
          margin={{
            top: 5,
            right: 20,
            left: -10, // Adjust to make Y-axis labels fit
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="platform"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            // tickFormatter={(value) => chartConfig[value.toLowerCase().replace(/[^a-z0-9]/gi, '')]?.label || value}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            tickFormatter={(value) => `${value}%`}
            domain={[0, 'dataMax + 2']} // Add some padding to the top
          />
          <Tooltip content={<CustomEngagementTooltip />} cursor={{ stroke: 'hsl(var(--foreground))', strokeWidth: 1, strokeDasharray: '3 3' }} />
          <defs>
            <linearGradient id="fillEngagement" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="5%"
                stopColor="var(--color-engagementRate)"
                stopOpacity={0.4}
              />
              <stop
                offset="95%"
                stopColor="var(--color-engagementRate)"
                stopOpacity={0.1}
              />
            </linearGradient>
          </defs>
          <Area
            dataKey="rate"
            type="monotone"
            fill="url(#fillEngagement)"
            fillOpacity={1} // Opacity is handled by the gradient
            stroke="none"
            stackId="a"
          />
          <Line
            dataKey="rate"
            type="monotone"
            stroke="var(--color-engagementRate)"
            strokeWidth={2}
            dot={{
              r: 4,
              fill: "var(--color-engagementRate)",
              stroke: "hsl(var(--background))",
              strokeWidth: 2,
            }}
            activeDot={{
                r: 6,
                fill: "var(--color-engagementRate)",
                stroke: "hsl(var(--background))",
                strokeWidth: 2,
            }}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
