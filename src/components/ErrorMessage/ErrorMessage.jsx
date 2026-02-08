/**
 * Composant d'erreur réutilisable.
 * Affiche un message d'erreur stylisé avec une icône.
 */
function ErrorMessage({ message }) {
  if (!message) return null;

  return (
    <div className="error-message" role="alert">
      <span className="error-message-icon">!</span>
      <p className="error-message-text">{message}</p>
    </div>
  );
}

export default ErrorMessage;
