import { useState } from "react";
import { SchoolArt, type SchoolIcon } from "./SchoolArt";
import "./money.css";

const items: [SchoolIcon,string,string,number,number][] = [
  ["apple","Apple","Manzana",700,45], ["juice","Juice","Jugo",1200,125], ["book","Notebook","Libreta",1800,180],
  ["crayons","Crayons","Crayones",2500,250], ["kite","Kite","Papalote",3400,375], ["robot","Robot","Robot",4600,495]
];
const wallets = {
  MXN:{cash:[100,200,500,1000,2000,5000,10000],budgets:[3000,5000,10000]},
  USD:{cash:[1,5,10,25,100,500,1000],budgets:[300,500,1000]}
};
type Currency=keyof typeof wallets;
type Mode="shop"|"count"|"change";
const rounds=[
  [3,2,0,1,0,0,0],[0,1,1,2,1,0,0],[1,2,2,1,0,1,0],[0,0,0,3,2,0,1],
  [2,1,0,2,1,0,0],[4,0,1,2,2,1,0],[1,1,1,1,1,0,1],[2,2,2,2,1,1,0]
];
const orders=[[0,1],[3],[0,0,2],[4],[5,1],[4,1,3],[2,0],[0,1,4]];
const total=(list:number[])=>list.reduce((s,v)=>s+v,0);
function valueOf(n:number){
  return "$"+Math.floor(n/100)+(n%100?"."+String(n%100).padStart(2,"0"):"");
}
const digit=(n:number)=>n<100?n+"¢":valueOf(n);
function Cash({n,bill}:{n:number;bill:boolean}) {
  return bill?<span className="mny-bill" data-bill={n}>{digit(n)}</span>:
  <span className="mny-coin" data-coin={n}>{digit(n)}</span>;
}

function Stand({es}:{es:boolean}){
  return <div className="mny-stand">
    <svg viewBox="0 0 98 70" aria-hidden="true" strokeWidth="3.8" stroke="#13274b" strokeLinejoin="round">
      <path fill="#ac6743" d="M17 42Q0 34 10 20T32 21L66 21Q80 7 89 21T81 42Z"/>
      <path fill="#dd9757" d="M15 59Q8 8 47 9Q92 9 83 59L77 68H20Z"/>
      <ellipse cx="49" cy="49" rx="20" ry="14" fill="#ffdc9b" stroke="none"/>
      <path fill="none" strokeLinecap="round" d="M30 31V36M68 31V36M39 49Q44 54 49 46Q54 54 59 49M45 42H53L49 46Z"/>
      <path fill="#dd9757" d="M8 68C8 50 33 50 33 68ZM65 68C65 50 90 50 90 68Z"/>
      <path fill="none" stroke="#f47564" strokeWidth="5" strokeLinecap="round" d="M23 43H29M69 43H75"/>
    </svg>
    <strong>{es?"El mercadito":"Little market"}</strong>
  </div>;
}

export default function Money({es}:{es:boolean}) {
  const [unit,setUnit]=useState<Currency>("MXN");
  const [mode,setMode]=useState<Mode>("shop");
  const t=(en:string,mx:string)=>es?mx:en;
  return <div className="nl-money">
    <div className="mny-controls">
      <div role="group" aria-label={t("Activity","Actividad")}>
        {(["shop","count","change"] as const).map((id,i)=><button type="button" key={id} data-money-mode={id} aria-pressed={mode===id} onClick={()=>setMode(id)}>
          {t(["Shop","Count","Change"][i],["Comprar","Contar","Cambio"][i])}</button>)}
      </div>
      <label><span>{t("Currency","Moneda")}</span><select data-currency="" value={unit} onChange={e=>setUnit(e.target.value as Currency)} aria-label={t("Currency","Moneda")}>
        <option value="MXN">{t("Mexican pesos","Pesos mexicanos")} · MXN</option>
        <option value="USD">{t("US dollars","Dólares de EE. UU.")} · USD</option>
      </select></label>
    </div>
    <Market key={unit} {...{es,unit,mode}}/>
  </div>;
}

