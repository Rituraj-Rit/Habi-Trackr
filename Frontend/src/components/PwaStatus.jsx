import { useEffect, useState } from "react";
import { Download, RefreshCcw, Share, WifiOff, X } from "lucide-react";
import toast from "react-hot-toast";
import { useRegisterSW } from "virtual:pwa-register/react";

function isIosDevice() {
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
}

function isInStandaloneMode() {
  return window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;
}

export default function PwaStatus() {
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(() => isInStandaloneMode());
  const [showIosInstall, setShowIosInstall] = useState(false);
  const [showOfflinePage, setShowOfflinePage] = useState(false);

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(registrationUrl, registration) {
      if (registration) {
        window.setInterval(() => {
          if (!navigator.onLine) return;
          registration.update();
        }, 60 * 60 * 1000);
      }
    },
  });

  useEffect(() => {
    let wasOffline = !navigator.onLine;

    const handleOffline = () => {
      wasOffline = true;
      setIsOnline(false);
      setShowOfflinePage(true);
      toast.error("You are offline. Live changes will pause until you reconnect.", {
        id: "habitrackr-connectivity",
        duration: 5000,
      });
    };

    const handleOnline = () => {
      setIsOnline(true);
      setShowOfflinePage(false);
      if (wasOffline) {
        toast.success("Back online. HabiTrackr is syncing again.", {
          id: "habitrackr-connectivity",
          duration: 4000,
        });
      }
      wasOffline = false;
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const handleAppInstalled = () => {
      setInstallPrompt(null);
      setIsInstalled(true);
      setShowIosInstall(false);
      toast.success("HabiTrackr installed successfully.", { id: "habitrackr-install" });
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      await installPrompt.userChoice;
      setInstallPrompt(null);
      return;
    }
    if (isIosDevice()) {
      setShowIosInstall(true);
    }
  };

  const handleUpdate = () => {
    setNeedRefresh(false);
    updateServiceWorker(true);
  };

  const canShowInstall = !isInstalled && (
    Boolean(installPrompt) || (isIosDevice() && !isInStandaloneMode())
  );

  return (
    <>
      {!isOnline && (
        <div className="pwa-offline-banner" role="status" aria-live="polite">
          <span className="pwa-status-icon"><WifiOff size={16} /></span>
          <div>
            <strong>You are offline</strong>
            <span>Previously loaded pages remain available.</span>
          </div>
          {showOfflinePage && (
            <button
              type="button"
              className="pwa-offline-button"
              onClick={() => window.location.assign("/offline.html")}
            >
              View Offline Page
            </button>
          )}
        </div>
      )}

      {isOnline && needRefresh && (
        <div className="pwa-update-banner" role="status" aria-live="polite">
          <span className="pwa-status-icon"><RefreshCcw size={16} /></span>
          <div>
            <strong>New version available</strong>
            <span>Update whenever you are ready.</span>
          </div>
          <button type="button" className="pwa-update-button" onClick={handleUpdate}>
            Update Now
          </button>
          <button type="button" className="pwa-dismiss-button" onClick={() => setNeedRefresh(false)} aria-label="Dismiss update notice">
            <X size={15} />
          </button>
        </div>
      )}

      {canShowInstall && (
        <button type="button" className="pwa-install-button" onClick={handleInstall}>
          <Download size={16} />
          <span>Install App</span>
        </button>
      )}

      {showIosInstall && (
        <div className="pwa-modal-backdrop" role="presentation" onMouseDown={() => setShowIosInstall(false)}>
          <section
            className="pwa-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button type="button" className="pwa-modal-close" onClick={() => setShowIosInstall(false)} aria-label="Close">
              <X size={16} />
            </button>
            <span className="pwa-modal-icon"><Share size={22} /></span>
            <h2 id="ios-install-title">Install HabiTrackr</h2>
            <p>In Safari, tap <strong>Share</strong>, then choose <strong>Add to Home Screen</strong>.</p>
          </section>
        </div>
      )}
    </>
  );
}
