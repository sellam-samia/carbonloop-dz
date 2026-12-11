import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import './InputField.css';

/**
 * Champ avec icône à gauche.
 * Si type="password", un bouton afficher/masquer apparaît à droite.
 */
export default function InputField({
  icon: Icon,
  type = 'text',
  showLabel = 'Afficher',
  hideLabel = 'Masquer',
  ...props
}) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className="input-field">
      {Icon && <Icon className="input-field__icon" size={24} strokeWidth={1.6} />}
      <input
        className="input-field__input"
        type={isPassword && visible ? 'text' : type}
        {...props}
      />
      {isPassword && (
        <button
          type="button"
          className="input-field__toggle"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? hideLabel : showLabel}
        >
          {visible ? <Eye size={24} strokeWidth={1.6} /> : <EyeOff size={24} strokeWidth={1.6} />}
        </button>
      )}
    </div>
  );
}
