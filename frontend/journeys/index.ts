import { details as bankDetails } from './bank-email/details';
import { BankEmailJourney } from './bank-email/BankEmailJourney';
import { details as phoneDetails } from './phone-call/details';
import { PhoneCallJourney } from './phone-call/PhoneCallJourney';
import { details as quizDetails } from './personality-quiz/details';
import { PersonalityQuizJourney } from './personality-quiz/PersonalityQuizJourney';

import { details as accountDetails } from './account-creation/details';
import { AccountCreationJourney } from './account-creation/AccountCreationJourney';

export const journeys = {
  'account-creation': { ...accountDetails, Component: AccountCreationJourney },
  bank: { ...bankDetails, Component: BankEmailJourney },
  phone: { ...phoneDetails, Component: PhoneCallJourney },
  quiz: { ...quizDetails, Component: PersonalityQuizJourney },
};

export type Journey = keyof typeof journeys;
