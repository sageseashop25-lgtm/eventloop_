import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';
import './style.css';
import './map-fix.css';
import './readability.css';
import './vision.css';
import './assistance.css';
import './prototype.css';
import './release.css';
import {initialize} from './store';
class ErrorBoundary extends React.Component {
 constructor(props){super(props);this.state={failed:false};}
 static getDerivedStateFromError(){return {failed:true};}
 componentDidCatch(error){console.error('EventLoop render failure:',error);}
 render(){return this.state.failed?<main style={{padding:'32px',fontFamily:'sans-serif'}}><h1>EventLoop needs a reload</h1><p>Your saved state is kept. Reload this page to continue.</p><button onClick={()=>window.location.reload()}>Reload app</button></main>:this.props.children;}
}
createRoot(document.getElementById('root')).render(<ErrorBoundary><App/></ErrorBoundary>);
initialize();
if(!window.EVENTLOOP_STANDALONE&&'serviceWorker' in navigator&&import.meta.env?.PROD){navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(registration=>{registration.update().catch(()=>{});document.addEventListener('visibilitychange',()=>{if(!document.hidden)registration.update().catch(()=>{});});}).catch(e=>console.info('Offline shell unavailable:',e.message));}
