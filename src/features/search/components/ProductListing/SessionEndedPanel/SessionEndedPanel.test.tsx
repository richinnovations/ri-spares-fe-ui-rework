import { render as rtlRender, screen, fireEvent } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { SessionEndedPanel } from './SessionEndedPanel';
import { UI_TEXT } from '@/features/shared/config/textConstants';

const text = UI_TEXT.searchResults.sessionEnded;

// The design-system Button wraps Mantine, which needs its provider in jsdom.
const render = (ui: React.ReactElement) =>
  rtlRender(<MantineProvider>{ui}</MantineProvider>);

describe('SessionEndedPanel', () => {
  it('renders the server message when provided', () => {
    render(
      <SessionEndedPanel
        message="Server says: session over."
        aiAssist={null}
        onStartNew={jest.fn()}
      />,
    );
    expect(screen.getByText(text.title)).toBeInTheDocument();
    expect(screen.getByText('Server says: session over.')).toBeInTheDocument();
  });

  it('falls back to the standard copy without a server message', () => {
    render(<SessionEndedPanel message={null} aiAssist={null} onStartNew={jest.fn()} />);
    expect(screen.getByText(text.desc)).toBeInTheDocument();
  });

  it('shows the assistant note only when the LLM was tried and failed', () => {
    const { rerender } = render(
      <SessionEndedPanel
        message={null}
        aiAssist={{ llmTried: true, llmHelped: false }}
        onStartNew={jest.fn()}
      />,
    );
    expect(screen.getByText(text.assistFailed)).toBeInTheDocument();

    rerender(
      <MantineProvider>
        <SessionEndedPanel message={null} aiAssist={null} onStartNew={jest.fn()} />
      </MantineProvider>,
    );
    expect(screen.queryByText(text.assistFailed)).not.toBeInTheDocument();
  });

  it('fires onStartNew from the CTA', () => {
    const onStartNew = jest.fn();
    render(<SessionEndedPanel message={null} aiAssist={null} onStartNew={onStartNew} />);
    fireEvent.click(screen.getByRole('button', { name: new RegExp(text.cta, 'i') }));
    expect(onStartNew).toHaveBeenCalledTimes(1);
  });
});
