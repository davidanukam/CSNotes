export function ExplorerFolderIcon() {
  return (
    <span className="file-icon" aria-hidden="true">
      <svg className="icon-windows" viewBox="0 0 64 64">
        <path d="M6 16.5c0-2.2 1.8-4 4-4h14.2l4.2 4.4H54c2.2 0 4 1.8 4 4V22H6v-5.5z" fill="#f4c14a" />
        <path d="M6 22h52v24.5c0 2.2-1.8 4-4 4H10c-2.2 0-4-1.8-4-4V22z" fill="#ffd56a" />
        <path d="M6 22h52v4.2H6z" fill="#f0b429" opacity="0.55" />
        <path d="M10 26.5h44v18.2c0 1-.8 1.8-1.8 1.8H11.8c-1 0-1.8-.8-1.8-1.8V26.5z" fill="#ffe08a" />
      </svg>
      <svg className="icon-mac" viewBox="0 0 64 64">
        <path d="M8 18.5c0-2.5 2-4.5 4.5-4.5h12.2c1.3 0 2.5.6 3.3 1.6l2.2 2.6H51.5c2.5 0 4.5 2 4.5 4.5V46c0 2.5-2 4.5-4.5 4.5h-39C10 50.5 8 48.5 8 46V18.5z" fill="#4aa3f0" />
        <path d="M8 24.2h48V46c0 2.5-2 4.5-4.5 4.5h-39C10 50.5 8 48.5 8 46V24.2z" fill="#6bb6f5" />
        <path d="M8 24.2h48v3.2H8z" fill="#3b93e0" opacity="0.45" />
      </svg>
    </span>
  );
}

export function ExplorerNoteIcon() {
  return (
    <span className="file-icon file-icon-note" aria-hidden="true">
      <svg className="icon-windows" viewBox="0 0 64 64">
        <path d="M16 6h22.5L50 17.5V56c0 1.7-1.3 3-3 3H16c-1.7 0-3-1.3-3-3V9c0-1.7 1.3-3 3-3z" fill="#f7f7f7" stroke="#c8c8c8" strokeWidth="1.2" />
        <path d="M38.5 6v9.2c0 1.3 1 2.3 2.3 2.3H50L38.5 6z" fill="#e4e4e4" stroke="#c8c8c8" strokeWidth="1.2" />
        <path d="M20 28h24M20 35h24M20 42h16" stroke="#9aa7b5" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <svg className="icon-mac" viewBox="0 0 64 64">
        <path d="M17 7h21.2L49 17.8V55c0 1.7-1.3 3-3 3H17c-1.7 0-3-1.3-3-3V10c0-1.7 1.3-3 3-3z" fill="#ffffff" stroke="#d0d0d5" strokeWidth="1.2" />
        <path d="M38.2 7v8.6c0 1.2 1 2.2 2.2 2.2H49L38.2 7z" fill="#ececf0" stroke="#d0d0d5" strokeWidth="1.2" />
        <path d="M21 29h22M21 36h22M21 43h14" stroke="#8e8e93" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </span>
  );
}
