import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Investment } from '../types';
import { Spinner } from './Spinner';

interface InvestmentChartProps {
  data: any[];
  assets: { id: string; name: string; symbol: string }[];
  isLoading: boolean;
}

// Uma paleta de cores para diferenciar as linhas dos ativos no gráfico
const PALETTE = ['#3b82f6', '#10b981', '#f97316', '#8b5cf6', '#ec4899', '#ef4444', '#f59e0b', '#22c55e', '#6366f1', '#14b8a6'];

const getAssetColor = (index: number) => {
    return PALETTE[index % PALETTE.length];
};

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm p-3 border border-slate-300 dark:border-slate-600 rounded-lg shadow-lg">
        <p className="font-bold text-slate-900 dark:text-white mb-2">{label}</p>
        <ul className="space-y-1">
            {payload.sort((a:any, b:any) => b.value - a.value).map((pld: any, index: number) => (
                <li key={`item-${index}`} style={{ color: pld.color }} className="flex justify-between items-center gap-4">
                    <span className="font-semibold text-sm">{pld.name}:</span>
                    <span className="font-bold text-sm">
                        {pld.value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </span>
                </li>
            ))}
        </ul>
      </div>
    );
  }
  return null;
};

const InvestmentChart: React.FC<InvestmentChartProps> = ({ data, assets, isLoading }) => {
    
    const yAxisFormatter = (value: number) => {
        if (value === 0) return 'R$0';
        if (Math.abs(value) < 1000) return `R$${value.toFixed(0)}`;
        return `R$${new Intl.NumberFormat('pt-BR', { notation: 'compact', compactDisplay: 'short' }).format(value)}`;
    };
    
    const chartContent = () => {
        if (isLoading) {
            return (
                <div className="flex flex-col gap-4 items-center justify-center h-full">
                    <Spinner size="lg" />
                    <p className="text-slate-500">Buscando dados históricos...</p>
                </div>
            );
        }

        if (!data || data.length === 0 || assets.length === 0) {
            return (
                <div className="flex items-center justify-center h-full">
                    <p className="text-slate-500">Adicione um investimento para ver o gráfico de performance.</p>
                </div>
            );
        }

        return (
             <ResponsiveContainer>
                <LineChart data={data} margin={{ top: 5, right: 20, left: 5, bottom: 40 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(128, 128, 128, 0.2)" />
                    <XAxis
                        dataKey="x"
                        tick={{ fill: '#64748b' }}
                        tickLine={{ stroke: '#64748b' }}
                        className="text-xs"
                        interval="preserveStartEnd"
                        angle={-20}
                        textAnchor="end"
                        height={50}
                    />
                    <YAxis
                        tickFormatter={yAxisFormatter}
                        tick={{ fill: '#64748b' }}
                        tickLine={{ stroke: '#64748b' }}
                        className="text-xs"
                        width={70}
                        domain={['auto', 'auto']}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ bottom: 0, paddingTop: '10px' }} />

                    {assets.map((asset, index) => (
                        <Line
                            key={asset.id}
                            type="monotone"
                            dataKey={asset.id}
                            name={`${asset.name} (${asset.symbol.toUpperCase()})`}
                            stroke={getAssetColor(index)}
                            strokeWidth={2}
                            dot={false}
                            connectNulls={true}
                        />
                    ))}
                </LineChart>
            </ResponsiveContainer>
        );
    }

    return (
        <div style={{ width: '100%', height: 400 }}>
            {chartContent()}
        </div>
    );
};

export default InvestmentChart;
