import { details as bankDetails } from './bank-email/details';
import { BankEmailJourney } from './bank-email/BankEmailJourney';
import { details as phoneDetails } from './phone-call/details';
import { PhoneCallJourney } from './phone-call/PhoneCallJourney';
import { details as quizDetails } from './personality-quiz/details';
import { PersonalityQuizJourney } from './personality-quiz/PersonalityQuizJourney';
import { details as passwordDetails } from './password/details';
import { PasswordJourney } from './password/PasswordJourney';

export const journeys = {
  bank: { ...bankDetails, Component: BankEmailJourney },
  phone: { ...phoneDetails, Component: PhoneCallJourney },
  quiz: { ...quizDetails, Component: PersonalityQuizJourney },
  password: { ...passwordDetails, Component: PasswordJourney },
};

export type Journey = keyof typeof journeys;
