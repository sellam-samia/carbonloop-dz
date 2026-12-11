import './Button.css';

/**
 * variant : 'primary' (plein vert) | 'outline' (contour)
 * size    : 'md' | 'lg'
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  type = 'button',
  ...props
}) {
  const classes = ['btn', `btn--${variant}`, `btn--${size}`, fullWidth && 'btn--full']
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
