
import { useEffect, useState } from "react";
import { X, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";

function ImagePreview({ src, alt = "Hotel photograph", className = "" }) {
  const [isOpen, setIsOpen] = useState(false);
  const [zoom, setZoom] = useState(1);

  const closePreview = () => {
    setIsOpen(false);
    setZoom(1);
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") closePreview();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <>
      <button
        type="button"
        className={`image-preview-trigger ${className}`}
        onClick={() => setIsOpen(true)}
        aria-label={`View full image: ${alt}`}
        title="Click to view full image"
      >
        <img src={src} alt={alt} loading="lazy" />
      </button>

      {isOpen && (
        <div
          className="image-preview-overlay"
          onClick={closePreview}
          role="presentation"
        >
          <div
            className="image-preview-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Image preview"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="image-preview-toolbar">
              <span>{alt}</span>

              <div className="image-preview-controls">
                <button
                  type="button"
                  onClick={() =>
                    setZoom((previous) => Math.max(0.5, previous - 0.25))
                  }
                  disabled={zoom <= 0.5}
                  aria-label="Zoom out"
                  title="Zoom out"
                >
                  <ZoomOut size={19} />
                </button>

                <span>{Math.round(zoom * 100)}%</span>

                <button
                  type="button"
                  onClick={() =>
                    setZoom((previous) => Math.min(3, previous + 0.25))
                  }
                  disabled={zoom >= 3}
                  aria-label="Zoom in"
                  title="Zoom in"
                >
                  <ZoomIn size={19} />
                </button>

                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  aria-label="Reset zoom"
                  title="Reset zoom"
                >
                  <RotateCcw size={18} />
                </button>

                <button
                  type="button"
                  onClick={closePreview}
                  aria-label="Close image preview"
                  title="Close"
                >
                  <X size={21} />
                </button>
              </div>
            </div>

            <div className="image-preview-stage">
              <img
                src={src}
                alt={alt}
                style={{ transform: `scale(${zoom})` }}
              />
            </div>

            <p className="image-preview-hint">
              Use the zoom controls to inspect the photograph. Click outside
              the image or press Escape to close.
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export default ImagePreview;