function Market({unit,mode,es}:{unit:Currency;mode:Mode;es:boolean}) {
  const {cash,budgets}=wallets[unit];
  const [budget,setBudget]=useState(budgets[1]);
  const [cart,setCart]=useState([0,1]);
  const [order,setOrder]=useState(0);
  const [count,setCount]=useState(0);
  const [answer,setAnswer]=useState("");
  const [graded,setGraded]=useState(false);
  const [hints,setHints]=useState(false);
  const [tender,setTender]=useState<number[]>([]);
  const [returned,setReturned]=useState<number[]>([]);
  const t=(en:string,mx:string)=>es?mx:en;
  const name=(i:number)=>items[i][es?2:1];
  const price=(i:number)=>items[i][unit==="MXN"?3:4];
  const amount=(n:number)=>valueOf(n)+" "+unit;
  const counting=mode==="count",shopping=mode==="shop";
  const current=shopping?cart:orders[order];
  const due=total(current.map(price));
  const limit=cash[4];
  const customer=cash.find(c=>c>=limit&&c>due)??cash[6];
  const target=shopping?due:customer-due;
  const paid=shopping?tender:returned;
  const setPaid=shopping?setTender:setReturned;
  const sum=total(paid),diff=target-sum;
  const remaining=budget-due;
  const full=remaining<0;
  const blocked=shopping&&(!cart.length||full);
  const solved=!blocked&&diff===0;
  const countTotal=total(rounds[count].map((v,i)=>v*cash[i]));
  const parsed=/^(?:[0-9]+(?:[.,][0-9]{1,2})?|[.,][0-9]{1,2})$/.test(answer.trim())?Math.round(Number(answer.replace(",","."))*100):NaN;
  function updateCart(next:number[]){setCart(next);setTender([]);}
  const countCorrect=graded&&parsed===countTotal;
  const result=countCorrect?t("You counted it exactly! ","¡La cuenta es correcta! ")+amount(countTotal):
    !Number.isFinite(parsed)?t("Enter an amount like 2 or 2.50.","Escribe una cantidad como 2 o 2.50."):
    parsed<countTotal?t("Too low. Check for a missing coin or bill.","Falta dinero. Busca una moneda o un billete sin contar."):
    t("Too high. Count each piece just once.","Te pasaste. Cuenta cada pieza una sola vez.");
  const message=blocked?(cart.length?t("Over budget by ","Te pasas por ")+valueOf(-remaining)+t(". Remove an item.",". Quita un producto."):t("Choose an item to buy.","Elige algo para comprar.")):
    solved?shopping?t("Paid exactly! You have ","¡Pagaste el precio exacto! Te quedan ")+amount(remaining)+".":t("Exact change! ","¡Cambio exacto! ")+valueOf(customer)+" − "+valueOf(due)+" = "+valueOf(sum):
    diff>0?(shopping?t("Add ","Agrega "):t("Still to return ","Falta devolver "))+valueOf(diff)+(shopping?t(" to pay exactly."," para pagar justo."):""):
    t("Too much by ","Sobran ")+valueOf(-diff)+t(". Tap a piece to take it back.",". Toca una pieza para quitarla.");
  const cashIcon=(v:number)=><Cash n={v} bill={v>=limit}/>;
  return <div className="mny-body">
    <div className="mny-left">
      {shopping&&<>
        <section className="mny-shelf">
          <Stand es={es}/>
          <div className="mny-items">
          {items.map(([icon],i)=>{
            const qty=cart.filter(id=>i===id).length;
            return <button type="button" key={icon} data-buy={icon} disabled={cart.length>=12}
              aria-label={t("Add ","Agregar ")+name(i)+" "+amount(price(i))} onClick={()=>updateCart([...cart,i])}>
              <SchoolArt item={icon}/><span>{name(i)}</span>
              <b>{valueOf(price(i))}</b>{qty>0&&<i>×{qty}</i>}
            </button>;
          })}
          </div>
        </section>
        <div className="mny-budget"><label>{t("Budget","Presupuesto")}
          <select data-budget="" value={budget} onChange={e=>setBudget(Number(e.target.value))}>{budgets.map(v=><option key={v} value={v}>{amount(v)}</option>)}</select>
        </label><progress max={budget} value={Math.min(budget,due)} data-over={full} aria-label={t("Spent","Gasto")}/>
          <div className="mny-pair"><strong data-due="">Total {valueOf(due)}</strong>
            <span data-over={full}>{full?t("Over ","Exceso "):t("Left ","Saldo ")}{valueOf(Math.abs(remaining))}</span></div>
        </div>
        <div className="mny-cart">
          <div className="mny-pair"><b>{t("Basket","Canasta")} · {cart.length}/12</b>
          <button type="button" disabled={!cart.length} onClick={()=>updateCart([])} data-empty="">{t("Empty","Vaciar")}</button></div>
          {items.map(([icon],i)=>{
            const qty=cart.filter(n=>n===i).length;
            return qty>0&&<button key={i} type="button" data-remove={icon} onClick={()=>updateCart(cart.filter((_,k)=>k!==cart.indexOf(i)))}
              aria-label={t("Remove one ","Quitar un producto, ")+name(i)}>
              <span>−</span>{qty} × {name(i)}<b>{valueOf(price(i)*qty)}</b></button>;
          })}
          {!cart.length&&<p>{t("Tap a picture to shop.","Toca un dibujo para comprar.")}</p>}
        </div>
      </>}
      {!shopping&&!counting&&<section className="mny-shelf">
        <Stand es={es}/>
        <div className="mny-receipt">
          <strong>{t("You’re the cashier","Tú cobras")} · {order+1}/{orders.length}</strong>
          {current.map((n,i)=><div key={i}><SchoolArt item={items[n][0]}/>{name(n)}<b>{valueOf(price(n))}</b></div>)}
          <div className="mny-pair"><span>{t("Cost","Costo")}</span><b>{amount(due)}</b></div>
          <div className="mny-pair"><span>{t("Paid with","Recibiste")}</span>{cashIcon(customer)}</div>
          <p>{t("Give back the difference.","Devuelve la diferencia.")}</p>
          <strong data-equation="">{valueOf(customer)} − {valueOf(due)} = {solved?valueOf(target):"?"}</strong>
        </div>
      </section>}
      {counting&&<section className="mny-shelf">
        <Stand es={es}/>
        <div className="mny-count">
          <strong>{t("Count the money","Cuenta el dinero")} · {count+1}/{rounds.length}</strong>
          <p>{t("Count the big amounts first, then add the smaller ones.","Empieza con las cantidades grandes y suma las pequeñas.")}</p>
          {[...cash].reverse().map((v,i)=>{
            const qty=rounds[count][cash.length-1-i];
            return qty>0&&<div key={v} aria-label={qty+" × "+digit(v)}>
              {Array.from({length:qty},(_,j)=><span key={j}>{cashIcon(v)}</span>)}
              {hints&&<b>{qty} × {digit(v)} = {valueOf(qty*v)}</b>}
            </div>;
          })}
        </div>
      </section>}
    </div>
    <div className="mny-right">
      {counting?<form className="mny-form" onSubmit={e=>{e.preventDefault();setGraded(true);}}>
        <label>{t("How much in all?","¿Cuánto hay en total?")}
          <span>$<input type="text" data-count-answer="" inputMode="decimal" maxLength={8} value={answer} placeholder="0.00" onChange={e=>{setGraded(false);setAnswer(e.target.value);}}/>{unit}</span>
        </label>
        <div className="mny-pair">
          <button type="button" aria-pressed={hints} onClick={()=>setHints(!hints)} data-subtotals="">{t("Subtotals","Subtotales")}</button>
          <button type="submit" data-count-check="">{t("Check","Revisar")}</button>
        </div>
        <div className="mny-tip" role="status" data-good={countCorrect}>
          {graded?result:unit==="USD"?t("100 cents make one dollar.","100 centavos forman un dólar."):t("All pieces here are whole pesos.","Cada pieza vale pesos enteros.")}
        </div>
        <button type="button" data-next-count="" onClick={()=>{setCount((count+1)%rounds.length);setGraded(false);setAnswer("");setHints(false);}}>{t("Next amount","Otra cantidad")} →</button>
      </form>:<>
        <section className="mny-wallet">
          <div className="mny-pair"><strong>{shopping?t("Pay exactly","Pago exacto"):t("Give change","Dar cambio")}</strong><span>{unit}</span></div>
          <p>{t("Tap a coin or bill to add it.","Toca una moneda o un billete para agregarlo.")}</p>
          <div className="mny-pieces">
            {cash.map(v=><button type="button" key={v} data-cash={v} disabled={blocked||paid.length>=40}
              onClick={()=>setPaid([...paid,v])} aria-label={t("Add ","Agregar ")+amount(v)}>{cashIcon(v)}</button>)}
          </div>
        </section>
        <div className="mny-tray">
          <div className="mny-pair"><strong data-sum="">{shopping?t("Paid ","Pago "):t("Change ","Cambio ")}{valueOf(sum)}</strong>
            <button type="button" onClick={()=>setPaid([])} data-clear-cash="" disabled={!paid.length}>{t("Clear","Borrar")}</button></div>
          <div>{cash.map(v=>{
            const qty=paid.filter(n=>n===v).length;
            return qty>0&&<button type="button" key={v} data-take={v} aria-label={t("Take back ","Quitar ")+amount(v)}
             onClick={()=>setPaid(paid.filter((_,i)=>i!==paid.indexOf(v)))}>− {digit(v)} × {qty}</button>;
          })}</div>
        </div>
        <div className="mny-tip" role="status" data-good={solved}>
          {paid.length>=40&&diff>0?t("Trade smaller amounts for larger ones. Clear the tray and try again.","Usa piezas de mayor valor. Borra el pago e inténtalo de nuevo."):message}
        </div>
        {shopping?(solved&&<button data-next-shop="" type="button" onClick={()=>updateCart([])}>{t("Shop again","Comprar de nuevo")} →</button>):
         <button type="button" data-order="" onClick={()=>{setOrder((order+1)%orders.length);setReturned([]);}}>{t("Next customer","Siguiente cliente")} →</button>}
      </>}
      <small>{t("Practice money. Each currency has its own sample prices.","Dinero de práctica. Los precios son ejemplos distintos para cada moneda.")}</small>
    </div>
  </div>;
}
