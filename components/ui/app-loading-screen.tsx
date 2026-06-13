export function AppLoadingScreen() {
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className="app-loading-overlay fixed inset-0 z-[100] flex items-center justify-center bg-[rgba(255,250,248,0.72)] px-6 backdrop-blur-md"
      role="status"
    >
      <div className="app-loading-card soft-panel flex w-full max-w-sm flex-col items-center gap-4 rounded-[2rem] px-8 py-8 text-center">
        <div aria-hidden="true" className="flex items-center gap-2">
          <span className="app-loading-dot h-3 w-3 rounded-full bg-primary" />
          <span className="app-loading-dot h-3 w-3 rounded-full bg-primary" />
          <span className="app-loading-dot h-3 w-3 rounded-full bg-primary" />
        </div>
        <div className="space-y-1">
          <p className="font-display text-2xl font-semibold text-foreground">
            Загружаем раздел
          </p>
          <p className="text-sm text-muted-foreground">
            Переход может занять пару секунд из-за загрузки данных.
          </p>
        </div>
      </div>
    </div>
  );
}
