import React, { useState } from 'react';
import { FinancialSettings } from '../types';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  TrendingUp,
  DollarSign,
  PieChart as PieIcon,
  BarChart3,
  Sliders,
  RotateCcw,
  CheckCircle,
  AlertCircle,
  Coins,
} from 'lucide-react';

interface FinancialProjectionViewProps {
  financialSettings: FinancialSettings;
  onUpdateSettings: (settings: FinancialSettings) => void;
}

export const FinancialProjectionView: React.FC<FinancialProjectionViewProps> = ({
  financialSettings,
  onUpdateSettings,
}) => {
  const [settings, setSettings] = useState<FinancialSettings>(financialSettings);

  const handleSliderChange = (key: keyof FinancialSettings, value: number) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    onUpdateSettings(updated);
  };

  const handleCostBreakdownChange = (
    subKey: keyof FinancialSettings['costBreakdown'],
    value: number
  ) => {
    const updated = {
      ...settings,
      costBreakdown: {
        ...settings.costBreakdown,
        [subKey]: value,
      },
    };
    setSettings(updated);
    onUpdateSettings(updated);
  };

  // Generate 12-week financial data projections
  const projectionData = [];
  let cumulativeRev = 0;
  let cumulativeProfit = 0;
  let currentRev = settings.initialWeeklyRevenue;

  for (let week = 1; week <= settings.weeks; week++) {
    const totalCost = currentRev * (settings.directCostPct / 100);
    const manpowerCost = totalCost * (settings.costBreakdown.manpower / 100);
    const toolsCost = totalCost * (settings.costBreakdown.tools / 100);
    const marketingCost = totalCost * (settings.costBreakdown.marketing / 100);
    const devAndMktgBudget = currentRev * (settings.devMarketingPct / 100);
    const netProfit = currentRev - totalCost - devAndMktgBudget;

    cumulativeRev += currentRev;
    cumulativeProfit += netProfit;

    projectionData.push({
      week: `Wk ${week}`,
      revenue: Math.round(currentRev),
      costs: Math.round(totalCost + devAndMktgBudget),
      netProfit: Math.round(netProfit),
      manpower: Math.round(manpowerCost),
      tools: Math.round(toolsCost),
      marketing: Math.round(marketingCost),
      devMktg: Math.round(devAndMktgBudget),
      cumulativeRev: Math.round(cumulativeRev),
      cumulativeProfit: Math.round(cumulativeProfit),
    });

    // Compound weekly growth
    currentRev *= 1 + settings.growthRatePct / 100;
  }

  const finalWeek = projectionData[projectionData.length - 1];

  // Cost breakdown for pie chart
  const costBreakdownPieData = [
    {
      name: 'Tools & Automation (50%)',
      value: Math.round((finalWeek.costs * settings.costBreakdown.tools) / 100),
      color: '#6366f1',
    },
    {
      name: 'Manpower & Verification (20%)',
      value: Math.round((finalWeek.costs * settings.costBreakdown.manpower) / 100),
      color: '#f59e0b',
    },
    {
      name: 'Marketing & Acquisition (30%)',
      value: Math.round((finalWeek.costs * settings.costBreakdown.marketing) / 100),
      color: '#ec4899',
    },
    {
      name: 'Product Dev Budget (5% rev)',
      value: Math.round(finalWeek.devMktg),
      color: '#10b981',
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Financial Overview Header */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                Unit Economics Model
              </span>
              <span className="text-[11px] text-slate-400 font-mono">CSV-Derived Data</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 mt-1">
              Financial & Revenue Growth Engine
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-2xl mt-1">
              Based on the canvas input: Initial $10,000 target in Week 1, 20% weekly growth trajectory, 20% direct cost ratio (20% manpower, 50% tools, 30% marketing), and 5% reinvested into product dev & marketing.
            </p>
          </div>

          <button
            onClick={() => {
              const reset = {
                initialWeeklyRevenue: 10000,
                growthRatePct: 20,
                directCostPct: 20,
                costBreakdown: { manpower: 20, tools: 50, marketing: 30 },
                devMarketingPct: 5,
                weeks: 12,
              };
              setSettings(reset);
              onUpdateSettings(reset);
            }}
            className="inline-flex items-center space-x-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-medium border border-slate-200 shadow-2xs transition-colors self-start md:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span>Reset CSV Baseline</span>
          </button>
        </div>

        {/* Highlight KPI Cards - Clean Minimalism theme */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-1">12-Week Total Revenue</span>
            <span className="text-2xl font-semibold tracking-tight text-slate-900 block">
              ${cumulativeRev.toLocaleString()}
            </span>
            <span className="text-[11px] text-emerald-600 font-medium mt-1 block">
              +{settings.growthRatePct}% weekly compounding
            </span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Week 12 Run Rate</span>
            <span className="text-2xl font-semibold tracking-tight text-slate-900 block font-mono">
              ${finalWeek.revenue.toLocaleString()}/wk
            </span>
            <span className="text-[11px] text-slate-500 mt-1 block">
              Starts at ${settings.initialWeeklyRevenue.toLocaleString()}
            </span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Net Margin Ratio</span>
            <span className="text-2xl font-semibold tracking-tight text-slate-900 block">
              {100 - settings.directCostPct - settings.devMarketingPct}%
            </span>
            <span className="text-[11px] text-slate-500 mt-1 block">
              Low overhead leverage
            </span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Cumulative Profit</span>
            <span className="text-2xl font-semibold tracking-tight text-slate-900 block font-mono">
              ${cumulativeProfit.toLocaleString()}
            </span>
            <span className="text-[11px] text-slate-500 mt-1 block">
              Net retained cashflow
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Controls & Chart Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sliders / Scenario Modeler Panel */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-5 lg:col-span-1">
          <div className="flex items-center space-x-2 pb-2 border-b border-slate-100">
            <Sliders className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-slate-900 text-sm">Interactive Growth Simulator</h3>
          </div>

          {/* Slider 1: Initial Revenue */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>Week 1 Target Revenue</span>
              <span className="text-indigo-600 font-bold">${settings.initialWeeklyRevenue.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="1000"
              max="50000"
              step="1000"
              value={settings.initialWeeklyRevenue}
              onChange={(e) => handleSliderChange('initialWeeklyRevenue', Number(e.target.value))}
              className="w-full accent-indigo-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
            />
            <p className="text-[11px] text-slate-400">Default CSV target: $10,000</p>
          </div>

          {/* Slider 2: Weekly Growth Rate */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>Weekly Growth Rate</span>
              <span className="text-emerald-600 font-bold">{settings.growthRatePct}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              step="1"
              value={settings.growthRatePct}
              onChange={(e) => handleSliderChange('growthRatePct', Number(e.target.value))}
              className="w-full accent-emerald-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
            />
            <p className="text-[11px] text-slate-400">Default CSV growth projection: 20% per week</p>
          </div>

          {/* Slider 3: Direct Cost % */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>Cost of Revenue (% of Rev)</span>
              <span className="text-rose-600 font-bold">{settings.directCostPct}%</span>
            </div>
            <input
              type="range"
              min="5"
              max="50"
              step="1"
              value={settings.directCostPct}
              onChange={(e) => handleSliderChange('directCostPct', Number(e.target.value))}
              className="w-full accent-rose-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
            />
            <p className="text-[11px] text-slate-400">Default CSV rule: Cost 20% of revenue (cap 50%)</p>
          </div>

          {/* Slider 4: Dev & Marketing Reinvestment */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>Product Dev & Marketing Spend</span>
              <span className="text-amber-600 font-bold">{settings.devMarketingPct}%</span>
            </div>
            <input
              type="range"
              min="1"
              max="20"
              step="1"
              value={settings.devMarketingPct}
              onChange={(e) => handleSliderChange('devMarketingPct', Number(e.target.value))}
              className="w-full accent-amber-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
            />
            <p className="text-[11px] text-slate-400">Default CSV rule: 5% of revenue</p>
          </div>

          {/* Slider 5: Projection Horizon Weeks */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>Timeframe Horizon</span>
              <span className="text-slate-900 font-bold">{settings.weeks} Weeks</span>
            </div>
            <input
              type="range"
              min="4"
              max="26"
              step="1"
              value={settings.weeks}
              onChange={(e) => handleSliderChange('weeks', Number(e.target.value))}
              className="w-full accent-slate-800 h-2 bg-slate-100 rounded-lg cursor-pointer"
            />
          </div>

          {/* Validation Checklist against CSV claims */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
            <span className="font-bold text-slate-800 block">CSV Constraints Check:</span>
            <div className="flex items-center gap-1.5 text-slate-700">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Target initial $10k weekly revenue</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-700">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>20% weekly growth target</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-700">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Cost ratio strictly under 50% max cap</span>
            </div>
          </div>
        </div>

        {/* Charts Panel */}
        <div className="lg:col-span-2 space-y-6">
          {/* Revenue & Profit Growth Chart */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Weekly Revenue & Net Profit Trajectory</h3>
                <p className="text-xs text-slate-500">Compounded projection over {settings.weeks} weeks</p>
              </div>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded border border-emerald-200">
                Weekly +{settings.growthRatePct}%
              </span>
            </div>

            <div className="h-[280px] w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={projectionData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    formatter={(val: number) => [`$${val.toLocaleString()}`, '']}
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '10px', color: '#fff', fontSize: '12px' }}
                  />
                  <Area type="monotone" dataKey="revenue" name="Weekly Revenue" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRev)" />
                  <Area type="monotone" dataKey="netProfit" name="Net Profit" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorProfit)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Cost Allocation Donut + Cumulative Growth Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Cost Allocation Breakdown */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-2">
              <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                <PieIcon className="w-4 h-4 text-indigo-600" />
                <span>Cost Allocation Structure</span>
              </h4>
              <p className="text-[11px] text-slate-500">Breakdown from CSV specifications</p>

              <div className="h-[180px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={costBreakdownPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {costBreakdownPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: number) => `$${v.toLocaleString()}`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-1 text-[11px] text-slate-600">
                <div className="flex justify-between">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-indigo-500 inline-block"/> Tools & Automation:</span>
                  <strong className="text-slate-800">50% of cost</strong>
                </div>
                <div className="flex justify-between">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500 inline-block"/> Manpower Verification:</span>
                  <strong className="text-slate-800">20% of cost</strong>
                </div>
                <div className="flex justify-between">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-pink-500 inline-block"/> Marketing & Outreach:</span>
                  <strong className="text-slate-800">30% of cost</strong>
                </div>
              </div>
            </div>

            {/* Cumulative Profit Run */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-2">
              <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-emerald-600" />
                <span>Cumulative Profit Accumulation</span>
              </h4>
              <p className="text-[11px] text-slate-500">Retained earnings trajectory</p>

              <div className="h-[210px] w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={projectionData.slice(0, 8)}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="week" tick={{ fontSize: 10, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 10, fill: '#64748b' }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                    <Tooltip formatter={(v: number) => `$${v.toLocaleString()}`} />
                    <Bar dataKey="cumulativeProfit" name="Cumulative Profit" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Financial Table Breakdown */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Weekly Financial Breakdown Table</h3>
            <p className="text-xs text-slate-500">Detailed numerical model for investor review</p>
          </div>
          <span className="text-xs font-semibold text-slate-600">First {settings.weeks} Weeks</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-100 text-slate-900 uppercase text-[10px] tracking-wider font-semibold">
              <tr>
                <th className="py-2.5 px-3">Week</th>
                <th className="py-2.5 px-3">Gross Revenue</th>
                <th className="py-2.5 px-3">Direct Costs ({settings.directCostPct}%)</th>
                <th className="py-2.5 px-3">Dev & Mktg ({settings.devMarketingPct}%)</th>
                <th className="py-2.5 px-3">Net Profit</th>
                <th className="py-2.5 px-3">Cum. Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {projectionData.map((row) => (
                <tr key={row.week} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2 px-3 font-bold text-slate-900">{row.week}</td>
                  <td className="py-2 px-3 font-semibold text-indigo-700">${row.revenue.toLocaleString()}</td>
                  <td className="py-2 px-3 text-rose-600">${row.costs.toLocaleString()}</td>
                  <td className="py-2 px-3 text-amber-600">${row.devMktg.toLocaleString()}</td>
                  <td className="py-2 px-3 font-bold text-emerald-700">${row.netProfit.toLocaleString()}</td>
                  <td className="py-2 px-3 font-bold text-slate-900">${row.cumulativeProfit.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
