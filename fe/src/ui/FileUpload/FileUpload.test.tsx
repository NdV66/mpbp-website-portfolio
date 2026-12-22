import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Field } from '../Field';
import { FileUpload } from './FileUpload';

const photo = (name: string) => new File(['x'], name, { type: 'image/jpeg' });

describe('FileUpload', () => {
  it('shows the prompt', () => {
    render(<FileUpload aria-label="Photos" prompt="Drop files here or click to upload" />);
    expect(screen.getByText('Drop files here or click to upload')).toBeInTheDocument();
  });

  it('is named by its Field label', () => {
    render(
      <Field label="Photos or sketch (optional)">
        {(control) => <FileUpload {...control} prompt="Drop files" />}
      </Field>,
    );
    expect(screen.getByLabelText('Photos or sketch (optional)')).toHaveAttribute('type', 'file');
  });

  it('lists the chosen files and reports them', async () => {
    const onFilesChange = vi.fn();
    render(<FileUpload aria-label="Photos" prompt="Drop" multiple onFilesChange={onFilesChange} />);
    await userEvent.upload(screen.getByLabelText('Photos'), [photo('a.jpg'), photo('b.jpg')]);
    expect(screen.getByText('a.jpg')).toBeInTheDocument();
    expect(screen.getByText('b.jpg')).toBeInTheDocument();
    expect(onFilesChange).toHaveBeenCalledWith([expect.any(File), expect.any(File)]);
  });

  it('still calls a plain onChange handler', async () => {
    const onChange = vi.fn();
    render(<FileUpload aria-label="Photos" prompt="Drop" onChange={onChange} />);
    await userEvent.upload(screen.getByLabelText('Photos'), photo('a.jpg'));
    expect(onChange).toHaveBeenCalledOnce();
  });

  it('shows no list before a file is chosen', () => {
    render(<FileUpload aria-label="Photos" prompt="Drop" />);
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('can be disabled', () => {
    render(<FileUpload aria-label="Photos" prompt="Drop" disabled />);
    expect(screen.getByLabelText('Photos')).toBeDisabled();
  });

  it('marks the dropzone while files are dragged over it', () => {
    render(<FileUpload aria-label="Photos" prompt="Drop" />);
    const zone = screen.getByLabelText('Photos').parentElement;
    if (!zone) throw new Error('dropzone not found');
    expect(zone).not.toHaveAttribute('data-dragging');
    fireEvent.dragEnter(zone);
    expect(zone).toHaveAttribute('data-dragging', 'true');
    fireEvent.dragLeave(zone);
    expect(zone).not.toHaveAttribute('data-dragging');
  });
});
