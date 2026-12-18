/* Scoring definitions. See README for instrument sources and licensing. */
const numeric = (min, max) => Array.from({length:max-min+1}, (_,i) => ({value:min+i,label:String(min+i)}));
const yesNo = [{value:1,label:'Yes'},{value:0,label:'No'}];
const psqAnswers = [...yesNo,{value:'unknown',label:"Don't know / missing"}];
const sum = values => values.reduce((a,b)=>a+b,0);
const result = (score, interpretation, tone='neutral') => ({score,interpretation,tone});
const definitions = {
  nose: {
    name:'NOSE', full:'Nasal Obstruction Symptom Evaluation', group:'Rhinology', options:numeric(0,4),
    prompt:'Rate each problem over the past month.',
    anchors:['0 No problem','1 Very mild','2 Moderate','3 Fairly bad','4 Severe'],
    questions:['Nasal congestion or stuffiness','Nasal blockage or obstruction','Trouble breathing through your nose','Trouble sleeping','Unable to get enough air through your nose during exercise or exertion'],
    source:'https://doi.org/10.1001/jamafacial.2013.344',
    calculate:a=>{const s=sum(a)*5;return result(s+' / 100',s===0?'No reported nasal obstruction':s<=25?'Mild nasal obstruction':s<=50?'Moderate nasal obstruction':s<=75?'Severe nasal obstruction':'Extreme nasal obstruction',s===0?'low':s<=50?'neutral':'high')}
  },
  epworth:{
    name:'Epworth', full:'Epworth Sleepiness Scale', group:'Sleep', options:numeric(0,3),
    prompt:'Rate the likelihood of dozing, rather than simply feeling tired, in your usual daily life.',
    anchors:['0 Never','1 Slight chance','2 Moderate chance','3 High chance'],
    questions:['Sitting and reading','Watching TV','Sitting inactive in a public place (e.g. a theatre or meeting)','As a passenger in a car for an hour without a break','Lying down to rest in the afternoon when circumstances permit','Sitting and talking to someone','Sitting quietly after a lunch without alcohol','In a car, while stopped for a few minutes in traffic'],
    source:'https://www.asthmaandlung.org.uk/conditions/obstructive-sleep-apnoea-osa/epworth-sleepiness-scale',
    calculate:a=>{const s=sum(a);return result(s+' / 24',s<=10?'Within normal daytime sleepiness range':s<=12?'Mild excessive daytime sleepiness':s<=15?'Moderate excessive daytime sleepiness':'Severe excessive daytime sleepiness',s<=10?'low':s<=15?'neutral':'high')}
  },
  stopbang:{
    name:'STOP-Bang', full:'STOP-Bang Questionnaire', group:'Sleep', options:yesNo,
    prompt:'Adult OSA screening. Use the updated STOP-Bang criteria.',
    questions:['Do you snore loudly (louder than talking or audible through closed doors)?','Do you often feel tired, fatigued or sleepy during the daytime?','Has anyone seen you stop breathing, choke or gasp during sleep?','Do you have or are you being treated for high blood pressure?','Is your BMI greater than 35 kg/m²?','Are you older than 50 years?','Large neck circumference: at least 43 cm in men or 41 cm in women?','Are you male?'],
    source:'https://www.stopbang.ca/translation/pdf/caeng.pdf',
    calculate:a=>{const s=sum(a);const high=s>=5||(sum(a.slice(0,4))>=2&&(a[4]===1||a[6]===1||a[7]===1));return result(s+' / 8',high?'High OSA screening risk':s<=2?'Low OSA screening risk':'Intermediate OSA screening risk',high?'high':s<=2?'low':'neutral')}
  },
  psq:{
    name:'PSQ-SRBD', full:'Paediatric Sleep Questionnaire · SRBD scale', group:'Paediatric ENT', options:psqAnswers,
    prompt:'Parent-report screening, ages 2–18. Transfer the responses from the official 22-item SRBD form in order. The licensed wording is not reproduced here.',
    anchors:[], questions:Array.from({length:22},(_,i)=>'SRBD item '+(i+1)),
    source:'https://available-inventions.umich.edu/product/sleep-related-breathing-disorder-scale-psq-srbd-scale-from-pediatric-sleep-questionnaire',
    sourceLabel:'Obtain the official PSQ-SRBD form',
    calculate:a=>{const yes=a.filter(v=>v===1).length;const no=a.filter(v=>v===0).length;const n=yes+no;if(!n)return result('Not calculable','No yes/no responses; missing answers are excluded.');const ratio=yes/n;return {...result(ratio.toFixed(3)+' / 1', (ratio>0.33?'Positive screen (>0.33)':'Below or equal to screening threshold (0.33)')+'. Screening only; does not establish or exclude OSA.',ratio>0.33?'high':'neutral'), detail:yes+' yes / '+n+' valid responses; '+(22-n)+' missing or unknown.',valid:true}}
  },
  edtq7:{
    name:'ETDQ-7', full:'Eustachian Tube Dysfunction Questionnaire', group:'Otology', options:numeric(1,7),
    prompt:'Use the official ETDQ-7 form to rate the seven symptoms over the past month. Short item descriptors are shown for response entry.',
    anchors:['1 No problem','4 Moderate problem','7 Severe problem'],
    questions:['Ear pressure','Ear pain','Blocked or underwater sensation','Ear symptoms with colds or sinusitis','Crackles or popping in ears','Tinnitus / ringing','Muffled hearing'],
    source:'https://doi.org/10.1002/lary.23223',
    calculate:a=>{const s=sum(a);return result(s+' / 49 · Mean '+(s/7).toFixed(2),s>=15?'Above original validation threshold (total ≥14.5); symptoms alone do not diagnose ETD.':'Below original validation threshold (total 14.5).',s>=15?'neutral':'low')}
  }
};
function calculate(id, answers){
  const d=definitions[id];
  if(!d||!Array.isArray(answers)||answers.length!==d.questions.length||Array.from(answers).some(v=>!d.options.some(o=>o.value===v)))return null;
  return d.calculate(answers);
}
if(typeof module!=='undefined')module.exports={definitions,calculate};
