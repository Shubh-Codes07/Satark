import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SCAM_TYPE_BY_SLUG } from '@shared/scamTypes';
import { QUIZ_QUESTIONS, shuffleQuestions } from '../content/quizQuestions';
import Quiz from '../pages/Quiz';
import * as AuthContextModule from '../context/AuthContext';

describe('Quiz Content Integrity & Shuffle Helper', () => {
  it('has 10 questions with a mix of scams and genuine messages, valid slugs, and explanations', () => {
    expect(QUIZ_QUESTIONS).toHaveLength(10);
    const scams = QUIZ_QUESTIONS.filter((q) => q.isScam);
    const genuine = QUIZ_QUESTIONS.filter((q) => !q.isScam);
    expect(scams.length).toBeGreaterThanOrEqual(5);
    expect(genuine.length).toBeGreaterThanOrEqual(3);

    for (const q of QUIZ_QUESTIONS) {
      expect(q.explanation.length).toBeGreaterThan(10);
      if (q.scamTypeSlug) {
        expect(SCAM_TYPE_BY_SLUG.has(q.scamTypeSlug)).toBe(true);
      }
    }
  });

  it('shuffleQuestions returns a new array with the same items', () => {
    const shuffled = shuffleQuestions(QUIZ_QUESTIONS, () => 0.1);
    expect(shuffled).toHaveLength(QUIZ_QUESTIONS.length);
    expect(shuffled).not.toBe(QUIZ_QUESTIONS);
    expect(new Set(shuffled.map((q) => q.id))).toEqual(new Set(QUIZ_QUESTIONS.map((q) => q.id)));
  });
});

describe('Spot the Scam Quiz Page (/quiz)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      user: null,
      loading: false,
    });
  });

  it('shows immediate feedback, scores answers, shows missed library links, and resets on Try again', () => {
    render(
      <MemoryRouter>
        <Quiz />
      </MemoryRouter>,
    );

    expect(screen.getByText(/Question 1 of 10/i)).toBeInTheDocument();

    // Answer all 10 questions by clicking "Looks genuine" (which gets the 4 genuine ones right and 6 scams wrong)
    for (let i = 0; i < 10; i += 1) {
      fireEvent.click(screen.getByRole('button', { name: /^Looks genuine$/i }));
      expect(screen.getByText(QUIZ_QUESTIONS[i].explanation)).toBeInTheDocument();

      const nextBtn = screen.getByRole('button', {
        name: i === 9 ? /See results/i : /^Next$/i,
      });
      fireEvent.click(nextBtn);
    }

    expect(screen.getByRole('heading', { level: 2, name: /Your score: 4 out of 10/i })).toBeInTheDocument();
    expect(screen.getByText(/Review patterns you missed/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Try again/i }));
    expect(screen.getByText(/Question 1 of 10/i)).toBeInTheDocument();
  });
});

