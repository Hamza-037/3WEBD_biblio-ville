import { useState } from 'react';
import './LazyImage.css';

/**
 * Composant d'image optimisé avec lazy loading et skeleton loader.
 * Affiche un skeleton pendant le chargement de l'image.
 * 
 * @param {string} src - URL de l'image
 * @param {string} alt - Texte alternatif
 * @param {string} className - Classes CSS supplémentaires
 * @param {function} onError - Callback en cas d'erreur de chargement
 */
function LazyImage({ src, alt, className = '', onError }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handleLoad = () => {
    setIsLoaded(true);
  };

  const handleError = (e) => {
    setHasError(true);
    if (onError) onError(e);
  };

  if (!src || hasError) {
    return null;
  }

  return (
    <div className={`lazy-image-wrapper ${className}`}>
      {!isLoaded && <div className="lazy-image-skeleton" />}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={handleLoad}
        onError={handleError}
        className={`lazy-image ${isLoaded ? 'loaded' : ''}`}
        style={{ display: hasError ? 'none' : 'block' }}
      />
    </div>
  );
}

export default LazyImage;
