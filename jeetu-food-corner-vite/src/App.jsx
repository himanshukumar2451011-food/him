import React, { useEffect, useMemo, useState } from 'react';

const MENU = [
  { id: 1, name: "Chhole Bhature", price: 80, img: "https://images.unsplash.com/photo-1596797038530-2c107229cd8d?q=80&w=800&auto=format&fit=crop" },
  { id: 2, name: "Chawal (Rice)", price: 60, img: "https://images.unsplash.com/photo-1604908553444-0042c8112505?q=80&w=800&auto=format&fit=crop" },
  { id: 3, name: "Raita", price: 40, img: "https://images.unsplash.com/photo-1615141982883-c7ad0e19f4a2?q=80&w=800&auto=format&fit=crop" },
];

const STATUSES = ["Pending","Completed","Delivered","Done"];

function currency(n){ return `₹${n.toFixed(0)}`; }

export default function App(){
  const [cart, setCart] = useState([]); // {id, qty}
  const [orders, setOrders] = useState([]);
  const [adminMode, setAdminMode] = useState(false);
  const [isAdminLogged, setIsAdminLogged] = useState(false);
  const [pin, setPin] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  // load orders from localStorage
  useEffect(()=>{
    const raw = localStorage.getItem('jfc_orders');
    if(raw) setOrders(JSON.parse(raw));
  },[]);
  useEffect(()=>{
    localStorage.setItem('jfc_orders', JSON.stringify(orders));
  },[orders]);

  const add = (id)=> setCart(prev=>{
    const f = prev.find(x=>x.id===id);
    if(f) return prev.map(x=> x.id===id? {...x, qty:x.qty+1}: x);
    return [...prev, {id, qty:1}];
  });
  const dec = (id)=> setCart(prev=> prev.map(x=> x.id===id? {...x, qty:x.qty-1}: x).filter(x=> x.qty>0));
  const remove = (id)=> setCart(prev=> prev.filter(x=> x.id!==id));
  const clearCart = ()=> setCart([]);

  const map = useMemo(()=> Object.fromEntries(MENU.map(m=>[m.id,m])),[]);
  const detailed = cart.map(c=> ({...map[c.id], qty:c.qty}));
  const total = detailed.reduce((s,i)=> s + i.price*i.qty, 0);

  const placeOrder = ()=>{
    if(cart.length===0) return alert('Cart is empty');
    if(!customerName || !/^\d{10}$/.test(customerPhone)) return alert('Enter valid name and 10-digit phone');
    const order = {
      id: Date.now().toString(),
      date: new Date().toLocaleString(),
      items: detailed,
      amount: total,
      status: 'Pending',
      customer: { name: customerName, phone: customerPhone }
    };
    setOrders(prev=> [order, ...prev]);
    clearCart();
    setCustomerName(''); setCustomerPhone('');
    alert('Order placed! Order #' + order.id);
  };

  const nextStatus = (id)=>{
    setOrders(prev=> prev.map(o=> {
      if(o.id!==id) return o;
      const idx = STATUSES.indexOf(o.status);
      return {...o, status: STATUSES[Math.min(idx+1, STATUSES.length-1)]};
    }));
  };

  const adminLogin = ()=>{
    if(pin==='1234'){ setIsAdminLogged(true); setPin(''); alert('Admin logged in'); }
    else alert('Wrong PIN');
  };

  const exportOrdersJSON = ()=>{
    const data = JSON.stringify(orders, null, 2);
    const blob = new Blob([data], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'orders.json'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="container topbar-inner">
          <div className="brand">
            <div className="logo">J</div>
            <div>
              <div className="title">Jeetu Food Corner</div>
              <div className="subtitle">Chhole Bhature · Chawal · Raita</div>
            </div>
          </div>
          <div className="actions">
            <button className="btn" onClick={()=> setAdminMode(m=>!m)}>{adminMode? 'Switch to Customer' : 'Switch to Admin'}</button>
          </div>
        </div>
      </header>

      {!adminMode ? (
        <main className="container">
          <h2 className="section-title">Menu</h2>
          <div className="grid">
            {MENU.map(m=> (
              <div className="card" key={m.id}>
                <img src={m.img} alt={m.name} />
                <div className="p">
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                    <div>
                      <div style={{fontWeight:700}}>{m.name}</div>
                      <div className="price">{currency(m.price)}</div>
                    </div>
                    <button className="btn primary" onClick={()=>add(m.id)}>Add</button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="panels">
            <div className="panel">
              <h3>🛒 Cart</h3>
              {detailed.length===0 ? <div className="badge">Cart is empty</div> : (
                <div>
                  {detailed.map(i=> (
                    <div className="item" key={i.id}>
                      <div>
                        <div style={{fontWeight:700}}>{i.name}</div>
                        <div className="muted">{currency(i.price)} each</div>
                      </div>
                      <div className="qty">
                        <button onClick={()=>dec(i.id)}>-</button>
                        <div>{i.qty}</div>
                        <button onClick={()=>add(i.id)}>+</button>
                        <button className="btn ghost" onClick={()=>remove(i.id)}>Remove</button>
                      </div>
                    </div>
                  ))}
                  <div className="total"><span>Total</span><span>{currency(total)}</span></div>
                  <div style={{marginTop:10}}>
                    <input className="field" placeholder="Your name" value={customerName} onChange={e=>setCustomerName(e.target.value)} />
                    <input className="field" placeholder="Phone (10 digits)" value={customerPhone} onChange={e=>setCustomerPhone(e.target.value.replace(/[^0-9]/g,''))} maxLength={10} />
                    <button className="btn secondary" onClick={placeOrder}>Place Order (Cash/UPI on delivery)</button>
                    <button className="btn ghost" onClick={clearCart} style={{marginLeft:8}}>Clear Cart</button>
                  </div>
                </div>
              )}
            </div>

            <div className="panel">
              <h3>📜 Order History</h3>
              {orders.length===0 ? <div className="badge">No past orders</div> : (
                <div className="orders-list">
                  {orders.map(o=> (
                    <div className="order" key={o.id}>
                      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                        <div style={{fontWeight:700}}>Order #{o.id}</div>
                        <div className="badge">Status: {o.status}</div>
                      </div>
                      <div className="muted">{o.date} • {o.customer?.name} • {o.customer?.phone}</div>
                      <ul style={{marginTop:8}}>
                        {o.items.map(it=> <li key={it.id}>{it.name} × {it.qty} — {currency(it.price*it.qty)}</li>)}
                      </ul>
                      <div style={{marginTop:6,fontWeight:700}}>Total: {currency(o.amount)}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </main>
      ) : (

        <main className="container">
          <div className="panel">
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <h3>🔐 Admin Panel</h3>
              <div>
                <input className="field small" type="password" placeholder="Enter PIN (1234)" value={pin} onChange={e=>setPin(e.target.value)} />
                <button className="btn primary" onClick={adminLogin} style={{marginLeft:8}}>Login</button>
                <button className="btn ghost" onClick={exportOrdersJSON} style={{marginLeft:8}}>Export Orders</button>
              </div>
            </div>

            <div style={{marginTop:12}}>
              {orders.length===0 ? <div className="badge">No orders yet</div> : (
                <div className="orders-list">
                  {orders.map(o=> (
                    <div className="order" key={o.id}>
                      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                        <div style={{fontWeight:700}}>Order #{o.id}</div>
                        <div className="badge">{o.status}</div>
                      </div>
                      <div className="muted">{o.date} • {o.customer?.name} • {o.customer?.phone}</div>
                      <ul style={{marginTop:8}}>
                        {o.items.map(it=> <li key={it.id}>{it.name} × {it.qty} — {currency(it.price*it.qty)}</li>)}
                      </ul>
                      <div style={{marginTop:6,fontWeight:700}}>Total: {currency(o.amount)}</div>
                      {o.status !== 'Done' && <button className="btn secondary" onClick={()=>nextStatus(o.id)} style={{marginTop:8}}>Next Status</button>}
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </main>

      )}

      <footer className="footer">© {new Date().getFullYear()} Jeetu Food Corner · Made with ❤️</footer>
    </div>
  );
}
