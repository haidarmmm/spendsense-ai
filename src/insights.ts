// Adapted from the SpendSense AI Phase 5 Worker. No infrastructure or provider credentials.
type ExpenseRow = { description: string; minor: number; currency: string; date: string; category: string };
type Budget = { currency: string; monthly_minor: number };
const normalizeDescription=(s:string)=>s.normalize("NFKC").trim().replace(/\s+/g," ").toLowerCase();
function uaeDay(){return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Dubai",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date())}
function monthAt(today:string,offset:number){let d=new Date(today.slice(0,7)+"-01T00:00:00Z");d.setUTCMonth(d.getUTCMonth()+offset);return d.toISOString().slice(0,7)}
export function analyzeExpenses(input: ExpenseRow[], budgets: Budget[], today=uaeDay()) {
 const validDate = (d: string) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0,10) === d;
 if (!validDate(today)) throw new TypeError("Invalid analysis date");
 if (!Array.isArray(input) || input.length > 5000 || !Array.isArray(budgets)) throw new RangeError("Expected at most 5000 records");
 const validCurrency = (c: string) => typeof c === "string" && /^[A-Z]{3}$/.test(c);
 const validMinor = (n: number) => Number.isSafeInteger(n) && n > 0 && n <= 100000000000;
 if (input.some(x => !x || !validDate(x.date) || !validCurrency(x.currency) || !validMinor(x.minor) || typeof x.description !== "string" || typeof x.category !== "string")) throw new TypeError("Invalid expense");
 if (budgets.some(b => !b || !validCurrency(b.currency) || !validMinor(b.monthly_minor)) || new Set(budgets.map(b => b.currency)).size !== budgets.length) throw new TypeError("Invalid budget");
 const month=monthAt(today,0),previous=monthAt(today,-1),start=monthAt(today,-6)+"-01";
 const rows=input.filter(x=>x.date>=start&&x.date<=today);
 const allCurrencies=[...new Set([...rows.map(x=>x.currency),...budgets.map(x=>x.currency)])];
 const breakdown=allCurrencies.map(c=>{
  const records=rows.filter(x=>x.currency===c), current=records.filter(x=>x.date.startsWith(month)),prior=records.filter(x=>x.date.startsWith(previous));
  const total=(a:ExpenseRow[])=>a.reduce((n,x)=>n+x.minor,0),currentMinor=total(current),priorMinor=total(prior);
  const bycat=new Map<string,number>();for(const x of current)bycat.set(x.category,(bycat.get(x.category)||0)+x.minor);
  const categoryTotals=[...bycat].map(([category,total_minor])=>({category,total_minor})).sort((a,b)=>b.total_minor-a.total_minor);
  const budget=budgets.find(x=>x.currency===c)?.monthly_minor??null;
  const window=[-1,-2,-3].map(i=>records.filter(x=>x.date.startsWith(monthAt(today,i))));
  // Only produce a baseline when each of 3 completed months has entries.
  const forecast=window.every(x=>x.length)?Math.round(window.reduce((n,x)=>n+total(x),0)/3):null;
  const lastDay=Number(today.slice(8)),priorComparable=prior.filter(x=>Number(x.date.slice(8))<=lastDay),priorComparableTotal=total(priorComparable);
  const groups=new Map<string,ExpenseRow[]>();for(const x of records){const k=normalizeDescription(x.description);const a=groups.get(k)||[];a.push(x);groups.set(k,a)}
  const recurring=[];for(const a of groups.values()){
   const monthly=new Map<string,ExpenseRow[]>();for(const x of a){const m=x.date.slice(0,7),list=monthly.get(m)||[];list.push(x);monthly.set(m,list)}
   const months=[...monthly.keys()].sort();const last=months.slice(-3);if(last.length<3||!last.every((m,i)=>i===0||monthAt(m+"-01",-1)===last[i-1])||!last.every(m=>monthly.get(m)!.length===1))continue;
   const matches=last.map(m=>monthly.get(m)![0]),amounts=matches.map(x=>x.minor),avg=Math.round(amounts.reduce((n,v)=>n+v,0)/3);
   if(Math.max(...amounts)-Math.min(...amounts)>avg*.15||last[2]<previous)continue;
   const days=matches.map(x=>Number(x.date.slice(8)));if(Math.max(...days)-Math.min(...days)>8)continue;
   recurring.push({description:matches[2].description,estimated_monthly_minor:avg,observed_months:last});
  }
  const historicByCat=new Map<string,number[]>();for(const y of records){if(y.date>=month+"-01")continue;const a=historicByCat.get(y.category)||[];a.push(y.minor);historicByCat.set(y.category,a)}for(const a of historicByCat.values())a.sort((a,b)=>a-b);
  const unusual=[];for(const x of current){const history=historicByCat.get(x.category)||[];if(history.length<5)continue;const middle=Math.floor(history.length/2),median=history.length%2?history[middle]:(history[middle-1]+history[middle])/2;if(x.minor>=3*median&&x.minor>median)unusual.push({description:x.description,minor:x.minor,date:x.date,category:x.category,typical_minor:Math.round(median)})}
  return {currency:c,current_minor:currentMinor,previous_full_minor:priorMinor,previous_comparable_minor:priorComparableTotal,change_percent:priorComparableTotal>0?Math.round((currentMinor/priorComparableTotal-1)*100):null,current_count:current.length,categories:categoryTotals,budget_minor:budget,budget_percent:budget?Math.round(currentMinor/budget*100):null,budget_alert:budget&&currentMinor>=budget?"over":budget&&currentMinor>=budget*.8?"near":null,forecast_minor:forecast,recurring:recurring.slice(0,20),unusual:unusual.sort((a,b)=>b.minor-a.minor).slice(0,10)};
 });
 return {as_of:today,month,previous_month:previous,history_start:start,breakdown};
}
export function questionIntent(question:string){
 const q=question.toLowerCase();
 if(/subscription|recurring|اشتراك|اشتراكات|متكرر|دوري/.test(q))return "recurring";
 if(/unusual|anomal|unexpect|غير معتاد|شاذ|غريب/.test(q))return "unusual";
 if(/forecast|predict|next month|توقع|الشهر القادم/.test(q))return "forecast";
 if(/budget|limit|ميزاني|حد الإنفاق/.test(q))return "budget";
 if(/recommend|save money|reduce|saving|وفر|توفير|خفض|نصيح/.test(q))return "recommendations";
 if(/last month|compar|increase|why|مقارن|الشهر الماضي|لماذا|زيادة/.test(q))return "comparison";
 if(/category|restaurant|food|transport|grocer|shopping|فئة|مطاعم|طعام|مواصلات|بقالة|تسوق/.test(q))return "category";
 if(/spend|spent|expense|total|مصروف|أنفق|انفق|صرف|إجمالي|اجمالي/.test(q))return "overview";
 return null;
}
