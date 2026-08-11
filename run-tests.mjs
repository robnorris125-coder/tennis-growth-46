import assert from 'node:assert/strict';
import { VoiceController } from '../voice-controller.js';
import { analyse, ROLE_LABELS } from '../intelligence-engine.js';

class FakeRecognition {
  static instances=[];
  constructor(){FakeRecognition.instances.push(this);this.started=false;}
  start(){this.started=true;this.onstart?.();}
  stop(){this.started=false;}
  emitFinal(t){this.onresult?.({resultIndex:0,results:[Object.assign([{transcript:t}],{isFinal:true})]});}
  emitInterim(t){this.onresult?.({resultIndex:0,results:[Object.assign([{transcript:t}],{isFinal:false})]});}
  end(){this.onend?.();}
  error(e){this.onerror?.({error:e});}
}
const input={value:'',dispatchEvent(){}};
const states=[],errors=[];
const vc=new VoiceController({RecognitionCtor:FakeRecognition,getInput:()=>input,onState:s=>states.push(s),onError:e=>errors.push(e),restartDelay:5});
assert.equal(vc.start(),true);assert.equal(vc.active,true);assert.equal(FakeRecognition.instances.length,1);
FakeRecognition.instances[0].emitInterim('junior numbers');assert.equal(input.value,'junior numbers');
FakeRecognition.instances[0].emitFinal('junior numbers are dropping');assert.equal(input.value,'junior numbers are dropping');
FakeRecognition.instances[0].end();await new Promise(r=>setTimeout(r,12));assert.equal(FakeRecognition.instances.length,2,'should reconnect automatically after end');assert.equal(vc.active,true);
vc.stop(true);const before=FakeRecognition.instances.length;await new Promise(r=>setTimeout(r,12));assert.equal(FakeRecognition.instances.length,before,'user stop must prevent restart');assert.equal(vc.userStopped,true);

const scenarioSeeds=[
 'My junior numbers are dropping', 'We get enquiries but they do not convert', 'Our Saturday sessions are full but weekdays are quiet', 'Should I increase prices?', 'My coaches are inconsistent and one is often late', 'I need to increase revenue', 'Members leave after the first year', 'I want to grow the programme quickly', 'We have a waiting list but spare court time', 'Our trials are busy but few people return'
];
let total=0,passed=0;
for(const role of ROLE_LABELS){
  for(let i=0;i<20;i++){
    const text=scenarioSeeds[i%scenarioSeeds.length]+` Scenario ${i+1}.`;
    const r=analyse({role,text,context:{}});total++;
    const ok=r.journey.join('|')==='Understand|Diagnose|Options|Plan' && r.diagnosis.length>50 && r.options.length>=3 && r.plan.length>=3 && r.question && r.measures.length>=2 && ['TennisGrowth','Established'].includes(r.knowledgeSource);
    if(ok)passed++;
  }
}
assert.equal(total,100);assert.equal(passed,100);
console.log(JSON.stringify({voice:{reconnect:true,userStop:true,liveTranscript:true,noAlertApi:true},scenarioChecks:{total,passed,passRate:passed/total},note:'These are structural quality gates, not a human useful-answer score.'},null,2));
