
'use client';

import type { ChartConfig } from '@/components/ui/chart';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';

interface SocialPlatformChartProps {
  data: Array<{ platform: string; followers: number; fill: string }>;
  chartConfig: ChartConfig;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const platformConfig = payload[0].payload.platformConfig; // We'll pass this in data

    return (
      <div className="rounded-lg border bg-background p-2.5 shadow-sm bg-slate-900 text-white">
        <div className="grid grid-cols-[auto,1fr] items-center gap-1.5">
          <div className="flex flex-col">
            <span className="font-bold text-sm">
              {platformConfig?.label || label}
            </span>
            <span className="text-xs text-slate-300">
              Followers: {payload[0].value.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};


export default function SocialPlatformChart({ data, chartConfig }: SocialPlatformChartProps) {
  // Enrich data with platformConfig for the tooltip
  const enrichedData = data.map(item => ({
    ...item,
    platformConfig: chartConfig[item.platform.toLowerCase().replace(/[^a-z0-9]/gi, '')] // a key for chartConfig
  }));

  return (
    <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
      <ResponsiveContainer width="100%" height={350}>
        <BarChart data={enrichedData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="platform"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            tickFormatter={(value) => chartConfig[value.toLowerCase().replace(/[^a-z0-9]/gi, '')]?.label || value}
          />
          <YAxis tickLine={false} axisLine={false} tickMargin={8} />
          <Tooltip
            cursor={{ fill: 'hsl(var(--muted))', radius: 4 }}
            content={<CustomTooltip />}
          />
          <Bar dataKey="followers" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
