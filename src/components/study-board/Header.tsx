"use client";

interface HeaderProps {
  isMenuOpen: boolean;
  onMenuToggle: () => void;
  title?: string;
}

function MenuIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

function TimerIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function ProfileIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  );
}

export function Header({ isMenuOpen, onMenuToggle, title = "STUDY BOARD" }: HeaderProps) {
  return (
    <header className="flex h-[68px] w-full items-center justify-between bg-white px-xl">
      <button
        onClick={onMenuToggle}
        aria-label="Abrir menu lateral"
        className="flex h-9 w-9 items-center justify-center text-text-primary transition-colors hover:text-text-secondary"
      >
        <MenuIcon className="h-[22px] w-[22px]" />
      </button>

      <h1 className="text-2xl font-bold tracking-tight text-text-primary">
        {title}
      </h1>

      <div className="flex items-center gap-3">
        <button
          aria-label="Ver temporizador Pomodoro"
          className="flex h-9 w-9 items-center justify-center text-text-primary transition-colors hover:text-text-secondary"
        >
          <TimerIcon className="h-[22px] w-[22px]" />
        </button>

        <button
          aria-label="Perfil do usuário"
          className="flex h-9 w-9 items-center justify-center text-text-primary transition-colors hover:text-text-secondary"
        >
          <ProfileIcon className="h-[22px] w-[22px]" />
        </button>
      </div>
    </header>
  );
}
