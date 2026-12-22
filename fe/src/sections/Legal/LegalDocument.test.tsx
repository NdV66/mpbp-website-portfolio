import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LegalDocument, type LegalDocumentProps } from './LegalDocument';

const props: LegalDocumentProps = {
  title: 'Cookie policy',
  lead: 'Which cookies this website uses.',
  note: 'This is a draft.',
  questions: 'Questions? Email a@b.co.',
  backLink: { label: 'Back to the home page', href: '/' },
  sections: [{ id: 'settings', heading: 'Cookie settings', body: 'Choices will be offered here.' }],
};

describe('LegalDocument', () => {
  it('owns the page heading and shows the introduction', () => {
    render(<LegalDocument {...props} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Cookie policy' })).toBeInTheDocument();
    expect(screen.getByText('Which cookies this website uses.')).toBeInTheDocument();
  });

  it('says it is a draft and who to ask', () => {
    render(<LegalDocument {...props} />);
    expect(screen.getByText('This is a draft.')).toBeInTheDocument();
    expect(screen.getByText('Questions? Email a@b.co.')).toBeInTheDocument();
  });

  it('has no callout without a note', () => {
    const { title, lead, questions, backLink } = props;
    render(<LegalDocument title={title} lead={lead} questions={questions} backLink={backLink} />);
    expect(screen.queryByText('This is a draft.')).toBeNull();
  });

  it('links back to the home page', () => {
    render(<LegalDocument {...props} />);
    expect(screen.getByRole('link', { name: 'Back to the home page' })).toHaveAttribute(
      'href',
      '/',
    );
  });

  it('renders extra sections with an anchor to link to', () => {
    render(<LegalDocument {...props} />);
    const heading = screen.getByRole('heading', { level: 2, name: 'Cookie settings' });
    expect(heading.closest('section')).toHaveAttribute('id', 'settings');
    expect(screen.getByText('Choices will be offered here.')).toBeInTheDocument();
  });

  it('works without extra sections', () => {
    render(<LegalDocument {...props} sections={[]} />);
    expect(screen.queryByRole('heading', { level: 2 })).toBeNull();
  });

  it('shows the version line only when there is one', () => {
    const { rerender } = render(<LegalDocument {...props} />);
    expect(screen.queryByText('Draft of 6 December 2026')).toBeNull();
    rerender(<LegalDocument {...props} updated="Draft of 6 December 2026" />);
    expect(screen.getByText('Draft of 6 December 2026')).toBeInTheDocument();
  });

  it('splits a body into paragraphs at blank lines', () => {
    render(
      <LegalDocument
        {...props}
        sections={[{ id: 'a', heading: 'A', body: 'First.\n\nSecond.\n  \nThird.' }]}
      />,
    );
    const paragraphs = screen.getAllByText(/^(First|Second|Third)\.$/);
    expect(paragraphs.map((p) => p.tagName)).toEqual(['P', 'P', 'P']);
  });

  it('turns each line of a list into a bullet, with text before and after it', () => {
    render(
      <LegalDocument
        {...props}
        sections={[
          { id: 'a', heading: 'A', body: 'Before.', list: 'One\nTwo\n\nThree', after: 'After.' },
        ]}
      />,
    );
    const items = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(items.map((item) => item.textContent)).toEqual(['One', 'Two', 'Three']);
    expect(screen.getByText('Before.')).toBeInTheDocument();
    expect(screen.getByText('After.')).toBeInTheDocument();
  });

  it('adds a link to a related page at the end of a section', () => {
    render(
      <LegalDocument
        {...props}
        sections={[
          { id: 'a', heading: 'A', body: 'Text.', link: { label: 'Read more', href: '/other' } },
        ]}
      />,
    );
    expect(screen.getByRole('link', { name: 'Read more' })).toHaveAttribute('href', '/other');
  });

  it('has no list when a section has none', () => {
    render(<LegalDocument {...props} />);
    expect(screen.queryByRole('list')).toBeNull();
  });

  it('shows extra content at the end of the section it is meant for, and nowhere else', () => {
    render(
      <LegalDocument
        {...props}
        sections={[
          { id: 'a', heading: 'A', body: 'Text A.' },
          { id: 'settings', heading: 'Settings', body: 'Text settings.' },
        ]}
        extraSectionId="settings"
        extra={<button type="button">Change my choice</button>}
      />,
    );
    const inSettings = screen.getByRole('heading', { name: 'Settings' }).closest('section');
    expect(inSettings).toContainElement(screen.getByRole('button', { name: 'Change my choice' }));
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });
});
