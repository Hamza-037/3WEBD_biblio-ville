import { Component } from 'react';
import { Link } from 'react-router-dom';

/**
 * ErrorBoundary : Capture les erreurs React pour éviter un écran blanc.
 * Affiche une page d'erreur conviviale et permet de revenir à l'accueil.
 */
class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        // Met à jour l'état pour afficher l'UI de fallback
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        // Log l'erreur pour le debug
        console.error('ErrorBoundary caught an error:', error, errorInfo);
        this.setState({ errorInfo });
    }

    handleReset = () => {
        this.setState({ hasError: false, error: null, errorInfo: null });
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="error-boundary">
                    <div className="error-boundary-content">
                        <div className="error-boundary-icon">⚠️</div>
                        <h1>Oups ! Une erreur est survenue</h1>
                        <p>
                            Nous sommes désolés, quelque chose s'est mal passé.
                            L'erreur a été enregistrée et nous travaillons à la corriger.
                        </p>

                        {process.env.NODE_ENV === 'development' && this.state.error && (
                            <details className="error-boundary-details">
                                <summary>Détails de l'erreur (dev only)</summary>
                                <pre>{this.state.error.toString()}</pre>
                                {this.state.errorInfo && (
                                    <pre>{this.state.errorInfo.componentStack}</pre>
                                )}
                            </details>
                        )}

                        <div className="error-boundary-actions">
                            <button onClick={this.handleReset} className="btn btn-secondary">
                                Réessayer
                            </button>
                            <Link to="/" className="btn btn-primary" onClick={this.handleReset}>
                                Retour à l'accueil
                            </Link>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
