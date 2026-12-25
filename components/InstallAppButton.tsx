import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { promptInstall, useInstallMode } from '../lib/installPrompt';

interface InstallAppButtonProps {
  className: string;
  hintClassName: string;
}

// Shown only where the site can be installed and isn't yet.
const InstallAppButton: React.FC<InstallAppButtonProps> = ({ className, hintClassName }) => {
  const mode = useInstallMode();
  const [showHint, setShowHint] = useState(false);

  if (mode === 'none') return null;

  return (
    <div>
      <button
        type="button"
        onClick={() => (mode === 'prompt' ? promptInstall() : setShowHint(!showHint))}
        className={className}
      >
        <Download size={20} />
        <span className="font-medium">Install App</span>
      </button>
      {mode === 'ios' && showHint && (
        <p className={hintClassName}>
          Tap your browser's Share button, then choose "Add to Home Screen".
        </p>
      )}
    </div>
  );
};

export default InstallAppButton;
