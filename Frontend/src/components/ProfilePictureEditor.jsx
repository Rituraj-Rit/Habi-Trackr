import { useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, LoaderCircle, Trash2, Upload, X } from "lucide-react";
import gsap from "gsap";
import toast from "react-hot-toast";
import api from "../services/api";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function ProfilePictureEditor({ user, onUpdated }) {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef(null);
  const editorRef = useRef(null);
  const previewUrlRef = useRef("");
  const currentPicture = user?.profilePicture || user?.avatar || "";

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.fromTo(editorRef.current, { autoAlpha: 0, y: 14 }, {
        autoAlpha: 1,
        y: 0,
        duration: 0.55,
        ease: "power2.out",
      });
    }, editorRef);
    return () => context.revert();
  }, []);

  useEffect(() => () => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
  }, []);

  const clearSelection = () => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = "";
    setFile(null);
  };

  const chooseFile = (candidate) => {
    if (!candidate) return;
    if (!ACCEPTED_TYPES.includes(candidate.type)) {
      toast.error("Choose a JPG, PNG, or WEBP image.");
      return;
    }
    if (candidate.size > MAX_FILE_SIZE) {
      toast.error("Profile pictures must be 5 MB or smaller.");
      return;
    }
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = URL.createObjectURL(candidate);
    setFile(candidate);
  };

  const upload = async () => {
    if (!file) return;
    setBusy(true);
    const body = new FormData();
    body.append("profilePicture", file);
    try {
      await api.put("/users/profile/picture", body);
      await onUpdated();
      clearSelection();
      toast.success("Profile picture updated.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not upload your profile picture.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await api.delete("/users/profile/picture");
      await onUpdated();
      clearSelection();
      toast.success("Profile picture removed.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not remove your profile picture.");
    } finally {
      setBusy(false);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    chooseFile(event.dataTransfer.files?.[0]);
  };

  return (
    <section
      ref={editorRef}
      className={`profile-picture-editor${dragging ? " is-dragging" : ""}`}
      onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false);
      }}
      onDrop={handleDrop}
    >
      <div className="profile-picture-avatar-frame">
        <div className="profile-picture-avatar">
          {(file || currentPicture) ? (
            <img src={file ? previewUrl : currentPicture} alt="Profile preview" />
          ) : (
            <span>{user?.fullName?.trim()?.charAt(0)?.toUpperCase() || "U"}</span>
          )}
        </div>
        <span className="profile-picture-camera"><Camera size={17} /></span>
      </div>
      <div className="profile-picture-actions">
        <div>
          <strong>{file ? "Preview your new picture" : "Your profile picture"}</strong>
          <p>Drop an image here or choose one from your device. JPG, PNG, or WEBP · up to 5 MB.</p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          hidden
          onChange={(event) => {
            chooseFile(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        <div className="profile-picture-buttons">
          <button
            type="button"
            className="profile-picture-button profile-picture-choose"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            <ImagePlus size={16} />
            {file ? "Choose another" : currentPicture ? "Change picture" : "Choose picture"}
          </button>
          {file && (
            <>
              <button
                type="button"
                className="profile-picture-button profile-picture-save"
                disabled={busy}
                onClick={upload}
              >
                {busy ? <LoaderCircle className="profile-picture-spinner" size={16} /> : <Upload size={16} />}
                {busy ? "Uploading..." : "Save picture"}
              </button>
              <button
                type="button"
                className="profile-picture-icon-button"
                disabled={busy}
                aria-label="Cancel image preview"
                onClick={clearSelection}
              >
                <X size={17} />
              </button>
            </>
          )}
          {!file && currentPicture && (
            <button
              type="button"
              className="profile-picture-button profile-picture-remove"
              disabled={busy}
              onClick={remove}
            >
              {busy ? <LoaderCircle className="profile-picture-spinner" size={16} /> : <Trash2 size={16} />}
              Remove
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
