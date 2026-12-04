import { describe, expect, it, vi } from 'vitest';
import { render, screen, within, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { buildCommands } from '../components/nav/CommandPalette';
import { CHAPTERS } from '../data/profile';

describe('command palette', () => {
  it('exposes every required command', () => {
    const ids = buildCommands('mailto:x', false, () => {}).map((c) => c.id);
    for (const id of ['about', 'skills', 'projects', 'argus', 'challan', 'github', 'learning', 'resume', 'contact']) {
      expect(ids).toContain(id);
    }
  });

  it('opens with Ctrl+K, filters, runs with Enter and closes with Escape', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.queryByRole('dialog', { name: /command palette/i })).not.toBeInTheDocument();

    await user.keyboard('{Control>}k{/Control}');
    const dialog = await screen.findByRole('dialog', { name: /command palette/i });
    await user.type(within(dialog).getByRole('combobox'), 'argus');
    const options = within(dialog).getAllByRole('option');
    expect(options).toHaveLength(1);
    expect(options[0]).toHaveTextContent(/ARGUS/);

    await user.keyboard('{Enter}');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: /command palette/i })).not.toBeInTheDocument());
    await waitFor(() => expect(location.hash).toBe('#argus'));

    await user.keyboard('{Control>}k{/Control}');
    await screen.findByRole('dialog', { name: /command palette/i });
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: /command palette/i })).not.toBeInTheDocument());
  });
});

describe('chapter navigation', () => {
  it('renders all eight chapters with matching nav links', () => {
    render(<App />);
    const nav = screen.getByRole('navigation', { name: 'Chapters' });
    for (const c of CHAPTERS) {
      expect(document.getElementById(c.id)).not.toBeNull();
      expect(within(nav).getByRole('link', { name: new RegExp(c.title, 'i') })).toHaveAttribute('href', `#${c.id}`);
    }
  });

  it('steps chapters with the ] key', async () => {
    const spy = vi.spyOn(Element.prototype, 'scrollIntoView');
    history.replaceState(null, '', '#');
    render(<App />);
    spy.mockClear();
    fireEvent.keyDown(window, { key: ']' });
    // jsdom's observer mock reports every chapter as visible, so assert a chapter was targeted
    await waitFor(() => expect(spy).toHaveBeenCalled());
    expect(CHAPTERS.map((c) => `#${c.id}`)).toContain(location.hash);
  });
});

describe('skill constellation', () => {
  it('opens a detail dialog on click and closes it with Escape', async () => {
    const user = userEvent.setup();
    render(<App />);
    const [btn] = screen.getAllByRole('button', { name: /^Spring Boot, In use/ });
    await user.click(btn);
    const dlg = await screen.findByRole('dialog', { name: 'Spring Boot' });
    expect(dlg).toHaveTextContent('Challan Refund');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Spring Boot' })).not.toBeInTheDocument());
  });
});

describe('architecture explorer', () => {
  it('selects stages with click and arrow keys', async () => {
    const user = userEvent.setup();
    render(<App />);
    const tabs = within(screen.getByRole('tablist', { name: /ARGUS pipeline/i })).getAllByRole('tab');
    expect(tabs).toHaveLength(8);
    await user.click(tabs[5]);
    expect(tabs[5]).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Model Evaluation');
    await user.keyboard('{ArrowRight}');
    expect(tabs[6]).toHaveAttribute('aria-selected', 'true');
  });
});

describe('resume link', () => {
  it('falls back to an email request when resume.pdf is not deployed', async () => {
    render(<App />);
    const links = await screen.findAllByRole('link', { name: /request my resume|request resume/i });
    expect(links[0].getAttribute('href')).toMatch(/^mailto:/);
  });
});
