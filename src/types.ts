export type CanvasBlockId =
  | 'key_partners'
  | 'key_activities'
  | 'key_resources'
  | 'value_propositions'
  | 'customer_relationships'
  | 'channels'
  | 'customer_segments'
  | 'cost_structure'
  | 'revenue_streams';

export type ItemStatus = 'validated' | 'in_progress' | 'draft';

export type ItemColor = 'amber' | 'emerald' | 'sky' | 'indigo' | 'rose' | 'amber_light' | 'slate';

export interface CanvasItem {
  id: string;
  text: string;
  status: ItemStatus;
  tag?: string;
  color?: ItemColor;
  owner?: string;
  notes?: string;
  createdAt?: string;
}

export interface CanvasBlockMeta {
  id: CanvasBlockId;
  title: string;
  question: string;
  icon: string;
  gridArea: string;
  accentColor: string;
}

export interface FinancialSettings {
  initialWeeklyRevenue: number;
  growthRatePct: number;
  directCostPct: number;
  costBreakdown: {
    manpower: number; // percentage of total cost (e.g. 20)
    tools: number;    // percentage of total cost (e.g. 50)
    marketing: number;// percentage of total cost (e.g. 30)
  };
  devMarketingPct: number; // 5% of revenue for product dev & marketing
  weeks: number;
}

export interface BusinessModelCanvas {
  id: string;
  title: string;
  description: string;
  updatedAt: string;
  blocks: Record<CanvasBlockId, CanvasItem[]>;
  source?: string;
  license?: string;
  financialSettings: FinancialSettings;
}

export interface AIAnalysisResult {
  swot?: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
  valuePropFeedback?: string;
  riskFactors?: Array<{
    risk: string;
    impact: 'High' | 'Medium' | 'Low';
    mitigation: string;
  }>;
  pitchScript?: string;
  growthAdvice?: string[];
  actionItems?: string[];
  investorPitch?: string;
  customerPitch?: string;
  partnerPitch?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}
