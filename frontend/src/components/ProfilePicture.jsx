import React, { useState, useRef } from 'react';
import { uploadProfilePicture } from '../services/api';

const ProfilePicture = ({ user, onPictureUpdate }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(user?.profile_picture || null);
  const fileInputRef = useRef(null);

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.charAt(0).toUpperCase();
  };

  const handleFileSelect = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file (JPEG, PNG, GIF)');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert('Image size must be less than 2MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result;
      setPreviewUrl(base64String);
      setIsUploading(true);

      try {
        const res = await uploadProfilePicture(base64String);
        if (res.data.success) {
          alert('Profile picture updated successfully');
          if (onPictureUpdate) onPictureUpdate(res.data.user);
          const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
          storedUser.profile_picture = base64String;
          localStorage.setItem('user', JSON.stringify(storedUser));
        }
      } catch (err) {
        console.error('Upload error:', err);
        alert('Failed to upload profile picture');
      } finally {
        setIsUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="position-relative d-inline-block">
      <div className="rounded-circle bg-primary d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px', cursor: 'pointer', overflow: 'hidden' }} onClick={handleFileSelect}>
        {previewUrl ? <img src={previewUrl} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> :
          <span className="text-white fw-bold" style={{ fontSize: '18px' }}>{getInitials(user?.name)}</span>}
      </div>
      <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/jpeg,image/png,image/gif" style={{ display: 'none' }} />
      {isUploading && <div className="position-absolute top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 rounded-circle d-flex align-items-center justify-content-center"><div className="spinner-border spinner-border-sm text-white"></div></div>}
    </div>
  );
};

export default ProfilePicture;