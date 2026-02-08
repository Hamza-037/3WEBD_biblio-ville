/**
 * Indicateur de chargement réutilisable.
 * Affiché pendant les appels API pour que l'utilisateur
 * sache que quelque chose se passe.
 */
function Loader({ text = 'Chargement...' }) {
  return (
    <div className="loader-container" role="status" aria-live="polite">
      <div className="loader-spinner" />
      <p className="loader-text">{text}</p>
    </div>
  );
}

export default Loader;
