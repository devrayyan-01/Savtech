import s from './ServiceArtwork.module.css';
import { products } from '../lib/catalog';
import ProductScreen from './ProductScreen';

const stages = [
  ['Discover', 'Explore', 'Inquire'], ['Pick a date', 'Choose a time', 'Confirm'],
  ['Basket', 'Delivery', 'Checkout'], ['Identity', 'Campaign', 'Landing page'],
  ['Assign', 'Submit', 'Review'], ['Wireframe', 'Test', 'Refine'],
  ['Receive', 'Classify', 'Route'], ['Build', 'Test', 'Deploy'],
  ['Cover', 'Chapters', 'Publish'], ['Storyboard', 'Animate', 'Export'],
] as const;

function Interface({ index }: { index: number }) {
  switch (index) {
    case 8: return <div className={s.book}><small>FIELD NOTES</small><b>A guide to<br/>type &amp; space</b><span>Design edition · Volume 01</span></div>;
    case 9: return <div className={s.motionBoard}><small>LAUNCH FILM / STORYBOARD</small><div>{['01','02','03'].map((frame,i)=><span key={frame} data-step={i}><i/>{frame}</span>)}</div><b>From sketch to screen</b></div>;
    case 0: return <div className={s.browser}><div className={s.chrome}>● ● ● <small>Agency / Web</small></div><div className={s.poster}><small>FORM AGENCY</small><b>Built for<br/><i>living.</i></b><span data-step="2">Book a consultation</span><i className={s.object} data-step="1"/></div></div>;
    case 1: return <div className={s.phone}><small>09:41 <span>● ▰</span></small><b>Pick a time.</b><div className={s.dates}><i>Mon<br/>12</i><i data-step="0">Tue<br/>13</i><i>Wed<br/>14</i></div><small>Available times</small><div className={s.times}>09:00 <em data-step="1">10:30</em> 11:45</div><strong data-step="2">Confirm booking</strong></div>;
    case 2: return <div className={s.order}><small>OBJECTS / CHECKOUT</small><i className={s.vase}/><b>Orbit vase</b><div className={s.line} data-step="0">Quantity <em>− &nbsp; 1 &nbsp; +</em></div><div className={s.line} data-step="1">Delivery <em>Standard</em></div><strong data-step="2">Place order</strong></div>;
    case 3: return <div className={s.identity}><small>IDENTITY STUDY</small><b>Aa<span>.</span></b><div className={s.swatches}>{['#19251c','#647752','#f3f5e8'].map((color,i)=><i key={color} data-step={i} style={{background:color}}/>)}</div></div>;
    case 4: return <ProductScreen product={products[0]} className={s.dashboard} alt="" loading="lazy" decoding="async" />;
    case 5: return <div className={s.prototype}><small>PROTOTYPE / COMPONENT STATES</small><div className={s.bounds}><b>Continue</b><i/><i/><i/><i/></div><em>↖ &nbsp; Prototype</em></div>;
    case 6: return <div className={s.flow}>{['Incoming request','Classify intent','Route for review'].map((v,i)=><div key={v} data-step={i}><i>{['↘','✳','✓'][i]}</i>{v}</div>)}</div>;
    default: return <div className={s.terminal}><div className={s.chrome}>● ● ● <small>release.log</small></div><b>Production deploy</b>{['Build compiled','Checks passed','Release healthy'].map((v,i)=><div key={v} data-step={i}><em>✓</em> {v}</div>)}<div className={s.bars}>{[32,53,43,63,45,68,57,79,63,85,76,92].map((h,i)=><i key={i} style={{height:h+'%'}}/>)}</div></div>;
  }
}

export default function ServiceArtwork({ index }: { index: number }) {
  return <div className={s.scene} data-study={index} aria-hidden="true">
    <div className={s.art} data-artwork=""><Interface index={index}/></div>
    <div className={s.steps}>{stages[index].map((step,i)=><span data-step={i} key={step}>{step}</span>)}</div>
  </div>;
}
