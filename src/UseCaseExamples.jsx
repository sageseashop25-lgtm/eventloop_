import React from 'react';
import {useNavigate} from 'react-router-dom';
import {Badge,Button,Panel} from './components';
import {rentalUseCases,useCaseNotice} from '../shared/use-cases.mjs';

export default function UseCaseExamples(){
 const navigate=useNavigate();
 return <Panel id="00 / CONNECTED USE CASES" title="One rental cycle. Three practical decisions." action={<Badge>ILLUSTRATIVE / NOT LIVE RESULTS</Badge>}>
  <div className="prototype-body" data-testid="use-case-examples">
   <p>Before the event, recover a shortage. During delivery, catch the wrong equipment. After the event, reconcile returns before reusing stock.</p>
   <p className="fine-print">{useCaseNotice}</p>
   <div className="use-case-grid">
    {rentalUseCases.map((item,index)=><details className="use-case-card" key={item.id} data-testid={`use-case-${item.id}`}>
     <summary><span className="use-case-stage">0{index+1} / {item.stage}</span><strong>{item.title}</strong><span className="use-case-expand">Expand the end-to-end workflow</span></summary>
     <div className="use-case-content">
      <p className="use-case-situation">{item.situation}</p>
      <dl>
       <dt>01 / Capture</dt><dd>{item.capture}</dd>
       <dt>02 / Meaningful AI</dt><dd>{item.ai}</dd>
       <dt>03 / Human decision</dt><dd>{item.human}</dd>
       <dt>04 / Mobile + 5G handoff</dt><dd>{item.mobile}</dd>
       <dt>05 / Operational outcome</dt><dd>{item.outcome}</dd>
      </dl>
      <p className="use-case-proof"><strong>What to demonstrate:</strong> {item.proof}</p>
      <div className="prototype-actions"><Button tone="primary" icon="Camera" onClick={()=>navigate('/camera')}>Open camera workflow</Button><Button onClick={()=>navigate(item.nextPath)}>{item.nextLabel}</Button></div>
     </div>
    </details>)}
   </div>
  </div>
 </Panel>;
}
