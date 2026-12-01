import { SPACES } from "@/lib/auth/routing";

/** The professional's home: it shows the fee block while she owes the fee (JAM-630). */
export const FEE_PATH = SPACES.professionnel;

/** Where Stripe sends her back once she paid (`success_url`). */
export const FEE_RETURN_PATH = `${SPACES.professionnel}/frais-inscription/retour`;
