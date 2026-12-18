import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import FreeTrialStart from '@/components/FreeTrialStart';
import { FREE_PLAN_LIMIT, FREE_QUESTION_LIMIT, getFreeKey } from '@/lib/free-key';
import { FREE_MODEL } from '@/lib/providers';
import { getProviderConfig, STORAGE_KEYS } from '@/lib/storage';

jest.mock('@/lib/free-key', () => ({
  ...jest.requireActual('@/lib/free-key'),
  getFreeKey: jest.fn(() => 'AIza-free-key'),
}));

const mockedFreeKey = getFreeKey as jest.Mock;

describe('FreeTrialStart', () => {
  beforeEach(() => {
    localStorage.clear();
    mockedFreeKey.mockReturnValue('AIza-free-key');
  });

  it('offers the free trial and no way to paste an AI key', () => {
    render(<FreeTrialStart onStart={() => {}} />);
    expect(
      screen.getByText(
        `Try it free: ${FREE_QUESTION_LIMIT} questions to the AI coach and ${FREE_PLAN_LIMIT} ` +
          'session plans. No sign-up, no AI key.',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/AI key/i)).not.toBeInTheDocument();
    expect(document.querySelector('input')).toBeNull();
  });

  it('starts the free trial on the cheapest model with no key saved', () => {
    const onStart = jest.fn();
    render(<FreeTrialStart onStart={onStart} />);
    fireEvent.click(screen.getByRole('button', { name: 'Start free' }));

    expect(onStart).toHaveBeenCalled();
    expect(getProviderConfig()).toEqual({
      provider: 'gemini',
      model: FREE_MODEL,
      apiKey: '',
      free: true,
    });
    expect(localStorage.getItem(STORAGE_KEYS.API_KEY)).toBeNull();
  });

  it('lets a coach who used the trial carry on, and points to the subscription', () => {
    localStorage.setItem(STORAGE_KEYS.FREE_QUESTIONS_USED, String(FREE_QUESTION_LIMIT));
    localStorage.setItem(STORAGE_KEYS.FREE_PLANS_USED, String(FREE_PLAN_LIMIT));
    render(<FreeTrialStart onStart={() => {}} />);

    expect(screen.getByText(/You have used your free questions and plans/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Continue' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'See subscription options' })).toHaveAttribute(
      'href',
      '/subscribe',
    );
  });

  it('says the AI coach is off on a build without the free key', () => {
    mockedFreeKey.mockReturnValue(null);
    render(<FreeTrialStart onStart={() => {}} />);

    expect(screen.getByText(/not switched on for this copy of the site/)).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByText(/go to Google Gemini/)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'game ideas' })).toHaveAttribute('href', '/games');
  });

  it('says where questions go and links to the privacy page', () => {
    render(<FreeTrialStart onStart={() => {}} />);
    const link = screen.getByRole('link', { name: 'Read the privacy page' });
    expect(link).toHaveAttribute('href', '/privacy');
    expect(link.closest('p')).toHaveTextContent(/go to Google Gemini/);
  });
});
