import { analyzeExpenses, questionIntent } from './src/insights.ts';
const records = [
  {description:'Demo subscription',minor:2500,currency:'AED',date:'2026-10-05',category:'Entertainment'},
  {description:'Demo subscription',minor:2500,currency:'AED',date:'2026-11-05',category:'Entertainment'},
  {description:'Demo subscription',minor:2500,currency:'AED',date:'2026-12-05',category:'Entertainment'},
  {description:'Demo groceries',minor:8000,currency:'AED',date:'2026-12-10',category:'Groceries'},
  {description:'Demo meal',minor:1500,currency:'USD',date:'2026-12-10',category:'Food & Dining'}
];
console.log(JSON.stringify({intent:questionIntent('Show my budget'),...analyzeExpenses(records,[{currency:'AED',monthly_minor:12000}],'2026-12-24')},null,2));
