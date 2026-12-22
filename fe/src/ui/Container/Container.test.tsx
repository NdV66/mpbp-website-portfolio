import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Container } from './Container';

describe('Container', () => {
  it('renders its children', () => {
    render(<Container>content</Container>);
    expect(screen.getByText('content')).toBeInTheDocument();
  });

  it('merges a custom className and forwards rest props', () => {
    render(
      <Container className="extra" data-testid="box">
        x
      </Container>,
    );
    expect(screen.getByTestId('box')).toHaveClass('extra');
  });
});
