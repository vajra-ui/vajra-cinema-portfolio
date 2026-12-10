import React from 'react';
const states=[
 [['District console','Standing by','Available teams · 2'],['SOS received','Ward 04 · simulated','Incident priority · high'],['Incident located','School shelter','Two routes available'],['Assignment ready','Team B · suggested','Awaiting operator approval']],
 [['Journey planner','Two sample routes','Origin · bus stand'],['Destination set','Campus stop','Compare available paths'],['Route A · 18 min','Low lighting','Route B · 22 min · well lit'],['Route B selected','Well-lit approach','Longer travel time accepted']],
 [['Faculty workspace','CSE D','Sample class · 3 students'],['Faculty selected','Today’s register','Attendance entry open'],['Register updated','2 present · 1 absent','Sample records only'],['Class summary','2 / 3 present','Daily register complete']],
 [['Fitting room','Sample catalogue','Garment · kurta'],['Garment selected','Indigo kurta','Choose a profile'],['Twin selected','Sample profile','Prepare try-on'],['Preview stage','Concept workflow','Garment matched to profile']],
 [['Verification lab','Sample clip','Watermark inspection'],['Video selected','Training sample','Inspect extracted frames'],['Frame 08','Sample marker found','Compare marker identifier'],['Verification result','Known marker in sample','Authenticity needs context']],
 [['Transport terminal','Sample service 42','Waiting for selection'],['Service selected','Campus shuttle','Next stop · junction'],['Arrival estimate','8 min · simulated','Service running'],['Disruption flagged','Breakdown report','Operator review pending']]
];
export default function Demonstration({i,step}:{i:number,step:number}){const d=states[i][step+1];return <div className={'demo-visual demo-'+i} aria-label="Sample workflow display"><div className="demo-track">{[0,1,2,3].map(j=><i key={j} className={j<=step+1?'lit':''}/>)}</div><b>{d[0]}</b><strong>{d[1]}</strong><span>{d[2]}</span></div>}
