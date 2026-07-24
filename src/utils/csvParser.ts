import Papa from 'papaparse';
import { BusinessModelCanvas, CanvasBlockId, CanvasItem, ItemColor, ItemStatus } from '../types';

// Map raw section names to CanvasBlockId
export const SECTION_NAME_MAP: Record<string, CanvasBlockId> = {
  'key propositions': 'value_propositions',
  'value propositions': 'value_propositions',
  'key partners': 'key_partners',
  'key activities': 'key_activities',
  'customer segments': 'customer_segments',
  'customer relationships': 'customer_relationships',
  'key resources': 'key_resources',
  'channels': 'channels',
  'revenue streams': 'revenue_streams',
  'cost structure': 'cost_structure',
};

// Canonical Section Titles for Strategyzer Export
export const BLOCK_TITLE_MAP: Record<CanvasBlockId, { title: string; question: string }> = {
  key_partners: {
    title: 'Key partners',
    question: 'What are your key partners to get competitive advantage?',
  },
  key_activities: {
    title: 'Key activities',
    question: 'What are the key steps to move ahead to your customers?',
  },
  key_resources: {
    title: 'Key resources',
    question: 'What resources do you need to make your idea work?',
  },
  value_propositions: {
    title: 'Key propositions',
    question: "How will you make your customers' life happier?",
  },
  customer_relationships: {
    title: 'Customer relationships',
    question: 'How often will you interact with your customers?',
  },
  channels: {
    title: 'Channels',
    question: 'How are you going to reach your customers?',
  },
  customer_segments: {
    title: 'Customer segments',
    question: 'Who are your customers? Describe your target audience in a couple of words.',
  },
  cost_structure: {
    title: 'Cost Structure',
    question: 'How much are you planning to spend on the product development and marketing for a certain period?',
  },
  revenue_streams: {
    title: 'Revenue Streams',
    question: 'How much are you planning to earn in a certain period? Compare your costs and revenues.',
  },
};

const DEFAULT_BLOCK_COLORS: Record<CanvasBlockId, ItemColor> = {
  key_partners: 'amber',
  key_activities: 'indigo',
  key_resources: 'sky',
  value_propositions: 'emerald',
  customer_relationships: 'rose',
  channels: 'amber_light',
  customer_segments: 'indigo',
  cost_structure: 'rose',
  revenue_streams: 'emerald',
};

/**
 * Parses raw Strategyzer-style CSV or generic 2D CSV string into a BusinessModelCanvas structure
 */
export function parseCSVToCanvas(csvString: string, title = 'Timesheet Automation BMC'): BusinessModelCanvas {
  const result = Papa.parse<string[]>(csvString.trim(), {
    skipEmptyLines: false,
  });

  const blocks: Record<CanvasBlockId, CanvasItem[]> = {
    key_partners: [],
    key_activities: [],
    key_resources: [],
    value_propositions: [],
    customer_relationships: [],
    channels: [],
    customer_segments: [],
    cost_structure: [],
    revenue_streams: [],
  };

  let currentBlock: CanvasBlockId | null = null;
  let sourceInfo = 'Strategyzer AG | License: CC By-SA 3.0';
  let licenseUrl = 'https://www.strategyzer.com/canvas/business-model-canvas';

  const rows = result.data || [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length === 0) continue;

    // Clean cell values
    const firstCell = (row[0] || '').trim();
    const secondCell = (row[1] || '').trim();

    // Check if source attribution row
    if (firstCell.startsWith('Source:') || firstCell.includes('Strategyzer')) {
      sourceInfo = firstCell;
      if (secondCell) licenseUrl = secondCell;
      continue;
    }

    const lowerFirst = firstCell.toLowerCase();

    // Check if this matches a section header
    if (SECTION_NAME_MAP[lowerFirst]) {
      currentBlock = SECTION_NAME_MAP[lowerFirst];
      continue;
    }

    // Skip question rows or empty row placeholders
    if (
      firstCell === '""' ||
      firstCell === '' ||
      lowerFirst.startsWith('what are') ||
      lowerFirst.startsWith('how will') ||
      lowerFirst.startsWith('who are') ||
      lowerFirst.startsWith('how often') ||
      lowerFirst.startsWith('how much')
    ) {
      continue;
    }

    // If current block is active and line has text, add item
    if (currentBlock && firstCell) {
      // Determine status from tags if present or default
      const status: ItemStatus = 'validated';
      blocks[currentBlock].push({
        id: `item-${currentBlock}-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        text: firstCell,
        status,
        color: DEFAULT_BLOCK_COLORS[currentBlock],
        tag: 'Core',
        createdAt: new Date().toISOString(),
      });
    }
  }

  return {
    id: `canvas-${Date.now()}`,
    title,
    description: 'Digital invoice automation from written hardcopy timesheets for managing agents & construction companies.',
    updatedAt: new Date().toLocaleDateString(),
    blocks,
    source: sourceInfo,
    license: licenseUrl,
    financialSettings: {
      initialWeeklyRevenue: 10000,
      growthRatePct: 20,
      directCostPct: 20,
      costBreakdown: {
        manpower: 20,
        tools: 50,
        marketing: 30,
      },
      devMarketingPct: 5,
      weeks: 12,
    },
  };
}

/**
 * Converts BusinessModelCanvas back into standard Strategyzer CSV format
 */
export function exportCanvasToCSV(canvas: BusinessModelCanvas): string {
  const rows: string[][] = [];

  const blockOrder: CanvasBlockId[] = [
    'value_propositions',
    'key_partners',
    'key_activities',
    'customer_segments',
    'customer_relationships',
    'key_resources',
    'channels',
    'revenue_streams',
    'cost_structure',
  ];

  blockOrder.forEach((blockId) => {
    const meta = BLOCK_TITLE_MAP[blockId];
    rows.push(['']);
    rows.push([meta.title]);
    rows.push([meta.question]);

    const items = canvas.blocks[blockId] || [];
    if (items.length === 0) {
      rows.push(['']);
    } else {
      items.forEach((item) => {
        rows.push([item.text]);
      });
    }
  });

  rows.push(['']);
  rows.push([
    canvas.source || 'Source: Strategyzer AG | License: CC By-SA 3.0',
    canvas.license || 'https://www.strategyzer.com/canvas/business-model-canvas',
  ]);

  return Papa.unparse(rows, {
    quotes: true, // Always quote to match Strategyzer standard format
  });
}
