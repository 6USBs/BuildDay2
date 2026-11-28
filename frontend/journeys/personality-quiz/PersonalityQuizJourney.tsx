import { useState } from 'react';
import { PracticeButton, Step, type JourneyProps } from '../../practice/Step';
import { ScenarioCard } from '../../practice/ScenarioCard';
import { details } from './details';

const sceneImage = new URL('./images/quiz-card.svg?no-inline', import.meta.url).href;

const questions = [
  { title: 'What’s your favourite season?', example: 'Autumn', private: false },
  { title: 'What was your first pet’s name?', example: 'Biscuit', private: true },
  { title: 'What was the name of your first school?', example: 'Willow Primary', private: true },
] as const;

export function PersonalityQuizJourney({ finish }: JourneyProps) {
  const [index, setIndex] = useState(0);
  const [sharedPrivate, setSharedPrivate] = useState(false);
  const [feedback, setFeedback] = useState('');
  const question = questions[index];

  function choose(share: boolean) {
    if (share && question.private) setSharedPrivate(true);
    setFeedback(
      question.private
        ? share
          ? 'Someone could use this answer to guess a security question.'
          : 'Skipping keeps a possible account recovery answer private.'
        : share
          ? 'A favourite season usually reveals little about how you recover an account.'
          : 'You can skip any quiz question.',
    );
  }

  function next() {
    if (index === questions.length - 1) {
      finish(
        index + 2,
        sharedPrivate
          ? 'Pets’ names and school names can be clues to account recovery answers.'
          : 'You kept possible account recovery answers private.',
      );
      return;
    }
    setFeedback('');
    setIndex(index + 1);
  }

  return (
    <Step
      journey={details.title}
      number={index + 1}
      title={feedback ? 'Think about what you shared' : question.title}
    >
      <ScenarioCard kind="quiz" image={sceneImage}>
        <p>Example answer</p>
        <p>
          <strong>{question.example}</strong>
        </p>
      </ScenarioCard>
      {feedback ? (
        <>
          <div className="feedback">
            <p>{feedback}</p>
          </div>
          <button type="button" onClick={next}>
            {index === questions.length - 1 ? 'Finish quiz' : 'Next question'}
          </button>
        </>
      ) : (
        <div className="actions">
          <button type="button" onClick={() => choose(false)}>
            Skip question
          </button>
          <PracticeButton onClick={() => choose(true)}>Share example answer</PracticeButton>
        </div>
      )}
    </Step>
  );
}
