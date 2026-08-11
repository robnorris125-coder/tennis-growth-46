const ROLE_LABELS = [
  'Independent Tennis Coach',
  'Head Coach',
  'Director of Tennis',
  'Club / Committee Leader',
  'Tennis Business Owner / Operator'
];

const KNOWLEDGE = [
  {id:'retention', source:'TennisGrowth', terms:['retention','leave','leaving','drop out','dropout','disappear','churn','renew'],
   diagnosis:'The first question is whether the loss is caused by experience, progression, communication, fit or an operational failure. Increasing acquisition before finding the leakage can hide the real problem.',
   question:'Where in the customer or player journey are people most often leaving, and what evidence do you have for that?',
   options:['Map the point of leakage before adding more acquisition.','Contact recent leavers and non-renewers using a short structured reason capture.','Fix the highest-volume preventable cause first, then measure retention by cohort.'],
   measures:['renewal rate','four-week continuation','twelve-week continuation','reactivation rate']},
  {id:'conversion', source:'TennisGrowth', terms:['enquiry','enquiries','convert','conversion','leads','trial','taster'],
   diagnosis:'Demand may not be the constraint. The weakness can sit in response speed, clarity of the offer, follow-up, trust, scheduling friction or the hand-off from enquiry to first session.',
   question:'What happens from the moment an enquiry arrives to the point where someone either books or disappears?',
   options:['Measure response time and conversion at each step.','Reduce friction in the first-booking process.','Use a defined follow-up sequence rather than one contact attempt.'],
   measures:['enquiry-to-booking conversion','response time','show-up rate','second-session conversion']},
  {id:'capacity', source:'TennisGrowth', terms:['full','waiting list','waitlist','underused','quiet','court hours','capacity','utilisation'],
   diagnosis:'The opportunity is usually not simply more sessions. The commercial question is whether demand can be shifted into underused capacity before adding cost or court hours.',
   question:'Which sessions are full, which time slots are underused, and are the same customer segments able to move between them?',
   options:['Segment demand by day, time and level.','Create a progression or migration offer into underused slots.','Only add new capacity when existing suitable capacity is genuinely constrained.'],
   measures:['court utilisation','revenue per court hour','waiting-list conversion','occupancy by time slot']},
  {id:'pricing', source:'TennisGrowth', terms:['price','pricing','increase prices','raise prices','fees','charge','margin'],
   diagnosis:'A price decision should not be made from competitor prices alone. Capacity, demand, customer value, delivery quality, costs and the risk of underpricing all matter.',
   question:'What is currently full or constrained, what does delivery cost, and when did you last change the price?',
   options:['Separate price-sensitive and capacity-constrained products.','Test price changes where demand and value are strongest.','Protect retention with clear communication and a defined value case.'],
   measures:['gross margin','revenue per hour','occupancy after price change','retention after price change']},
  {id:'coach-performance', source:'TennisGrowth', terms:['coach','coaches','late','standards','inconsistent','staff','team'],
   diagnosis:'The issue may be a person problem, but it may equally be an unclear standards, accountability, recruitment or management problem. Diagnose the system before replacing people.',
   question:'What standard is expected, how is it communicated, and what evidence shows where performance is falling short?',
   options:['Define the non-negotiable service and coaching standards.','Separate skill gaps from behaviour or accountability issues.','Use a documented review and support process before escalation.'],
   measures:['session quality checks','punctuality','customer feedback','coach retention','programme retention']},
  {id:'programme-growth', source:'TennisGrowth', terms:['junior numbers','numbers dropping','programme','grow','growth','participants','participation'],
   diagnosis:'Falling numbers are a symptom. The root cause could be acquisition, conversion, retention, progression, timetable fit, coaching quality or local competition.',
   question:'Are fewer people entering the programme, or are existing players leaving faster than before?',
   options:['Split the problem into acquisition, conversion and retention.','Check progression gaps between stages or ball colours.','Fix the biggest measurable break in the journey first.'],
   measures:['new starters','continuation rate','progression rate','fill rate']},
  {id:'cash-revenue', source:'Established', terms:['revenue','income','profit','cash','money','margin','costs'],
   diagnosis:'Revenue growth only helps if it improves contribution and cash generation. The first job is to locate the strongest combination of demand, margin and available capacity.',
   question:'Which products or sessions currently generate the most contribution after direct delivery cost?',
   options:['Rank products by contribution, capacity and demand.','Improve utilisation before adding fixed cost.','Remove or redesign low-value activity that consumes scarce court or coaching time.'],
   measures:['contribution per hour','gross margin','cash generated','revenue per court hour']},
  {id:'fallback', source:'Established', terms:[],
   diagnosis:'There is enough here for a preliminary view, but not enough evidence for a responsible prescription. The system should narrow the decision before recommending action.',
   question:'What outcome are you trying to improve, and what is the strongest evidence that the current situation is a problem?',
   options:['Define the outcome and baseline.','Identify the highest-impact constraint.','Run the smallest measurable intervention before scaling.'],
   measures:['baseline metric','leading indicator','review date']}
];

function normalise(s){ return String(s||'').toLowerCase(); }
function matchKnowledge(text){
  const n=normalise(text);
  let best=KNOWLEDGE[KNOWLEDGE.length-1], score=0;
  for(const k of KNOWLEDGE.slice(0,-1)){
    const s=k.terms.reduce((a,t)=>a+(n.includes(t)?1:0),0);
    if(s>score){score=s;best=k;}
  }
  return best;
}

export function analyse({role, text, context={}}){
  const k=matchKnowledge(text);
  const evidenceCount=Object.values(context).filter(v=>String(v||'').trim()).length;
  const preliminary=evidenceCount<2;
  const challenge = /should i|i think|i want to|we need to|must|just/.test(normalise(text))
    ? 'Do not assume the proposed solution is the cause or the answer. Test the underlying constraint first.'
    : 'Treat the stated problem as a symptom until the evidence supports a root cause.';
  return {
    journey:['Understand','Diagnose','Options','Plan'],
    role: ROLE_LABELS.includes(role)?role:ROLE_LABELS[0],
    knowledgeSource:k.source,
    understand:`You want help with: ${String(text||'').trim()}`,
    diagnosis:k.diagnosis,
    challenge,
    preliminary,
    question: preliminary ? k.question : null,
    options:k.options,
    plan:[
      `Now: establish the baseline for ${k.measures[0]}.`,
      `Next: test the first recommended action against ${k.measures[1]||k.measures[0]}.`,
      `Review: compare the result after a defined period and keep, change or stop the intervention.`
    ],
    measures:k.measures
  };
}

export { ROLE_LABELS, KNOWLEDGE };
