
import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { ChartData } from '../types';

interface FinancialChartProps {
  data: ChartData[];
  xAxisDataKey: string;
  xAxisInterval?: number;
  xAxisTickFormatter?: (value: any) => string;
  goal?: number;
}

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const value = payload[0].value;
    const colorClass = value >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400';
    
    return (
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm p-3 border border-slate-300 dark:border-slate-600 rounded-lg shadow-lg">
        <p className="font-bold text-slate-900 dark:text-white">{label}</p>
        <p className={`text-sm font-semibold ${colorClass}`}>
          Saldo: {value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
        </p>
      </div>
    );
  }
  return null;
};


const FinancialChart: React.FC<FinancialChartProps> = ({ data, xAxisDataKey, xAxisInterval, xAxisTickFormatter, goal }) => {
  const positiveColor = '#10b981'; // Tailwind emerald-500
  const negativeColor = '#f43f5e'; // Tailwind rose-500
  const positiveColorDark = '#059669'; // Tailwind emerald-700
  const negativeColorDark = '#be123c'; // Tailwind rose-700

  const gradientInfo = useMemo(() => {
    if (!data || data.length === 0) {
      return { hasGradient: false, stroke: positiveColor, offset: 1 };
    }
    const balances = data.map(item => item.Saldo);
    const minBalance = Math.min(...balances);
    const maxBalance = Math.max(...balances);

    if (minBalance >= 0) {
      return { hasGradient: false, stroke: positiveColor, offset: 1 };
    }
    if (maxBalance <= 0) {
      return { hasGradient: false, stroke: negativeColor, offset: 0 };
    }
    
    // Calculate the zero-crossing point for the gradient
    const offset = maxBalance / (maxBalance - minBalance);
    // Clamp the offset to be between 0 and 1 to prevent gradient errors
    const clampedOffset = Math.max(0, Math.min(1, offset));

    return { hasGradient: true, stroke: 'url(#splitColor)', offset: clampedOffset };

  }, [data]);

  const yDomain = useMemo(() => {
    if (!data || data.length === 0) {
        return [0, 'auto'];
    }

    const minBalance = Math.min(...data.map(item => item.Saldo));
    
    let yMin;

    if (minBalance >= 0) {
        yMin = 0;
    } else if (minBalance > -1000) {
        yMin = -1000;
    } else if (minBalance > -10000) {
        yMin = -10000;
    } else if (minBalance > -100000) {
        yMin = -100000;
    } else if (minBalance > -1000000) {
        yMin = -1000000;
    } else if (minBalance > -1000000000) {
        yMin = -1000000000;
    } else {
        yMin = -1000000000000;
    }

    return [yMin, 'auto'];
  }, [data]);

  const yAxisFormatter = (value: number) => {
    if (Math.abs(value) < 1000) return `R$${value}`;
    return `R$${new Intl.NumberFormat('pt-BR', { notation: 'compact', compactDisplay: 'short' }).format(value)}`;
  }

  const renderDot = (props: any) => {
    const { cx, cy, payload } = props;
    if (!payload) return null;
    const color = payload.Saldo >= 0 ? positiveColor : negativeColor;
    return <circle cx={cx} cy={cy} r={4} fill={color} stroke="none" />;
  };

  const renderActiveDot = (props: any) => {
    const { cx, cy, payload } = props;
    if (!payload) return null;
    const color = payload.Saldo >= 0 ? positiveColor : negativeColor;
    const strokeColor = payload.Saldo >= 0 ? positiveColorDark : negativeColorDark;
    return <circle cx={cx} cy={cy} r={8} stroke={strokeColor} fill={color} strokeWidth={2} />;
  };

  const dynamicXAxisInterval = useMemo(() => {
    if (xAxisInterval !== undefined) return xAxisInterval;
    if (data.length > 12) return Math.floor(data.length / 12);
    return 0;
  }, [data.length, xAxisInterval]);

  return (
    <div className="w-full h-full">
      <ResponsiveContainer>
        <LineChart
          data={data}
          margin={{
            top: 5,
            right: 30,
            left: 5,
            bottom: 5,
          }}
        >
          <defs>
            {gradientInfo.hasGradient && (
              <linearGradient id="splitColor" x1="0" y1="0" x2="0" y2="1">
                <stop offset={gradientInfo.offset} stopColor={positiveColor} stopOpacity={1} />
                <stop offset={gradientInfo.offset} stopColor={negativeColor} stopOpacity={1} />
              </linearGradient>
            )}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(128, 128, 128, 0.2)" />
          <XAxis 
            dataKey={xAxisDataKey}
            interval={dynamicXAxisInterval}
            tickFormatter={xAxisTickFormatter}
            tick={{ fill: '#64748b' }} 
            tickLine={{ stroke: '#64748b' }}
            className="text-xs"
          />
          <YAxis
            domain={yDomain}
            tickFormatter={yAxisFormatter}
            tick={{ fill: '#64748b' }}
            tickLine={{ stroke: '#64748b' }}
            className="text-xs"
            width={60}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={0} stroke="#94a3b8" strokeDasharray="4 4" />
          {goal !== undefined && (
            <ReferenceLine 
                y={goal} 
                label={{ value: 'Meta', position: 'insideTopRight', fill: '#0ea5e9', dy: 10, dx: -10 }} 
                stroke="#0ea5e9" 
                strokeDasharray="4 4" 
                strokeWidth={2}
            />
          )}
          <Line 
            type="monotone" 
            dataKey="Saldo" 
            stroke={gradientInfo.stroke} 
            strokeWidth={3}
            dot={renderDot}
            activeDot={renderActiveDot}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default FinancialChart;