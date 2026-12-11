"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { scrollToY } from "@/components/SmoothScroll";
import { models } from "@/lib/models";

export function BookingForm() {
  const wanted = useSearchParams().get("model");
  const [model, setModel] = useState("911");
  const [name, setName] = useState("");
  const [done, setDone] = useState(false);
  const id = useId();
  const nameInput = useRef<HTMLInputElement>(null);
  const section = useRef<HTMLElement>(null);
  const result = useRef<HTMLHeadingElement>(null);
  const hasSubmitted = useRef(false);

  useEffect(() => {
    if (models.some((item) => item.id === wanted)) setModel(wanted!);
  }, [wanted]);

  useEffect(() => {
    if (done) {
      hasSubmitted.current = true;
      result.current?.focus();
    } else if (hasSubmitted.current) nameInput.current?.focus();
  }, [done]);

  // The form appears after the page does, too late for the browser to jump to it by itself.
  useEffect(() => {
    if (window.location.hash !== "#booking") return;
    const frame = requestAnimationFrame(() => section.current && scrollToY(section.current.offsetTop, true));
    return () => cancelAnimationFrame(frame);
  }, [wanted]);

  const car = models.find((item) => item.id === model)!.name;

  return (
    <section ref={section} id="booking" className="booking">
      <h2 className="display">Take one out.</h2>
      {done ? (
        <div className="booking-done">
          <h3 ref={result} tabIndex={-1}>
            That&apos;s it, {name.trim()}.
          </h3>
          <p role="status">
            On a real site, someone would now call you about the {car}. This is a demo, so nothing was sent or saved. To drive one for real, contact a Porsche Center.
          </p>
          <button type="button" className="button" onClick={() => setDone(false)}>
            Change something
          </button>
        </div>
      ) : (
        <form
          aria-label="Request a drive"
          aria-describedby={`${id}-notice`}
          onSubmit={(event) => {
            event.preventDefault();
            setDone(true);
          }}
        >
          <p id={`${id}-notice`}>This is a demo. Nothing you type is sent or saved.</p>
          <fieldset className="choices">
            <legend>Which car?</legend>
            {models.map((item) => (
              <label key={item.id}>
                <input type="radio" name="model" value={item.id} checked={model === item.id} onChange={() => setModel(item.id)} />
                <span>{item.name}</span>
              </label>
            ))}
          </fieldset>
          <div className="booking-fields">
            <div>
              <label htmlFor={`${id}-name`}>Name</label>
              <input
                ref={nameInput}
                id={`${id}-name`}
                className="field"
                name="name"
                autoComplete="name"
                required
                maxLength={80}
                pattern=".*\S.*"
                title="Please enter a name."
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            <div>
              <label htmlFor={`${id}-email`}>Email</label>
              <input id={`${id}-email`} className="field" name="email" type="email" autoComplete="email" required maxLength={254} />
            </div>
          </div>
          <button type="submit" className="button">
            Request a drive
          </button>
        </form>
      )}
    </section>
  );
}
