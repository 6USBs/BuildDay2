import { details as bankDetails } from './bank-email/details';
import { BankEmailJourney } from './bank-email/BankEmailJourney';
import { details as phoneDetails } from './phone-call/details';
import { PhoneCallJourney } from './phone-call/PhoneCallJourney';
import { details as quizDetails } from './personality-quiz/details';
import { PersonalityQuizJourney } from './personality-quiz/PersonalityQuizJourney';

import { details as mfaDetails } from './mfa/details';
import { MfaJourney } from './mfa/MfaJourney';

import { details as signupDetails } from './account-creation/details';
import { AccountCreationJourney } from './account-creation/AccountCreationJourney';
import { details as recoveryDetails } from './account-recovery/details';
import { AccountRecoveryJourney } from './account-recovery/AccountRecoveryJourney';
import { details as shoppingDetails } from './shopping-scams/details';
import { ShoppingScamsJourney } from './shopping-scams/ShoppingScamsJourney';
import { details as permissionsDetails } from './app-permissions/details';
import { AppPermissionsJourney } from './app-permissions/AppPermissionsJourney';

export const journeys = {
  bank: { ...bankDetails, Component: BankEmailJourney },
  phone: { ...phoneDetails, Component: PhoneCallJourney },
  quiz: { ...quizDetails, Component: PersonalityQuizJourney },
  signup: { ...signupDetails, Component: AccountCreationJourney },
  recovery: { ...recoveryDetails, Component: AccountRecoveryJourney },
  shopping: { ...shoppingDetails, Component: ShoppingScamsJourney },
  permissions: { ...permissionsDetails, Component: AppPermissionsJourney },
  mfa: { ...mfaDetails, Component: MfaJourney },
};

export type Journey = keyof typeof journeys;
