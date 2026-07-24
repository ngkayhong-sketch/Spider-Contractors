import { BusinessModelCanvas } from '../types';
import { parseCSVToCanvas } from '../utils/csvParser';
import { RAW_INITIAL_CSV } from './rawCSV';

export const INITIAL_CANVAS_DATA: BusinessModelCanvas = parseCSVToCanvas(
  RAW_INITIAL_CSV,
  'Timesheet Automation Strategy'
);
