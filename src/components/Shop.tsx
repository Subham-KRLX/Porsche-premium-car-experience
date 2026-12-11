"use client";

import { useEffect, useRef, useState } from "react";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { FadeImage } from "@/components/FadeImage";
import { BAG_KEY, MAX_EACH, bagCount, bagTotal, changeBag, money, parseBag, products, type Bag } from "@/lib/shop";

export function Shop() {
  const [bag, setBag] = useState<Bag>({});
  const [message, setMessage] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const count = bagCount(bag);

  // Storage can be blocked. The bag still works, it just will not be remembered.
  useEffect(() => {
    try {
      setBag(parseBag(window.localStorage.getItem(BAG_KEY)));
    } catch {}
  }, []);

  function change(id: string, by: number) {
    setBag((current) => {
      const next = changeBag(current, id, by);
      try {
        window.localStorage.setItem(BAG_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }

  return (
    <>
      <header className="page-head">
        <h1 className="display">Glovebox</h1>
        <button type="button" className="button" onClick={() => dialog.current?.showModal()}>
          <ShoppingBag size={18} aria-hidden="true" /> Bag ({count})
        </button>
      </header>
      <p className="shop-note" role="status">
        {message || "A sample shop. Nothing here is really for sale."}
      </p>

      <ul className="shop">
        {products.map((product) => (
          <li key={product.id}>
            <div className="shop-photo">
              <FadeImage src={product.image} alt={product.alt} fill sizes="(max-width: 700px) 100vw, 60vw" className="object-cover" style={{ objectPosition: product.focus }} />
            </div>
            <div className="shop-row">
              <div>
                <h2>{product.name}</h2>
                <p>{money(product.price)}</p>
              </div>
              <button
                type="button"
                className="text-link"
                disabled={bag[product.id] >= MAX_EACH}
                aria-label={`Add ${product.name} to bag`}
                onClick={() => {
                  change(product.id, 1);
                  setMessage(`${product.name} added to your bag.`);
                }}
              >
                <Plus size={18} aria-hidden="true" /> {bag[product.id] ? `Add another (${bag[product.id]})` : "Add to bag"}
              </button>
            </div>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        className="bag"
        aria-labelledby="bag-title"
        data-lenis-prevent
        onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
      >
        <div>
          <div className="bag-head">
            <h2 id="bag-title">Your bag</h2>
            <button type="button" className="icon-button" aria-label="Close bag" onClick={() => dialog.current?.close()}>
              <X size={22} />
            </button>
          </div>
          {count === 0 ? (
            <p className="bag-empty">Nothing in here yet.</p>
          ) : (
            <>
              <ul>
                {products
                  .filter(({ id }) => bag[id])
                  .map((product) => (
                    <li key={product.id}>
                      <span>{product.name}</span>
                      <span className="bag-count">
                        <button type="button" className="icon-button" aria-label={`One less ${product.name}`} onClick={() => change(product.id, -1)}>
                          <Minus size={16} />
                        </button>
                        <span>{bag[product.id]}</span>
                        <button type="button" className="icon-button" aria-label={`One more ${product.name}`} disabled={bag[product.id] >= MAX_EACH} onClick={() => change(product.id, 1)}>
                          <Plus size={16} />
                        </button>
                      </span>
                      <span>{money(product.price * bag[product.id])}</span>
                    </li>
                  ))}
              </ul>
              <p className="bag-total" aria-live="polite">
                Total <strong>{money(bagTotal(bag))}</strong>
              </p>
              <p className="bag-empty">This is a sample shop, so there is no checkout.</p>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
