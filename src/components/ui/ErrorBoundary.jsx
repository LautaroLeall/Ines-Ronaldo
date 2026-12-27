import { Component } from 'react';
import { RotateCcw, Heart } from 'lucide-react';
import { weddingConfig } from '../../data/weddingConfig.js';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-dvh w-full bg-burdeo-950 text-tinta flex items-center justify-center p-6">
        <div className="max-w-sm w-full bg-marfil border border-arena rounded-2xl p-6 text-center shadow-tarjeta flex flex-col items-center gap-4">
          <Heart className="w-7 h-7 text-burdeo-700 fill-burdeo-700/20" aria-hidden="true" />
          <h1 className="font-serif text-4xl font-semibold text-burdeo-900">
            {weddingConfig.couple.fullNames}
          </h1>
          <p className="font-sans text-sm leading-relaxed text-tinta-suave">
            Hubo un pequeño inconveniente al cargar la invitación. Recargá la página para continuar.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-burdeo-900 hover:bg-burdeo-700 text-marfil font-serif text-base font-semibold tracking-wide transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Recargar invitación</span>
          </button>
        </div>
      </div>
    );
  }
}
