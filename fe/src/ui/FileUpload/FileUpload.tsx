import { useState, type ChangeEvent, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { classNames } from '@lib/classNames';
import { Icon } from '../Icon';
import styles from './FileUpload.module.css';

export interface FileUploadProps extends Omit<
  ComponentPropsWithoutRef<'input'>,
  'type' | 'children' | 'value' | 'defaultValue'
> {
  /**
   * Text inside the drop zone, e.g. "Drop files here or click to upload". A node lets a section
   * supply two lengths of the copy (the Figma mobile frame says "Add photos or a sketch").
   */
  prompt: ReactNode;
  /** Called with the chosen files every time the selection changes (empty array when cleared). */
  onFilesChange?: (files: File[]) => void;
}

/**
 * Drop zone around a native file input (Figma "Dropzone" 25:284). Clicking, the keyboard and
 * dragging files onto the zone all work through the browser's own file input, which is stretched
 * over the whole zone. Chosen file names are listed underneath. Pair it with `Field` for the label.
 */
export function FileUpload({
  prompt,
  onFilesChange,
  onChange,
  className,
  disabled,
  ...rest
}: FileUploadProps) {
  const [names, setNames] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    setNames(files.map((file) => file.name));
    setDragging(false);
    onChange?.(event);
    onFilesChange?.(files);
  };

  return (
    <div className={classNames(styles.upload, className)}>
      <div
        className={classNames(styles.dropzone, dragging && styles.dragging)}
        data-dragging={dragging || undefined}
        onDragEnter={() => {
          setDragging(true);
        }}
        onDragLeave={() => {
          setDragging(false);
        }}
        onDrop={() => {
          setDragging(false);
        }}
      >
        <input
          type="file"
          className={styles.input}
          disabled={disabled}
          onChange={handleChange}
          {...rest}
        />
        <Icon name="upload" className={styles.icon} />
        <span className={styles.prompt}>{prompt}</span>
      </div>
      {names.length > 0 && (
        <ul className={styles.files}>
          {names.map((name, index) => (
            <li key={`${name}-${String(index)}`} className={styles.file}>
              {name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
