"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";

import type { NightsState } from "@/app/(portail)/espace/professionnelle/disponibilites/actions";
import { FormMessage } from "@/components/auth/field";
import { Button } from "@/components/ui/button";
import { disponibilites } from "@/content/disponibilites";
import { fill, words } from "@/content/locale";
import {
  dayNumber,
  monthHeading,
  nightName,
} from "@/lib/disponibilites/format";
import type { CalendarMonth } from "@/lib/disponibilites/rules";
import { cn } from "@/lib/utils";

/*
 * « Mes disponibilités » on a phone (D-12, D-79, D-81): the window as one
 * block per month under its own heading, Monday-to-Sunday rows, one 44 px
 * tap target per night. Tapping selects a
 * night (tapping again deselects it); « Disponible » or « Retirer » saves
 * the whole selection in one action, then the selection empties. A marked
 * night is filled sage; a selected one is outlined taupe (butter yellow when
 * not marked); each night's accessible name says its date and whether it is
 * marked, `aria-pressed` whether it is selected. The months come from the
 * server, computed in Brussels time: this component never reads the phone's
 * clock.
 */

const t = words(disponibilites);

/** A submit button that says « Enregistrement en cours » while its own save runs. */
function SaveButton({
  value,
  variant,
  disabled,
  children,
}: {
  value: string;
  variant?: "raye";
  disabled: boolean;
  children: React.ReactNode;
}) {
  const { pending, data } = useFormStatus();
  const saving = pending && data?.get("etat") === value;
  return (
    <Button
      type="submit"
      name="etat"
      value={value}
      variant={variant}
      disabled={disabled || pending}
    >
      {saving ? t.professionnelle.enCours : children}
    </Button>
  );
}

function AvailabilityCalendar({
  months,
  marked,
  action,
}: {
  months: CalendarMonth[];
  marked: readonly string[];
  action: (state: NightsState, form: FormData) => Promise<NightsState>;
}) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [state, submit, pending] = useActionState(
    async (previous: NightsState, form: FormData) => {
      const result = await action(previous, form);
      // A refused save keeps her selection, so she can try again.
      if (result.ok) setSelected(new Set());
      return result;
    },
    {},
  );
  const markedSet = new Set(marked);
  const p = t.professionnelle;

  function toggle(date: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(date)) next.delete(date);
      else next.add(date);
      return next;
    });
  }

  return (
    // A white card on the pearl page (JAM-327): an unmarked night stays pearl inside it.
    // Narrow sides on a phone keep each night near 44 px wide (D-81).
    <form
      action={submit}
      aria-busy={pending}
      className="flex max-w-md flex-col gap-6 rounded-carte bg-blanc px-4 py-6 md:px-8 md:py-8"
    >
      <p className="text-corps text-taupe">{p.legende}</p>

      <div className="flex flex-col gap-2">
        <ul className="flex flex-wrap gap-x-4 gap-y-2 text-legende text-taupe">
          <li className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="flex size-5 items-center justify-center rounded-md bg-sauge text-blanc"
            >
              <span className="size-1.5 rounded-full bg-current" />
            </span>
            {p.aspects.disponible}
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="size-5 rounded-md bg-perle" />
            {p.aspects.nonIndiquee}
          </li>
          <li className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-5 rounded-md bg-beurre outline-[3px] outline-offset-[-3px] outline-taupe outline-solid"
            />
            {p.aspects.selectionnee}
          </li>
        </ul>
        <p className="text-legende text-taupe">{p.aspects.indisponible}</p>
      </div>

      <div
        role="group"
        aria-label={p.calendrier}
        className="flex flex-col gap-4"
      >
        {months.map((month) => (
          <div key={month.month} className="flex flex-col gap-0.5">
            <p className="pb-1 text-h3 font-bold text-taupe">
              {monthHeading(month.month)}
            </p>
            <div
              aria-hidden="true"
              className="grid grid-cols-7 gap-0.5 pb-1 text-center text-legende text-taupe"
            >
              {t.nuits.joursCourts.map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>
            {month.weeks.map((week) => (
              <div key={week[0].date} className="grid grid-cols-7 gap-0.5">
                {week.map((day) => {
                  if (!day.inWindow)
                    return (
                      <span
                        key={day.date}
                        aria-hidden="true"
                        className="min-h-11"
                      />
                    );
                  const isMarked = markedSet.has(day.date);
                  const isSelected = selected.has(day.date);
                  return (
                    <button
                      key={day.date}
                      type="button"
                      aria-pressed={isSelected}
                      aria-label={fill(
                        isMarked ? p.etats.disponible : p.etats.nonIndiquee,
                        {
                          nuit: nightName(day.date),
                        },
                      )}
                      onClick={() => toggle(day.date)}
                      className={cn(
                        "flex min-h-11 min-w-0 items-center justify-center rounded-md text-corps font-semibold transition-colors duration-200 ease-out",
                        isMarked
                          ? "bg-sauge text-blanc"
                          : "bg-perle text-taupe",
                        isSelected &&
                          "outline-[3px] outline-offset-[-3px] outline-solid",
                        // The inset outline sits on the cell's own fill: butter on the ink, ink on butter.
                        isSelected &&
                          (isMarked ? "outline-beurre" : "outline-taupe"),
                        isSelected && !isMarked && "bg-beurre",
                      )}
                    >
                      <span className="flex flex-col items-center gap-0.5">
                        {dayNumber(day.date)}
                        {isMarked ? (
                          <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full bg-current"
                          />
                        ) : null}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        ))}
      </div>

      {[...selected].sort().map((date) => (
        <input key={date} type="hidden" name="nuit" value={date} />
      ))}

      {state.message && !pending ? (
        state.message === "enregistre" ? (
          <p
            role="status"
            className="border-l-4 border-solid border-taupe py-1 pl-4 text-corps text-texte"
          >
            {p.messages[state.message]}
          </p>
        ) : (
          <FormMessage>{p.messages[state.message]}</FormMessage>
        )
      ) : null}

      {selected.size > 0 ? (
        <div className="sticky bottom-0 -mx-4 flex flex-wrap gap-3 bg-blanc px-4 py-3 shadow-[0_-1px_0_0_var(--color-perle)] md:-mx-8 md:px-8">
          <SaveButton value="disponible" disabled={false}>
            {p.boutons.disponible}
          </SaveButton>
          <SaveButton value="indisponible" variant="raye" disabled={false}>
            {p.boutons.indisponible}
          </SaveButton>
        </div>
      ) : null}
    </form>
  );
}

export { AvailabilityCalendar };
