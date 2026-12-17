import { Button } from "@/components/ui/button"
import { KeepWords } from "@/components/ui/keep-words"

/*
 * « Frais d'inscription » (JAM-630): the block of a validated professional's
 * home while she owes the fee. The amount, the line that waits for the
 * updated terms and the button that opens Stripe Checkout come first, then
 * the client's text. Its words come as props.
 */
function FeeBlock({
  words,
  action,
}: {
  words: { titre: string; texte: readonly string[]; montant: string; conditions: string; bouton: string }
  action: () => Promise<void>
}) {
  return (
    <section
      aria-labelledby="frais-inscription"
      className="flex max-w-2xl flex-col gap-4 rounded-carte bg-blanc px-6 py-6 md:px-8"
    >
      <h2 id="frais-inscription" className="font-display text-h3 text-taupe">
        <KeepWords text={words.titre} />
      </h2>
      <p className="text-corps font-semibold text-taupe">{words.montant}</p>
      <p className="text-legende text-taupe">{words.conditions}</p>
      <form action={action}>
        <Button type="submit" variant="sauge">
          {words.bouton}
        </Button>
      </form>
      {words.texte.map((paragraph, i) => (
        <p key={i} className="text-corps text-taupe">
          {paragraph}
        </p>
      ))}
    </section>
  )
}

export { FeeBlock }
