import { useEffect, useRef, useState } from 'react';
import '../../practice/deliveryChoice.css';
import { PracticeButton, Step, type JourneyProps } from '../../practice/Step';
import { details } from './details';
import './personalityQuiz.css';

const sceneImage = new URL('./images/quiz-card.svg?no-inline', import.meta.url).href;

const questions = [
  {
    id: 'season',
    title: 'Which season is your favourite?',
    options: ['Spring', 'Summer', 'Autumn'],
    risk: false,
    explanation: 'A favourite season usually gives little away about how you recover an account.',
  },
  {
    id: 'pet',
    title: 'What was your first pet’s name?',
    example: 'Biscuit',
    risk: true,
    explanation: 'Some services ask for a first pet’s name to help people recover an account. Pet names can also be a clue if you use one in a password.',
  },
  {
    id: 'birth-year',
    title: 'What year were you born?',
    example: '1994',
    risk: true,
    explanation: 'A birth year can help someone guess a password or a date of birth used to check identity during account recovery.',
  },
] as const;

type QuestionId = typeof questions[number]['id'];
const skip = 'Skip this question';

export function PersonalityQuizJourney({ finish }: JourneyProps) {
  const [answers, setAnswers] = useState<Partial<Record<QuestionId, string>>>({});
  const [revealed, setRevealed] = useState(false);
  const postHeading = useRef<HTMLHeadingElement>(null);
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const sensitiveAnswers = questions.filter(({ id, risk }) => risk && answers[id]?.trim());

  useEffect(() => {
    if (revealed) resultsHeading.current?.focus();
  }, [revealed]);

  return (
    <Step journey={details.title} number={1} title="A quiz in your social feed">
      <article className="quiz-post" aria-labelledby="quiz-post-title">
        <header className="quiz-post-header">
          <span className="quiz-post-avatar" aria-hidden="true">H</span>
          <div><strong>Happy Little Quizzes</strong><p>Suggested post · Public quiz</p></div>
        </header>
        <img className="quiz-post-image" src={sceneImage} alt="" width="160" height="108" />
        <div className="quiz-post-content">
          <h2 id="quiz-post-title" tabIndex={-1} ref={postHeading}>What kind of weekend suits you?</h2>
          <p>Answer a few quick questions to find your weekend style. Compare your picks with friends!</p>
          <p><strong>Practice post.</strong> Use made-up details. Leave a text box blank to skip it.</p>
          {revealed && (
            <h3 id="quiz-results" tabIndex={-1} ref={resultsHeading}>What your answers could reveal</h3>
          )}
          <form onSubmit={(event) => {
            event.preventDefault();
            setRevealed(true);
          }}>
            {questions.map((question) => {
              const { id, title, risk, explanation } = question;
              const answer = answers[id];
              const shared = !!answer?.trim() && (id !== 'season' || answer !== skip);
              const isYear = id === 'birth-year';
              const fieldId = `quiz-${id}`;
              return (
                <fieldset className={`practice-options quiz-question${revealed && shared && risk ? ' quiz-answer-risk' : ''}`} key={id}>
                  <legend>{title}</legend>
                  {revealed ? (
                    <div className="quiz-question-result">
                      <strong>{!shared ? 'Skipped' : risk ? 'Possible account clue' : 'Little account information'}</strong>
                      <p>{shared && !risk && `You chose ${answer}. `}{explanation}</p>
                    </div>
                  ) : 'options' in question ? (
                    [...question.options, skip].map((option) => (
                      <label key={option}>
                        <input type="radio" name={id} value={option} checked={answer === option}
                          onChange={() => setAnswers((current) => ({ ...current, [id]: option }))} />
                        <span>{option}</span>
                      </label>
                    ))
                  ) : (
                    <div className="quiz-text-answer">
                      <label htmlFor={fieldId}>Optional · use a made-up {isYear ? 'year' : 'name'}</label>
                      <input
                        id={fieldId}
                        type="text"
                        inputMode={isYear ? 'numeric' : undefined}
                        pattern={isYear ? '[0-9]{4}' : undefined}
                        maxLength={isYear ? 4 : 60}
                        autoComplete="off"
                        aria-describedby={`${fieldId}-hint`}
                        value={answer ?? ''}
                        onChange={(event) => setAnswers((current) => ({ ...current, [id]: event.target.value }))}
                      />
                      <p id={`${fieldId}-hint`}>{isYear ? 'Use four digits. ' : ''}Example: {question.example}</p>
                    </div>
                  )}
                </fieldset>
              );
            })}
            {revealed ? (
              <>
                <p className="sample"><strong>What about passkeys?</strong> A passkey uses a digital key unlocked on your device. A quiz answer can give away recovery clues, but it can’t unlock your passkey.</p>
                <div className="actions">
                  <button type="button" onClick={() => finish(2, sensitiveAnswers.length
                    ? 'Your example answers showed how a quiz can collect clues about account recovery.'
                    : 'You kept possible account recovery answers private.')}>Review what you learned</button>
                  <PracticeButton onClick={() => {
                    setAnswers({});
                    setRevealed(false);
                    postHeading.current?.focus();
                  }}>Try different answers</PracticeButton>
                </div>
              </>
            ) : <button>See what my answers could reveal</button>}
          </form>
        </div>
      </article>
    </Step>
  );
}
